"use client";

import { useEffect, useRef, useState } from "react";
import { Layers, Minimize2 } from "lucide-react";
import FadeIcon from "@/components/ui/FadeIcon";
import { PulseButton } from "@/components/ui/PulseButton";

interface HorizontalLayer {
  id: string;
  label: string;
  detail: string;
  swatch: string;
  /** Horizontal X-axis separation offset in SVG units when exploded. */
  dx: number;
}

const LAYERS: HorizontalLayer[] = [
  {
    id: "right-lobe",
    label: "Right Lobe",
    detail: "Primary metabolic dome",
    swatch: "#C4213D",
    dx: -118,
  },
  {
    id: "biliary",
    label: "Gallbladder & Biliary Tree",
    detail: "Bile storage & duct network",
    swatch: "#22B14C",
    dx: -54,
  },
  {
    id: "ivc",
    label: "Inferior Vena Cava",
    detail: "Central venous return",
    swatch: "#2D9CDB",
    dx: -12,
  },
  {
    id: "portal-vein",
    label: "Hepatic Portal Vein",
    detail: "75% nutrient-rich inflow",
    swatch: "#7C3AED",
    dx: 28,
  },
  {
    id: "hepatic-artery",
    label: "Hepatic Artery",
    detail: "25% oxygenated supply",
    swatch: "#EF233C",
    dx: 74,
  },
  {
    id: "left-lobe",
    label: "Left Lobe",
    detail: "Anterior tapered lobe",
    swatch: "#CC2743",
    dx: 112,
  },
];

/**
 * Clean, borderless anatomical liver illustration floating directly on the
 * Pristine (#F2E8DA) canvas (no white card frame, no grid, no stage bars).
 * Smoothly explodes horizontally along the X-axis on first downward scroll
 * or via the Explode View / Assemble button, with crisp leader lines and
 * high-contrast labels.
 */
export default function SimpleLiverIllustration({ className = "" }: { className?: string }) {
  const [exploded, setExploded] = useState(false);
  const autoTriggered = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const onScroll = () => {
      if (autoTriggered.current) return;
      if (window.scrollY > 36) {
        autoTriggered.current = true;
        setExploded(true);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggle = () => {
    autoTriggered.current = true;
    setExploded((prev) => !prev);
  };

  const layerStyle = (dx: number) => ({
    transform: `translate3d(${exploded ? dx : 0}px, 0, 0)`,
    transition: "transform 380ms cubic-bezier(0.22, 1, 0.36, 1)",
    willChange: "transform" as const,
  });

  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      {/* Borderless inline anatomical liver SVG directly on the Pristine canvas */}
      <svg
        viewBox="0 0 760 450"
        className={`block h-auto w-full select-none drop-shadow-[0_18px_28px_rgba(31,81,41,0.12)] ${
          exploded ? "" : "animate-gentle-float"
        }`}
        role="img"
        aria-label={
          exploded
            ? "Horizontally exploded anatomical liver layers with leader lines and labels"
            : "Simple anatomical illustration of the human liver"
        }
      >
        <defs>
          <linearGradient id="simple-right-lobe" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#E13B56" />
            <stop offset="52%" stopColor="#C4213D" />
            <stop offset="100%" stopColor="#99162D" />
          </linearGradient>
          <linearGradient id="simple-left-lobe" x1="10%" y1="12%" x2="92%" y2="85%">
            <stop offset="0%" stopColor="#E84A63" />
            <stop offset="55%" stopColor="#CC2743" />
            <stop offset="100%" stopColor="#A31932" />
          </linearGradient>
          <linearGradient id="simple-ivc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1D7CC2" />
            <stop offset="42%" stopColor="#42B0F5" />
            <stop offset="100%" stopColor="#1966A3" />
          </linearGradient>
          <linearGradient id="simple-gb" x1="20%" y1="10%" x2="80%" y2="90%">
            <stop offset="0%" stopColor="#5BE374" />
            <stop offset="55%" stopColor="#22B14C" />
            <stop offset="100%" stopColor="#147D35" />
          </linearGradient>
        </defs>

        {/* Subtle horizontal axis guide when exploded */}
        <line
          x1="44"
          y1="230"
          x2="716"
          y2="230"
          stroke="#1F5129"
          strokeOpacity={exploded ? 0.16 : 0}
          strokeWidth="1.2"
          strokeDasharray="4 6"
          style={{ transition: "stroke-opacity 320ms ease" }}
        />

        {/* All assembled parts centered cleanly at x = 380 (+110 shift from 540 canvas) */}
        <g>
          {/* 3. Bright Blue Inferior Vena Cava (dx: -12) */}
          <g style={layerStyle(LAYERS[2].dx)}>
            <path
              d="M384 62 L416 62 L416 174 C416 184 384 184 384 174 Z"
              fill="url(#simple-ivc)"
              stroke="#135282"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <ellipse
              cx="400"
              cy="62"
              rx="16"
              ry="5.5"
              fill="#69C4FA"
              stroke="#135282"
              strokeWidth="2.4"
            />
            <path d="M393 70 L398 70 L398 142 L393 142 Z" fill="#BCE5FF" fillOpacity="0.45" />
          </g>

          {/* 1. Right Lobe (larger, viewer's left — rich crimson red, dx: -118) */}
          <g style={layerStyle(LAYERS[0].dx)}>
            <path
              d="M402 128 C396 190 392 248 386 302 C338 320 292 328 254 334 C206 340 174 318 170 266 C166 202 192 136 266 118 C312 106 362 112 402 128 Z"
              fill="url(#simple-right-lobe)"
              stroke="#7A1123"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M208 186 C228 144 284 128 348 134 C302 146 254 166 220 210 C208 222 198 206 208 186 Z"
              fill="#FF94A8"
              fillOpacity="0.28"
            />
          </g>

          {/* 6. Left Lobe (viewer's right — rich crimson red, dx: +112) */}
          <g style={layerStyle(LAYERS[5].dx)}>
            <path
              d="M400 128 C458 134 522 148 570 170 C590 180 590 200 568 212 C514 240 452 272 384 300 C390 246 394 188 400 128 Z"
              fill="url(#simple-left-lobe)"
              stroke="#7A1123"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M424 148 C470 154 516 164 552 182 C510 184 466 178 424 166 Z"
              fill="#FFA0B2"
              fillOpacity="0.25"
            />
            {/* Clear falciform ligament crease along the medial edge */}
            <path
              d="M400 122 C394 182 390 240 384 302"
              fill="none"
              stroke="#F2E8DA"
              strokeWidth="5.8"
              strokeLinecap="round"
            />
            <path
              d="M400 122 C394 182 390 240 384 302"
              fill="none"
              stroke="#7A1123"
              strokeOpacity="0.35"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </g>

          {/* 4. Purple Hepatic Portal Vein (dx: +28) */}
          <g style={layerStyle(LAYERS[3].dx)} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M402 384 C402 338 402 302 400 272" stroke="#4C1D95" strokeWidth="17" />
            <path d="M400 272 C376 260 354 254 332 252" stroke="#4C1D95" strokeWidth="11" />
            <path d="M400 272 C426 260 452 250 476 238" stroke="#4C1D95" strokeWidth="10.5" />
            <path d="M402 384 C402 338 402 302 400 272" stroke="#7C3AED" strokeWidth="12.5" />
            <path d="M400 272 C376 260 354 254 332 252" stroke="#7C3AED" strokeWidth="7.2" />
            <path d="M400 272 C426 260 452 250 476 238" stroke="#7C3AED" strokeWidth="6.8" />
            <path d="M398 378 L398 278" stroke="#C4B5FD" strokeOpacity="0.58" strokeWidth="2.6" />
          </g>

          {/* 5. Bright Red Hepatic Artery (dx: +74) */}
          <g style={layerStyle(LAYERS[4].dx)} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M426 384 C426 342 424 306 420 278" stroke="#8F1020" strokeWidth="11" />
            <path d="M420 278 C392 270 366 266 344 270" stroke="#8F1020" strokeWidth="7.8" />
            <path d="M420 278 C444 266 468 258 490 248" stroke="#8F1020" strokeWidth="7.4" />
            <path d="M426 384 C426 342 424 306 420 278" stroke="#EF233C" strokeWidth="6.8" />
            <path d="M420 278 C392 270 366 266 344 270" stroke="#EF233C" strokeWidth="4.4" />
            <path d="M420 278 C444 266 468 258 490 248" stroke="#EF233C" strokeWidth="4.2" />
            <path d="M424 378 L421 284" stroke="#FFA3B1" strokeOpacity="0.65" strokeWidth="1.6" />
          </g>

          {/* 2. Bright Green Gallbladder & Bile Ducts (dx: -54) */}
          <g style={layerStyle(LAYERS[1].dx)}>
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M338 302 C352 294 366 290 378 288" stroke="#0E5227" strokeWidth="9.5" />
              <path d="M378 382 L378 268" stroke="#0E5227" strokeWidth="9.5" />
              <path d="M378 268 C356 258 336 254 316 252" stroke="#0E5227" strokeWidth="7.5" />
              <path d="M378 268 C402 258 426 248 448 242" stroke="#0E5227" strokeWidth="7.5" />

              <path d="M338 302 C352 294 366 290 378 288" stroke="#16803C" strokeWidth="5.8" />
              <path d="M378 382 L378 268" stroke="#16803C" strokeWidth="5.8" />
              <path d="M378 268 C356 258 336 254 316 252" stroke="#16803C" strokeWidth="4.2" />
              <path d="M378 268 C402 258 426 248 448 242" stroke="#16803C" strokeWidth="4.2" />
            </g>

            <path
              d="M342 298 C349 309 345 333 334 353 C323 369 303 373 294 360 C285 346 296 322 314 307 C325 300 335 294 342 298 Z"
              fill="url(#simple-gb)"
              stroke="#0F5C2A"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path
              d="M322 320 C313 333 306 346 306 356"
              fill="none"
              stroke="#B6F7C5"
              strokeOpacity="0.72"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* Desktop horizontal leader lines, anchor dots & bold high-contrast labels */}
        <g
          className="hidden sm:block"
          pointerEvents="none"
          style={{
            opacity: exploded ? 1 : 0,
            transition: "opacity 320ms ease 80ms",
          }}
        >
          {/* Top-Left: Right Lobe */}
          <g>
            <polyline points="12,38 142,38 164,132" fill="none" stroke="#163C1E" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx="164" cy="132" r="4.5" fill="#C4213D" stroke="#F2E8DA" strokeWidth="1.8" />
            <text x="12" y="28" fill="#163C1E" fontSize="14.5" fontWeight="700" fontFamily="var(--font-sans)">Right Lobe</text>
            <text x="12" y="55" fill="#18281C" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">Primary metabolic dome</text>
          </g>

          {/* Top-Center: Inferior Vena Cava */}
          <g>
            <polyline points="388,68 416,38 452,38" fill="none" stroke="#163C1E" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx="388" cy="68" r="4.5" fill="#2D9CDB" stroke="#F2E8DA" strokeWidth="1.8" />
            <text x="458" y="34" fill="#163C1E" fontSize="14.5" fontWeight="700" fontFamily="var(--font-sans)">Inferior Vena Cava</text>
            <text x="458" y="51" fill="#18281C" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">Central venous return</text>
          </g>

          {/* Top-Right: Left Lobe */}
          <g>
            <polyline points="748,112 642,112 612,150" fill="none" stroke="#163C1E" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx="612" cy="150" r="4.5" fill="#CC2743" stroke="#F2E8DA" strokeWidth="1.8" />
            <text x="748" y="102" textAnchor="end" fill="#163C1E" fontSize="14.5" fontWeight="700" fontFamily="var(--font-sans)">Left Lobe</text>
            <text x="748" y="129" textAnchor="end" fill="#18281C" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">Anterior tapered lobe</text>
          </g>

          {/* Bottom-Left: Gallbladder & Biliary Tree */}
          <g>
            <polyline points="12,418 202,418 258,360" fill="none" stroke="#163C1E" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx="258" cy="360" r="4.5" fill="#22B14C" stroke="#F2E8DA" strokeWidth="1.8" />
            <text x="12" y="408" fill="#163C1E" fontSize="14.5" fontWeight="700" fontFamily="var(--font-sans)">Gallbladder &amp; Biliary Tree</text>
            <text x="12" y="435" fill="#18281C" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">Bile storage &amp; duct network</text>
          </g>

          {/* Bottom-Center: Hepatic Portal Vein */}
          <g>
            <polyline points="428,378 428,396 428,396" fill="none" stroke="#163C1E" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx="428" cy="378" r="4.5" fill="#7C3AED" stroke="#F2E8DA" strokeWidth="1.8" />
            <text x="428" y="414" textAnchor="middle" fill="#163C1E" fontSize="14.5" fontWeight="700" fontFamily="var(--font-sans)">Hepatic Portal Vein</text>
            <text x="428" y="431" textAnchor="middle" fill="#18281C" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">75% nutrient inflow</text>
          </g>

          {/* Bottom-Right: Hepatic Artery */}
          <g>
            <polyline points="748,418 552,418 500,374" fill="none" stroke="#163C1E" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx="500" cy="374" r="4.5" fill="#EF233C" stroke="#F2E8DA" strokeWidth="1.8" />
            <text x="748" y="408" textAnchor="end" fill="#163C1E" fontSize="14.5" fontWeight="700" fontFamily="var(--font-sans)">Hepatic Artery</text>
            <text x="748" y="435" textAnchor="end" fill="#18281C" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">25% oxygenated supply</text>
          </g>
        </g>
      </svg>

      {/* Clean borderless control bar aligned cleanly with the column */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-pop text-xs font-semibold uppercase tracking-[0.16em] text-garden-dark">
          {exploded ? "Horizontally Separated Strata" : "Scroll Down or Toggle to Separate"}
        </p>
        <PulseButton
          variant={exploded ? "garden" : "plumeria"}
          onClick={toggle}
          aria-pressed={exploded}
        >
          {/* Tip 3: Smooth fade and blur icon transition between Explode and Assemble. */}
          <FadeIcon
            active={exploded}
            className="h-4 w-4"
            on={<Minimize2 className="h-4 w-4" />}
            off={<Layers className="h-4 w-4" />}
          />
          {exploded ? "Assemble" : "Explode View"}
        </PulseButton>
      </div>

      {/* Mobile stacked anatomical labels when exploded (keeps zero overflow on 320px+) */}
      {exploded && (
        <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:hidden">
          {LAYERS.map((layer) => (
            <li
              key={layer.id}
              className="rounded-xl border border-line bg-pristine/90 px-3 py-2 backdrop-blur-[2px]"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: layer.swatch }}
                  aria-hidden
                />
                <span className="truncate text-xs font-bold text-garden-dark">{layer.label}</span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-ink/85">{layer.detail}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
