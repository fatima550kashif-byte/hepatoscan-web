"use client";

import { useEffect, useRef } from "react";

interface LineRippleBackgroundProps {
  backgroundColor?: string;
  strokeColor?: string;
  count?: number;
  movement?: number;
  hover?: boolean;
  force?: number;
  resolution?: number;
}

/* --------------------------------------------------------------------------
 * Compact, dependency-free 2D Simplex Noise (Stefan Gustavson algorithm)
 * ------------------------------------------------------------------------ */
const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;
const GRAD2: [number, number][] = [
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

const PERM = new Uint8Array(512);
const PERM_MOD8 = new Uint8Array(512);
(() => {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  // Deterministic Fisher-Yates shuffle
  let seed = 1337;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) {
    PERM[i] = p[i & 255];
    PERM_MOD8[i] = PERM[i] & 7;
  }
})();

function simplex2D(xin: number, yin: number): number {
  const s = (xin + yin) * F2;
  const i = Math.floor(xin + s);
  const j = Math.floor(yin + s);
  const t = (i + j) * G2;
  const x0 = xin - (i - t);
  const y0 = yin - (j - t);

  const i1 = x0 > y0 ? 1 : 0;
  const j1 = x0 > y0 ? 0 : 1;

  const x1 = x0 - i1 + G2;
  const y1 = y0 - j1 + G2;
  const x2 = x0 - 1 + 2 * G2;
  const y2 = y0 - 1 + 2 * G2;

  const ii = i & 255;
  const jj = j & 255;

  let n0 = 0;
  let n1 = 0;
  let n2 = 0;

  let t0 = 0.5 - x0 * x0 - y0 * y0;
  if (t0 >= 0) {
    const g = GRAD2[PERM_MOD8[ii + PERM[jj]]];
    t0 *= t0;
    n0 = t0 * t0 * (g[0] * x0 + g[1] * y0);
  }

  let t1 = 0.5 - x1 * x1 - y1 * y1;
  if (t1 >= 0) {
    const g = GRAD2[PERM_MOD8[ii + i1 + PERM[jj + j1]]];
    t1 *= t1;
    n1 = t1 * t1 * (g[0] * x1 + g[1] * y1);
  }

  let t2 = 0.5 - x2 * x2 - y2 * y2;
  if (t2 >= 0) {
    const g = GRAD2[PERM_MOD8[ii + 1 + PERM[jj + 1]]];
    t2 *= t2;
    n2 = t2 * t2 * (g[0] * x2 + g[1] * y2);
  }

  return 70 * (n0 + n1 + n2);
}

interface LineCell {
  el: SVGLineElement;
  bx: number;
  by: number;
  nx: number;
  ny: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  angle: number;
}

/**
 * Fixed full-viewport SVG + 2D Simplex noise interactive line field.
 * Lines smoothly rotate with simplex noise, bend tangentially around the
 * cursor with spring-damped repulsion, pause when offscreen, and render
 * statically under prefers-reduced-motion.
 */
export default function LineRippleBackground({
  backgroundColor = "#F2E8DA",
  strokeColor = "rgba(166, 30, 88, 0.26)",
  count = 52,
  movement = 22,
  hover = true,
  force = 4,
  resolution = 9,
}: LineRippleBackgroundProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const svg = svgRef.current;
    if (!wrap || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SVG_NS = "http://www.w3.org/2000/svg";

    let cells: LineCell[] = [];
    let rafId = 0;
    let visible = true;
    let width = 0;
    let height = 0;
    let time = 0;
    let lastTs = 0;

    const cursor = { x: -9999, y: -9999, active: false };

    const buildGrid = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

      // Scale column density cleanly on smaller mobile screens to keep crisp rhythm
      const cols = Math.max(14, Math.min(count, Math.round((width / 1440) * count)));
      const spacing = width / cols;
      const rows = Math.max(8, Math.ceil(height / spacing));
      const halfLen = Math.max(4.5, Math.min(10, spacing * 0.27));

      const frag = document.createDocumentFragment();
      const nextCells: LineCell[] = [];
      const freq = 0.0014 * (resolution / 9);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = (c + 0.5) * spacing;
          const by = (r + 0.5) * (height / rows);
          const line = document.createElementNS(SVG_NS, "line");
          line.setAttribute("x1", String(-halfLen));
          line.setAttribute("y1", "0");
          line.setAttribute("x2", String(halfLen));
          line.setAttribute("y2", "0");
          line.setAttribute("stroke", strokeColor);
          line.setAttribute("stroke-width", "1.35");
          line.setAttribute("stroke-linecap", "round");

          const initAngle = simplex2D(bx * freq, by * freq) * 180;
          line.setAttribute(
            "transform",
            `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${initAngle.toFixed(1)})`
          );

          frag.appendChild(line);
          nextCells.push({
            el: line,
            bx,
            by,
            nx: bx * freq,
            ny: by * freq,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            angle: initAngle,
          });
        }
      }

      svg.replaceChildren(frag);
      cells = nextCells;
    };

    buildGrid();

    const ro = new ResizeObserver(() => buildGrid());
    ro.observe(wrap);

    if (reducedMotion) {
      return () => {
        ro.disconnect();
        svg.replaceChildren();
      };
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!hover) return;
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      cursor.active = true;
    };
    const onPointerLeave = () => {
      cursor.active = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    io.observe(wrap);

    const radius = 155;
    const speed = movement * 0.000014;
    const springK = 0.085;
    const damping = 0.84;

    const tick = (ts: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!visible || document.hidden) {
        lastTs = ts;
        return;
      }
      const dt = lastTs ? Math.min(36, ts - lastTs) : 16.67;
      lastTs = ts;
      time += dt * speed;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        const noiseVal = simplex2D(cell.nx + time, cell.ny + time * 0.72);
        let targetAngle = noiseVal * 150;

        if (hover && cursor.active) {
          const dx = cell.bx + cell.ox - cursor.x;
          const dy = cell.by + cell.oy - cursor.y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius && dist > 0.5) {
            const influence = 1 - dist / radius;
            const push = influence * influence * force * 0.9;
            cell.vx += (dx / dist) * push;
            cell.vy += (dy / dist) * push;
            // Subtle tangent bend around cursor ripple
            const tangentDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
            targetAngle = targetAngle * (1 - influence * 0.65) + tangentDeg * (influence * 0.65);
          }
        }

        // Spring-damped return to grid anchor
        cell.vx = (cell.vx - cell.ox * springK) * damping;
        cell.vy = (cell.vy - cell.oy * springK) * damping;
        cell.ox += cell.vx;
        cell.oy += cell.vy;

        // Smooth angle easing
        const diff = targetAngle - cell.angle;
        cell.angle += diff * 0.14;

        cell.el.setAttribute(
          "transform",
          `translate(${(cell.bx + cell.ox).toFixed(1)} ${(cell.by + cell.oy).toFixed(1)}) rotate(${cell.angle.toFixed(1)})`
        );
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      io.disconnect();
      ro.disconnect();
      svg.replaceChildren();
    };
  }, [count, movement, hover, force, resolution, strokeColor]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ backgroundColor }}
    >
      <svg ref={svgRef} className="block h-full w-full" preserveAspectRatio="none" />
    </div>
  );
}
