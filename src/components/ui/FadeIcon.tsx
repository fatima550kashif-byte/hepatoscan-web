"use client";

import type { ReactNode } from "react";

interface FadeIconProps {
  /** When true, `on` is shown; otherwise `off`. */
  active: boolean;
  on: ReactNode;
  off: ReactNode;
  className?: string;
}

/**
 * Tip 3: Change icons with a smooth fade and blur.
 * Both icons are stacked; the outgoing one fades, blurs and shrinks slightly
 * while the incoming one sharpens into place over 240ms (Tip 9).
 */
export default function FadeIcon({ active, on, off, className = "h-5 w-5" }: FadeIconProps) {
  const base =
    "absolute inset-0 flex items-center justify-center transition-[opacity,filter,transform] duration-base ease-out";
  return (
    <span className={`relative inline-block ${className}`} aria-hidden>
      <span className={`${base} ${active ? "opacity-100 blur-0 scale-100" : "opacity-0 blur-[4px] scale-75"}`}>
        {on}
      </span>
      <span className={`${base} ${active ? "opacity-0 blur-[4px] scale-75" : "opacity-100 blur-0 scale-100"}`}>
        {off}
      </span>
    </span>
  );
}
