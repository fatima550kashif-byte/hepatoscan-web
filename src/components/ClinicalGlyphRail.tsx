"use client";

import { useEffect, useRef } from "react";
import { COUT, waitForHeroReady } from "@/lib/choreography";

/**
 * Persistent left vertical clinical glyph column (desktop only, z-index 15).
 * Displays 7 minimalist 16x16 SVG imaging glyphs in rgba(31, 81, 41, 0.65)
 * with 14px vertical gap and WAAPI entrance at 600ms.
 */
export default function ClinicalGlyphRail() {
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let anim: Animation | undefined;

    void waitForHeroReady(3400).then(() => {
      if (cancelled || !railRef.current) return;
      anim = railRef.current.animate(
        [
          { opacity: 0, transform: "translateX(10px)" },
          { opacity: 1, transform: "none" },
        ],
        {
          delay: 600,
          duration: 400,
          easing: COUT,
          fill: "both",
        }
      );
    });

    return () => {
      cancelled = true;
      anim?.cancel();
    };
  }, []);

  const stroke = "rgba(31, 81, 41, 0.65)";

  return (
    <aside
      ref={railRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-7 top-[116px] z-[15] hidden flex-col items-center gap-[14px] xl:flex"
    >
      {/* 1. Crosshair */}
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="5" stroke={stroke} strokeWidth="1.2" />
        <path d="M8 1v3M8 12v3M1 8h3M12 8h3" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
      </svg>

      {/* 2. Axial slice ring */}
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <ellipse cx="8" cy="8" rx="6.5" ry="4.5" stroke={stroke} strokeWidth="1.2" />
        <circle cx="8" cy="8" r="1.5" fill={stroke} />
      </svg>

      {/* 3. Cellular dot grid */}
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="3.5" cy="3.5" r="1.2" fill={stroke} />
        <circle cx="8" cy="3.5" r="1.2" fill={stroke} />
        <circle cx="12.5" cy="3.5" r="1.2" fill={stroke} />
        <circle cx="3.5" cy="8" r="1.2" fill={stroke} />
        <circle cx="8" cy="8" r="1.2" fill={stroke} />
        <circle cx="12.5" cy="8" r="1.2" fill={stroke} />
        <circle cx="3.5" cy="12.5" r="1.2" fill={stroke} />
        <circle cx="8" cy="12.5" r="1.2" fill={stroke} />
        <circle cx="12.5" cy="12.5" r="1.2" fill={stroke} />
      </svg>

      {/* 4. Scan pulse */}
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M1 8h3l2-5 3 10 2-5h4"
          stroke={stroke}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* 5. Target diamond */}
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 1.5L14.5 8 8 14.5 1.5 8 8 1.5Z" stroke={stroke} strokeWidth="1.2" />
        <circle cx="8" cy="8" r="1.4" fill={stroke} />
      </svg>

      {/* 6. Lobe outline */}
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M2 8.5C2 5 5.2 3.5 9 4c2.4.3 4.2 1 5 2-.5 1.4-2.4 2.5-4.4 3.7C7.6 11 5.2 12.6 3.5 12 2.4 11.6 2 10 2 8.5Z"
          stroke={stroke}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>

      {/* 7. Triage triangle */}
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 2.2L14 13H2L8 2.2Z" stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M8 6.5v3" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </aside>
  );
}
