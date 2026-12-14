"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { INTRO_DONE_EVENT, notifyIntroDone } from "@/lib/choreography";

export { INTRO_DONE_EVENT };

interface LogoRevealIntroProps {
  onComplete?: () => void;
}

/**
 * Full-screen GSAP "Logo Build Reveal" intro overlay on initial page load.
 * Sequentially draws the custom SVG emblem strokes (~0.9s) via strokeDashoffset,
 * pops the central mark with back.out(3), pops and slides in the broad
 * "HepatoScan" wordmark with back.out(2), holds ~0.6s, then fades out smoothly
 * and emits the completion event so Hero choreography begins right after.
 */
export default function LogoRevealIntro({ onComplete }: LogoRevealIntroProps) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    const finish = () => {
      setVisible(false);
      notifyIntroDone();
      onComplete?.();
    };

    // Respect user reduced-motion preferences immediately.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    const ctx = gsap.context(() => {
      const drawables = Array.from(
        overlay.querySelectorAll<SVGGeometryElement>("[data-draw]")
      );

      // Prepare every SVG path/circle for sequential strokeDashoffset drawing.
      drawables.forEach((el) => {
        const len = el.getTotalLength();
        gsap.set(el, {
          strokeDasharray: len,
          strokeDashoffset: len,
          opacity: 1,
        });
      });

      gsap.set("[data-emblem-pop]", {
        scale: 0.55,
        opacity: 0,
        transformOrigin: "center center",
      });
      gsap.set("[data-mark-pop]", {
        scale: 0,
        opacity: 0,
        transformOrigin: "center center",
      });
      gsap.set("[data-wordmark]", {
        scale: 0.88,
        x: -12,
        opacity: 0,
        transformOrigin: "left center",
      });
      gsap.set("[data-subtitle]", {
        y: 10,
        opacity: 0,
      });

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: finish,
      });

      // 1. Sequentially draw outer circle/arc and internal emblem strokes (~0.9s total)
      tl.to("[data-draw='arc']", {
        strokeDashoffset: 0,
        duration: 0.52,
        ease: "power2.inOut",
      })
        .to(
          "[data-draw='crosshair']",
          {
            strokeDashoffset: 0,
            duration: 0.28,
            stagger: 0.05,
          },
          "-=0.25"
        )
        .to(
          "[data-emblem-pop]",
          {
            scale: 1,
            opacity: 1,
            duration: 0.42,
            ease: "back.out(2.2)",
          },
          "-=0.35"
        )
        .to(
          "[data-draw='falciform']",
          {
            strokeDashoffset: 0,
            duration: 0.28,
          },
          "-=0.2"
        )
        // Pop central focal mark with back.out(3)
        .to(
          "[data-mark-pop]",
          {
            scale: 1,
            opacity: 1,
            duration: 0.36,
            stagger: 0.05,
            ease: "back.out(3)",
          },
          "-=0.22"
        )
        // 2. Pop and slide in broad "HepatoScan" wordmark (scale 0.88->1, x -12->0, back.out(2))
        .to(
          "[data-wordmark]",
          {
            scale: 1,
            x: 0,
            opacity: 1,
            duration: 0.48,
            ease: "back.out(2)",
          },
          "-=0.28"
        )
        .to(
          "[data-subtitle]",
          {
            y: 0,
            opacity: 1,
            duration: 0.28,
          },
          "-=0.2"
        )
        // 3. Hold briefly (~0.6s)
        .to({}, { duration: 0.6 })
        // 4. Smoothly fade out overlay to reveal Hero underneath
        .add(() => setFading(true))
        .to(overlay, {
          opacity: 0,
          duration: 0.38,
          ease: "power2.out",
        });
    }, overlayRef);

    return () => ctx.revert();
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      role="presentation"
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-pristine px-6 ${
        fading ? "pointer-events-none" : ""
      }`}
    >
      <div className="flex flex-col items-center gap-6 text-center md:flex-row md:gap-9 md:text-left">
        {/* Large HepatoScan SVG emblem (~144px-160px) */}
        <svg
          viewBox="0 0 64 64"
          className="h-36 w-36 shrink-0 sm:h-40 sm:w-40"
          fill="none"
        >
          <circle cx="32" cy="32" r="30" fill="#F2E8DA" />

          {/* Outer Plumeria diagnostic circle / scan arc */}
          <path
            data-draw="arc"
            d="M19.3 55.9 A27 27 0 1 1 55.8 44.6"
            stroke="#FB90A2"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0"
          />

          {/* Subtle dotted reference ring */}
          <circle
            data-emblem-pop
            cx="32"
            cy="32"
            r="23.5"
            stroke="#1F5129"
            strokeOpacity="0.24"
            strokeWidth="0.9"
            strokeDasharray="1.4 3.2"
          />

          {/* Precision cross-hairs in Formal Garden */}
          <line
            data-draw="crosshair"
            x1="32"
            y1="2"
            x2="32"
            y2="9"
            stroke="#1F5129"
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0"
          />
          <line
            data-draw="crosshair"
            x1="32"
            y1="62"
            x2="32"
            y2="55"
            stroke="#1F5129"
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0"
          />
          <line
            data-draw="crosshair"
            x1="2"
            y1="32"
            x2="9"
            y2="32"
            stroke="#1F5129"
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0"
          />
          <line
            data-draw="crosshair"
            x1="62"
            y1="32"
            x2="55"
            y2="32"
            stroke="#1F5129"
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0"
          />

          {/* Dual-lobe liver silhouette */}
          <path
            data-emblem-pop
            d="M12.5 31.5C11.6 23.2 19.8 17.4 30.4 17.6C38.6 17.8 46 19.2 51.6 22.4C54.4 24 53.6 27.4 50.4 28.6C45.2 30.6 40.4 33.6 36.4 37.8C32.2 42.2 26.4 46.4 20.2 44.6C15.2 43.1 13 37.6 12.5 31.5Z"
            fill="#1F5129"
          />

          {/* Falciform division */}
          <path
            data-draw="falciform"
            d="M33.4 18.2C32.2 24.6 32.6 30.8 34.4 37.4"
            stroke="#F2E8DA"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0"
          />

          {/* Central focal mark and arc endpoint */}
          <g data-mark-pop>
            <circle cx="23.5" cy="30.5" r="4.8" stroke="#FB90A2" strokeWidth="1.8" />
            <circle cx="23.5" cy="30.5" r="1.7" fill="#FFFFFF" />
            <path
              d="M23.5 23.5v2.5M23.5 35v2.5M16.5 30.5h2.5M28 30.5h2.5"
              stroke="#FB90A2"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </g>
          <circle data-mark-pop cx="55.8" cy="44.6" r="2.8" fill="#1F5129" />
        </svg>

        <div>
          <p
            data-wordmark
            className="font-display text-6xl font-semibold leading-none tracking-[0.02em] text-garden-dark sm:text-7xl md:text-8xl lg:text-9xl"
          >
            Hepato<span className="font-medium italic text-plumeria-dark">Scan</span>
          </p>
          <p
            data-subtitle
            className="mt-3 text-sm font-semibold uppercase tracking-[0.26em] text-garden sm:text-base md:text-lg"
          >
            Clinical Triage &amp; Explainable AI
          </p>
        </div>
      </div>
    </div>
  );
}
