"use client";

import { useEffect, useId, useMemo, useState } from "react";

interface TextMorphProps {
  words: string[];
  /** Morph transition duration in seconds (default 1s). */
  duration?: number;
  /** Crisp hold time per word in seconds (default 2.2s). */
  hold?: number;
  /** CSS timing function (default ease-in-out). */
  easing?: string;
  className?: string;
}

/**
 * Gooey SVG feColorMatrix threshold text morpher.
 * Cycles smoothly across words using blur + scale + opacity with a hidden
 * longest-word width anchor so the layout never shifts.
 */
export default function TextMorph({
  words,
  duration = 1,
  hold = 2.2,
  easing = "ease-in-out",
  className = "",
}: TextMorphProps) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const filterId = `hepato-goo-${safeId}`;
  const animName = `hepatoMorph_${safeId}`;

  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const longestWord = useMemo(
    () => words.reduce((a, b) => (b.length > a.length ? b : a), words[0] ?? ""),
    [words]
  );

  const count = Math.max(1, words.length);
  const step = duration + hold;
  const total = count * step;

  const pIn = Number(((duration / total) * 100).toFixed(3));
  const pHold = Number(((step / total) * 100).toFixed(3));
  const pOut = Number((((step + duration) / total) * 100).toFixed(3));

  const keyframesCss = `
    @keyframes ${animName} {
      0% {
        opacity: 0;
        filter: blur(20px);
        transform: scale(0.8);
      }
      ${pIn}% {
        opacity: 1;
        filter: blur(0px);
        transform: scale(1);
      }
      ${pHold}% {
        opacity: 1;
        filter: blur(0px);
        transform: scale(1);
      }
      ${pOut}% {
        opacity: 0;
        filter: blur(20px);
        transform: scale(1.2);
      }
      100% {
        opacity: 0;
        filter: blur(20px);
        transform: scale(0.8);
      }
    }
  `;

  if (reducedMotion || count <= 1) {
    return <span className={`inline-block whitespace-nowrap ${className}`}>{words[0]}</span>;
  }

  return (
    <span className={`relative inline-grid align-baseline ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: keyframesCss }} />

      {/* Inline SVG gooey threshold filter */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true" focusable="false">
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 25 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Hidden longest-word anchor prevents horizontal or vertical layout shift */}
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 select-none whitespace-nowrap"
      >
        {longestWord}
      </span>

      {/* Accessible label for screen readers */}
      <span className="sr-only">{words[0]}</span>

      {/* Gooey-filtered morphing layer */}
      <span
        aria-hidden="true"
        className="relative col-start-1 row-start-1 block"
        style={{ filter: `url(#${filterId})` }}
      >
        {words.map((word, idx) => {
          // Negative offset starts word 0 crisp in its hold phase at t = 0
          const delaySec = idx * step - duration;
          return (
            <span
              key={word}
              className="absolute inset-0 flex items-center whitespace-nowrap will-change-[transform,opacity,filter]"
              style={{
                transformOrigin: "left center",
                animationName: animName,
                animationDuration: `${total}s`,
                animationTimingFunction: easing,
                animationDelay: `${delaySec}s`,
                animationIterationCount: "infinite",
                animationFillMode: "both",
              }}
            >
              {word}
            </span>
          );
        })}
      </span>
    </span>
  );
}
