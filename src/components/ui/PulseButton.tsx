"use client";

import Link from "next/link";
import {
  forwardRef,
  useCallback,
  useState,
  type ButtonHTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from "react";

type Variant = "plumeria" | "garden" | "surface" | "ghost" | "danger";
type Size = "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  plumeria:
    "bg-plumeria text-garden-dark hover:bg-plumeria-dark hover:text-white shadow-lift focus-visible:outline-garden",
  garden: "bg-garden text-white hover:bg-garden-dark shadow-card",
  surface:
    "bg-white text-garden border border-garden/20 hover:bg-plumeria-soft hover:border-plumeria",
  ghost: "bg-transparent text-garden hover:bg-plumeria-soft",
  danger:
    "bg-crimson-soft text-crimson border border-crimson/25 hover:bg-crimson hover:text-white",
};

// Tip 7: Make buttons big and easy to tap. Every size keeps a minimum
// 48px touch target with generous horizontal padding.
const SIZES: Record<Size, string> = {
  md: "min-h-[48px] px-5 text-[15px]",
  lg: "min-h-[56px] px-7 text-base",
};

interface Pulse {
  id: number;
  x: number;
  y: number;
}

/** Tip 1: Show a small pulse when the user clicks a button. */
function usePulse() {
  const [pulses, setPulses] = useState<Pulse[]>([]);
  const trigger = useCallback((e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pulse = {
      id: Date.now() + Math.random(),
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    setPulses((p) => [...p, pulse]);
    // Tip 9: The pulse ring animation completes in 380ms, then is removed.
    window.setTimeout(() => setPulses((p) => p.filter((q) => q.id !== pulse.id)), 400);
  }, []);
  const layer = (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {pulses.map((p) => (
        <span
          key={p.id}
          className="absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 animate-pulse-ring rounded-full bg-current opacity-40"
          style={{ left: p.x, top: p.y }}
        />
      ))}
    </span>
  );
  return { trigger, layer };
}

function classes(variant: Variant, size: Size, extra = "") {
  // Tip 9: Hover and press feedback resolves within 160ms.
  return [
    "relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-full font-semibold",
    "transition-[background-color,color,border-color,transform,box-shadow] duration-fast ease-out active:scale-[0.97]",
    "disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    extra,
  ].join(" ");
}

interface PulseButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

export const PulseButton = forwardRef<HTMLButtonElement, PulseButtonProps>(
  function PulseButton(
    { variant = "surface", size = "md", className, children, onPointerDown, ...rest },
    ref
  ) {
    const { trigger, layer } = usePulse();
    return (
      <button
        ref={ref}
        className={classes(variant, size, className)}
        onPointerDown={(e) => {
          trigger(e);
          onPointerDown?.(e);
        }}
        {...rest}
      >
        {layer}
        <span className="relative inline-flex items-center gap-2">{children}</span>
      </button>
    );
  }
);

interface PulseLinkProps {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}

export function PulseLink({
  href,
  variant = "surface",
  size = "md",
  className,
  children,
  onClick,
}: PulseLinkProps) {
  const { trigger, layer } = usePulse();
  return (
    <Link
      href={href}
      className={classes(variant, size, className)}
      onPointerDown={trigger}
      onClick={onClick}
    >
      {layer}
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </Link>
  );
}
