"use client";

import { useEffect, useRef } from "react";
import { INTRO_DONE_EVENT } from "@/components/LogoRevealIntro";

type IconKind = "syringe" | "mask" | "plus" | "capsule";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVy: number;
  angle: number;
  vAngle: number;
  phase: number;
  flipSpeed: number;
  size: number;
  alpha: number;
  kind: IconKind;
  usePlumeria: boolean;
}

const KINDS: IconKind[] = ["syringe", "mask", "plus", "capsule"];
const PARTICLE_COUNT = 30;
const CURSOR_RADIUS = 135;

const GARDEN = "#1F5129";
const PLUMERIA = "#FB90A2";

function createParticle(width: number, height: number, spawnAbove = false): Particle {
  const baseVy = 0.35 + Math.random() * 0.55;
  return {
    x: Math.random() * width,
    y: spawnAbove ? -24 - Math.random() * 80 : Math.random() * height,
    vx: (Math.random() - 0.5) * 0.25,
    vy: baseVy,
    baseVy,
    angle: Math.random() * Math.PI * 2,
    vAngle: (Math.random() - 0.5) * 0.014,
    phase: Math.random() * Math.PI * 2,
    flipSpeed: 0.015 + Math.random() * 0.022,
    size: 9 + Math.random() * 7,
    alpha: 0.16 + Math.random() * 0.14,
    kind: KINDS[Math.floor(Math.random() * KINDS.length)],
    usePlumeria: Math.random() > 0.48,
  };
}

function drawSyringe(ctx: CanvasRenderingContext2D, s: number, color: string) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // Barrel
  ctx.strokeRect(-s * 0.6, -s * 0.24, s * 1.0, s * 0.48);
  // Graduations
  ctx.beginPath();
  ctx.moveTo(-s * 0.3, -s * 0.24);
  ctx.lineTo(-s * 0.3, -s * 0.04);
  ctx.moveTo(0, -s * 0.24);
  ctx.lineTo(0, -s * 0.04);
  // Plunger rod & flange
  ctx.moveTo(-s * 0.6, 0);
  ctx.lineTo(-s * 1.0, 0);
  ctx.moveTo(-s * 1.0, -s * 0.26);
  ctx.lineTo(-s * 1.0, s * 0.26);
  // Needle tip
  ctx.moveTo(s * 0.4, 0);
  ctx.lineTo(s * 1.05, 0);
  ctx.stroke();
}

function drawMask(ctx: CanvasRenderingContext2D, s: number, color: string) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.35;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const w = s * 1.25;
  const h = s * 0.78;
  // Mask body
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, s * 0.18);
  ctx.stroke();
  // Pleat lines
  ctx.beginPath();
  ctx.moveTo(-w * 0.32, -h * 0.14);
  ctx.lineTo(w * 0.32, -h * 0.14);
  ctx.moveTo(-w * 0.32, h * 0.14);
  ctx.lineTo(w * 0.32, h * 0.14);
  // Ear loops
  ctx.moveTo(-w / 2, -h * 0.26);
  ctx.quadraticCurveTo(-w * 0.88, 0, -w / 2, h * 0.26);
  ctx.moveTo(w / 2, -h * 0.26);
  ctx.quadraticCurveTo(w * 0.88, 0, w / 2, h * 0.26);
  ctx.stroke();
}

function drawPlus(ctx: CanvasRenderingContext2D, s: number, color: string) {
  ctx.fillStyle = color;
  const arm = s * 0.85;
  const thick = s * 0.3;
  ctx.beginPath();
  ctx.roundRect(-thick / 2, -arm / 2, thick, arm, thick * 0.35);
  ctx.roundRect(-arm / 2, -thick / 2, arm, thick, thick * 0.35);
  ctx.fill();
}

function drawCapsule(ctx: CanvasRenderingContext2D, s: number, primary: string, secondary: string) {
  const r = s * 0.34;
  const half = s * 0.45;
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = primary;

  // Left half filled with primary
  ctx.beginPath();
  ctx.arc(-half, 0, r, Math.PI / 2, -Math.PI / 2);
  ctx.lineTo(0, -r);
  ctx.lineTo(0, r);
  ctx.closePath();
  ctx.fillStyle = primary;
  ctx.fill();

  // Right half outlined / tinted with secondary
  ctx.beginPath();
  ctx.arc(half, 0, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(0, r);
  ctx.lineTo(0, -r);
  ctx.closePath();
  ctx.fillStyle = secondary;
  ctx.globalAlpha *= 0.45;
  ctx.fill();
  ctx.stroke();
}

/**
 * Lightweight Canvas 2D background mounted exclusively inside the Hero section.
 * Renders drifting minimalist medical vector icons with cursor velocity push.
 */
export default function MedicalParticlesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let started = false;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let fadeProgress = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        particles = Array.from({ length: PARTICLE_COUNT }, () =>
          createParticle(width, height, false)
        );
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (nx < 0 || ny < 0 || nx > rect.width || ny > rect.height) {
        pointer.active = false;
        return;
      }
      if (!pointer.active) {
        pointer.prevX = nx;
        pointer.prevY = ny;
        pointer.x = nx;
        pointer.y = ny;
        pointer.vx = 0;
        pointer.vy = 0;
        pointer.active = true;
        return;
      }
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = nx;
      pointer.y = ny;
      pointer.vx = Math.max(-28, Math.min(28, pointer.x - pointer.prevX));
      pointer.vy = Math.max(-28, Math.min(28, pointer.y - pointer.prevY));
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      fadeProgress = Math.min(1, fadeProgress + 0.025);

      // Gently decay pointer velocity between frames when cursor pauses.
      pointer.vx *= 0.86;
      pointer.vy *= 0.86;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Natural gentle sway + simulated 3D flip phase
        p.phase += p.flipSpeed;
        p.angle += p.vAngle;

        // Cursor velocity push proportional to distance
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < CURSOR_RADIUS && dist > 0.001) {
            const influence = 1 - dist / CURSOR_RADIUS;
            const pushX = pointer.vx * 0.12 * influence + (dx / dist) * 0.35 * influence;
            const pushY = pointer.vy * 0.12 * influence + (dy / dist) * 0.25 * influence;
            p.vx += pushX;
            p.vy += pushY;
          }
        }

        // Gradually decay pushed velocity back toward natural descent
        p.vx *= 0.94;
        p.vy += (p.baseVy - p.vy) * 0.04;

        p.x += p.vx + Math.sin(p.phase) * 0.3;
        p.y += p.vy;

        // Reset cleanly at the top when falling past the bottom of the Hero
        if (p.y > height + 28) {
          particles[i] = createParticle(width, height, true);
          continue;
        }
        if (p.x < -30) p.x = width + 24;
        if (p.x > width + 30) p.x = -24;

        const color = p.usePlumeria ? PLUMERIA : GARDEN;
        const altColor = p.usePlumeria ? GARDEN : PLUMERIA;
        const flipScaleX = Math.cos(p.phase);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(flipScaleX, 1);
        ctx.globalAlpha = p.alpha * fadeProgress;

        switch (p.kind) {
          case "syringe":
            drawSyringe(ctx, p.size, color);
            break;
          case "mask":
            drawMask(ctx, p.size, color);
            break;
          case "plus":
            drawPlus(ctx, p.size, color);
            break;
          case "capsule":
            drawCapsule(ctx, p.size, color, altColor);
            break;
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (started) return;
      started = true;
      resize();
      rafId = window.requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => resize());
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });

    let fallbackTimer = 0;
    if (window.__hepatoIntroDone) {
      start();
    } else {
      window.addEventListener(INTRO_DONE_EVENT, start, { once: true });
      // Safety fallback so particles always start even if intro event was missed.
      fallbackTimer = window.setTimeout(start, 2800);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fallbackTimer);
      window.removeEventListener(INTRO_DONE_EVENT, start);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
