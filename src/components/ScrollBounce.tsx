"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Tip 4: Let the page bounce a little when scrolling to the end.
 * When the user is already at the bottom and keeps scrolling down (wheel or
 * touch), the content performs a short 360ms elastic bounce (Tip 9).
 */
export default function ScrollBounce({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const cooling = useRef(false);
  const touchStart = useRef(0);

  useEffect(() => {
    const atBottom = () =>
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

    const bounce = () => {
      const el = ref.current;
      if (!el || cooling.current) return;
      cooling.current = true;
      el.classList.remove("end-bounce");
      void el.offsetWidth; // restart the animation
      el.classList.add("end-bounce");
      window.setTimeout(() => {
        el.classList.remove("end-bounce");
        cooling.current = false;
      }, 700);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 0 && atBottom()) bounce();
    };
    const onTouchStart = (e: TouchEvent) => {
      touchStart.current = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? 0;
      if (touchStart.current - y > 24 && atBottom()) bounce();
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  return <div ref={ref}>{children}</div>;
}
