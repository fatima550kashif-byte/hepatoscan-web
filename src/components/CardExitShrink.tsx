"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { INTRO_DONE_EVENT } from "@/lib/choreography";

gsap.registerPlugin(ScrollTrigger);

interface CardExitShrinkProps {
  children: ReactNode;
  className?: string;
}

/**
 * Scroll-linked 3D exit motion powered by GSAP ScrollTrigger.
 * As a wrapped section reaches the top of the viewport and scrolls out, it
 * smoothly shrinks (scale: 0.88), tilts backward (rotateX: -10 from center top),
 * and fades (opacity: 0.15) so the next section takes focus cleanly.
 */
export default function CardExitShrink({ children, className = "" }: CardExitShrinkProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    // Disable scroll-linked 3D tilt/shrink when reduced motion is preferred.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        {
          scale: 1,
          rotateX: 0,
          opacity: 1,
        },
        {
          scale: 0.88,
          rotateX: -10,
          opacity: 0.15,
          transformOrigin: "center top",
          ease: "none",
          scrollTrigger: {
            trigger: outer,
            start: "top top",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, outerRef);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener(INTRO_DONE_EVENT, refresh);

    return () => {
      window.removeEventListener(INTRO_DONE_EVENT, refresh);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={outerRef}
      className={`relative ${className}`}
      style={{ perspective: "1200px" }}
    >
      <div
        ref={innerRef}
        style={{
          transformStyle: "preserve-3d",
          willChange: "transform, opacity",
        }}
      >
        {children}
      </div>
    </div>
  );
}
