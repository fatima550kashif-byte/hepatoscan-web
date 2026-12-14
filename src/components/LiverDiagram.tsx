"use client";

import { useState, type KeyboardEvent } from "react";
import { Flame, Minus, Plus, RotateCcw } from "lucide-react";
import { ANATOMY, regionById, type RegionId } from "@/lib/anatomy";
import FadeIcon from "@/components/ui/FadeIcon";
import { PulseButton } from "@/components/ui/PulseButton";

/* --------------------------------------------------------------------------
 * Multi-layered anatomical liver illustration (viewBox 0 0 800 500).
 * Visceral-tilted anatomical view displaying the right, left, caudate and
 * quadrate lobes, falciform ligament, inferior vena cava, branching hepatic
 * portal vein, hepatic artery, and emerald gallbladder / biliary tree.
 * ------------------------------------------------------------------------ */
const SILHOUETTE =
  "M58 228C54 128 176 54 338 58C414 60 468 74 516 90C612 114 714 134 750 162C760 174 748 192 722 200C644 226 558 264 490 304C446 332 398 362 346 376C248 402 118 398 80 326C62 292 56 258 58 228Z";

const PATHS = {
  right:
    "M338 58C350 144 334 258 346 376C248 402 118 398 80 326C62 292 56 258 58 228C54 128 176 54 338 58Z",
  left: "M516 90C612 114 714 134 750 162C760 174 748 192 722 200C644 226 558 264 490 304C500 232 496 160 516 90Z",
  caudate:
    "M362 96C398 86 452 94 478 114C488 144 484 172 474 192C434 202 394 200 362 188C352 158 352 126 362 96Z",
  quadrate:
    "M374 248C412 240 454 242 478 254C484 280 478 304 466 324C434 342 402 352 376 354C368 318 366 282 374 248Z",
  gallbladder:
    "M348 252C364 266 368 304 358 346C351 380 336 410 310 412C286 414 278 392 286 362C294 322 316 280 336 254C340 248 345 248 348 252Z",
};

const VESSELS = {
  portal: [
    "M442 496C440 402 434 302 428 226",
    "M428 226C388 218 336 212 260 194",
    "M428 226C472 220 526 208 594 184",
  ],
  portalBranches: [
    "M260 194C228 174 192 162 154 162",
    "M260 194C234 218 202 248 168 274",
    "M218 232C206 258 198 286 196 312",
    "M594 184C626 168 658 158 690 156",
    "M594 184C620 196 648 200 676 194",
  ],
  artery: [
    "M400 496C400 402 402 320 406 238",
    "M406 238C366 234 324 234 274 222",
    "M406 238C454 234 516 224 574 206",
  ],
  arteryBranches: [
    "M274 222C246 210 218 204 190 206",
    "M274 222C250 242 228 264 208 284",
    "M574 206C600 198 624 192 648 190",
  ],
  bile: [
    "M472 496C470 402 464 320 456 248",
    "M456 248C420 262 382 262 352 258",
    "M456 248C418 238 358 234 294 236",
    "M456 248C492 242 534 234 576 222",
  ],
};

const ZOOM_STEPS = [1, 1.4, 1.9, 2.5];

export default function LiverDiagram() {
  const [active, setActive] = useState<RegionId>("right-lobe");
  const [hovered, setHovered] = useState<RegionId | null>(null);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [gradCam, setGradCam] = useState(false);

  const region = regionById(active);
  const zoom = ZOOM_STEPS[zoomIndex];
  const focus = zoom === 1 ? { x: 400, y: 250 } : region.focus;
  const half = { w: 400 / zoom, h: 250 / zoom };
  const fx = Math.min(Math.max(focus.x, half.w), 800 - half.w);
  const fy = Math.min(Math.max(focus.y, half.h), 500 - half.h);

  const regionProps = (id: RegionId) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": regionById(id).name,
    "aria-pressed": active === id,
    className: "liver-region",
    // Tip 9: Hover, focus and tap update the details box instantly.
    onMouseEnter: () => {
      setHovered(id);
      setActive(id);
    },
    onMouseLeave: () => setHovered(null),
    onFocus: () => setActive(id),
    onClick: () => setActive(id),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setActive(id);
      }
    },
  });

  const isHighlighted = (id: RegionId) => active === id || hovered === id;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.52fr_1fr]">
      <div className="card overflow-hidden p-3 sm:p-5">
        {/* Tip 8: Don't show too many choices at once. Four focused controls. */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-3">
          <div className="flex items-center gap-2" role="group" aria-label="Zoom controls">
            <PulseButton
              variant="surface"
              className="w-12 !px-0"
              onClick={() => setZoomIndex((z) => Math.min(z + 1, ZOOM_STEPS.length - 1))}
              disabled={zoomIndex === ZOOM_STEPS.length - 1}
              aria-label="Zoom in"
            >
              <Plus className="h-5 w-5" />
            </PulseButton>
            <PulseButton
              variant="surface"
              className="w-12 !px-0"
              onClick={() => setZoomIndex((z) => Math.max(z - 1, 0))}
              disabled={zoomIndex === 0}
              aria-label="Zoom out"
            >
              <Minus className="h-5 w-5" />
            </PulseButton>
            <PulseButton
              variant="surface"
              onClick={() => {
                setZoomIndex(0);
                setGradCam(false);
                setActive("right-lobe");
              }}
              aria-label="Reset view"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </PulseButton>
            <span className="hidden pl-1 text-sm font-semibold tabular-nums text-garden sm:inline">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          <PulseButton
            variant={gradCam ? "plumeria" : "surface"}
            onClick={() => setGradCam((g) => !g)}
            aria-pressed={gradCam}
          >
            {/* Tip 3: The toggle icon cross-fades with a blur between states. */}
            <FadeIcon
              active={gradCam}
              className="h-4 w-4"
              on={<Flame className="h-4 w-4" />}
              off={<Flame className="h-4 w-4 opacity-60" />}
            />
            Grad-CAM {gradCam ? "On" : "Preview"}
          </PulseButton>
        </div>

        <div className="relative overflow-hidden rounded-[1.45rem] border border-line bg-[radial-gradient(circle_at_45%_35%,#ffffff_0%,#FAF5EE_60%,#F2E8DA_100%)]">
          <svg
            viewBox="0 0 800 500"
            className="block h-auto w-full touch-manipulation"
            role="group"
            aria-label="Realistic interactive liver anatomy diagram"
          >
            <defs>
              {/* Soft anatomical drop shadow */}
              <filter id="organ-shadow" x="-12%" y="-12%" width="124%" height="128%">
                <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#1F5129" floodOpacity="0.14" />
              </filter>
              {/* Crisp bright glow for hovered/active structure */}
              <filter id="active-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Right Lobe rich warm coral-terracotta with Plumeria highlight */}
              <radialGradient id="grad-right-lobe" cx="32%" cy="30%" r="72%">
                <stop offset="0%" stopColor="#FFA9B6" />
                <stop offset="32%" stopColor="#E96D68" />
                <stop offset="75%" stopColor="#C44544" />
                <stop offset="100%" stopColor="#942C32" />
              </radialGradient>

              {/* Left Lobe vivid warm rose-terracotta */}
              <radialGradient id="grad-left-lobe" cx="35%" cy="35%" r="72%">
                <stop offset="0%" stopColor="#FFB8C4" />
                <stop offset="38%" stopColor="#EC7774" />
                <stop offset="82%" stopColor="#C84B4A" />
                <stop offset="100%" stopColor="#9B3238" />
              </radialGradient>

              {/* Caudate Lobe deeper plum-coral depth */}
              <radialGradient id="grad-caudate" cx="45%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#F593A2" />
                <stop offset="48%" stopColor="#CE5259" />
                <stop offset="100%" stopColor="#8E2B37" />
              </radialGradient>

              {/* Quadrate Lobe warm terracotta-coral */}
              <radialGradient id="grad-quadrate" cx="48%" cy="40%" r="70%">
                <stop offset="0%" stopColor="#FAA0AC" />
                <stop offset="50%" stopColor="#D7595E" />
                <stop offset="100%" stopColor="#98323B" />
              </radialGradient>

              {/* Gallbladder vivid bright emerald-jade */}
              <radialGradient id="grad-gallbladder" cx="38%" cy="35%" r="68%">
                <stop offset="0%" stopColor="#7DF0A7" />
                <stop offset="40%" stopColor="#26B05D" />
                <stop offset="82%" stopColor="#177F41" />
                <stop offset="100%" stopColor="#0E562A" />
              </radialGradient>

              {/* Portal Vein cobalt gradient */}
              <linearGradient id="grad-portal" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="55%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>

              {/* Hepatic Artery crimson gradient */}
              <linearGradient id="grad-artery" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FF5270" />
                <stop offset="55%" stopColor="#D92648" />
                <stop offset="100%" stopColor="#96132E" />
              </linearGradient>

              {/* Falciform ligament pearl sheen */}
              <linearGradient id="grad-ligament" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="50%" stopColor="#F2E8DA" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#D8C7B1" stopOpacity="0.85" />
              </linearGradient>

              {/* Grad-CAM preview overlay */}
              <radialGradient id="cam-grad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF7C2" stopOpacity="0.96" />
                <stop offset="25%" stopColor="#FF3B5C" stopOpacity="0.88" />
                <stop offset="55%" stopColor="#FB90A2" stopOpacity="0.55" />
                <stop offset="80%" stopColor="#1F5129" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#1F5129" stopOpacity="0" />
              </radialGradient>

              <clipPath id="liver-clip">
                <path d={SILHOUETTE} />
                <path d={PATHS.gallbladder} />
              </clipPath>

              <pattern id="clinical-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0H0V40" fill="none" stroke="#1F5129" strokeOpacity="0.06" />
              </pattern>
            </defs>

            <rect width="800" height="500" fill="url(#clinical-grid)" />

            <g
              style={{
                transform: `translate(400px, 250px) scale(${zoom}) translate(${-fx}px, ${-fy}px)`,
                transition: "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {/* Inferior Vena Cava emerging behind the caudate lobe */}
              <g pointerEvents="none">
                <path
                  d="M350 22V140"
                  stroke="#3B82F6"
                  strokeOpacity="0.45"
                  strokeWidth="30"
                  strokeLinecap="round"
                />
                <path
                  d="M346 24V136"
                  stroke="#DBEAFE"
                  strokeOpacity="0.65"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </g>

              {/* Base organ body with soft shadow */}
              <g filter="url(#organ-shadow)">
                <path
                  d={SILHOUETTE}
                  fill="#B43B40"
                  stroke="#7D232A"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                />

                {/* Right Lobe */}
                <path
                  d={PATHS.right}
                  {...regionProps("right-lobe")}
                  fill="url(#grad-right-lobe)"
                  filter={isHighlighted("right-lobe") ? "url(#active-glow)" : undefined}
                  stroke={isHighlighted("right-lobe") ? "#1F5129" : "#8E2E35"}
                  strokeOpacity={isHighlighted("right-lobe") ? 1 : 0.45}
                  strokeWidth={isHighlighted("right-lobe") ? 3.2 : 1.5}
                  strokeLinejoin="round"
                />
                {/* Organic specular highlight on right lobe dome */}
                <path
                  d="M112 162C144 106 220 82 292 88C242 104 176 130 130 184C116 196 104 180 112 162Z"
                  fill="#FFFFFF"
                  fillOpacity="0.22"
                  pointerEvents="none"
                />

                {/* Left Lobe */}
                <path
                  d={PATHS.left}
                  {...regionProps("left-lobe")}
                  fill="url(#grad-left-lobe)"
                  filter={isHighlighted("left-lobe") ? "url(#active-glow)" : undefined}
                  stroke={isHighlighted("left-lobe") ? "#1F5129" : "#8E2E35"}
                  strokeOpacity={isHighlighted("left-lobe") ? 1 : 0.45}
                  strokeWidth={isHighlighted("left-lobe") ? 3.2 : 1.5}
                  strokeLinejoin="round"
                />
                {/* Specular highlight on left lobe */}
                <path
                  d="M538 116C600 128 660 144 708 164C654 166 594 156 544 142C530 136 526 116 538 116Z"
                  fill="#FFFFFF"
                  fillOpacity="0.2"
                  pointerEvents="none"
                />

                {/* Caudate Lobe */}
                <path
                  d={PATHS.caudate}
                  {...regionProps("caudate-lobe")}
                  fill="url(#grad-caudate)"
                  filter={isHighlighted("caudate-lobe") ? "url(#active-glow)" : undefined}
                  stroke={isHighlighted("caudate-lobe") ? "#1F5129" : "#7D232A"}
                  strokeOpacity={isHighlighted("caudate-lobe") ? 1 : 0.55}
                  strokeWidth={isHighlighted("caudate-lobe") ? 3.2 : 1.5}
                  strokeLinejoin="round"
                />

                {/* Quadrate Lobe */}
                <path
                  d={PATHS.quadrate}
                  {...regionProps("quadrate-lobe")}
                  fill="url(#grad-quadrate)"
                  filter={isHighlighted("quadrate-lobe") ? "url(#active-glow)" : undefined}
                  stroke={isHighlighted("quadrate-lobe") ? "#1F5129" : "#7D232A"}
                  strokeOpacity={isHighlighted("quadrate-lobe") ? 1 : 0.55}
                  strokeWidth={isHighlighted("quadrate-lobe") ? 3.2 : 1.5}
                  strokeLinejoin="round"
                />

                {/* Falciform ligament / ligamentum teres division */}
                <path
                  d="M514 90C504 142 500 198 494 256C491 278 488 296 484 312C478 300 480 278 482 252C486 196 492 142 502 88Z"
                  fill="url(#grad-ligament)"
                  stroke="#B8A48A"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                  pointerEvents="none"
                />
              </g>

              {/* Intrahepatic portal venous twigs (subtle vascular depth) */}
              <g fill="none" stroke="#1D4ED8" strokeOpacity="0.34" strokeWidth="3.5" strokeLinecap="round" pointerEvents="none">
                {VESSELS.portalBranches.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
              <g fill="none" stroke="#E02D4B" strokeOpacity="0.32" strokeWidth="2.2" strokeLinecap="round" pointerEvents="none">
                {VESSELS.arteryBranches.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>

              {/* Hepatic Portal Vein (Vivid Cobalt Blue) */}
              <g
                {...regionProps("portal-vein")}
                filter={isHighlighted("portal-vein") ? "url(#active-glow)" : undefined}
              >
                {VESSELS.portal.map((d) => (
                  <path key={`hit-${d}`} d={d} stroke="transparent" strokeWidth="30" fill="none" />
                ))}
                {VESSELS.portal.map((d) => (
                  <path
                    key={d}
                    d={d}
                    stroke="url(#grad-portal)"
                    strokeWidth={isHighlighted("portal-vein") ? 19 : 15}
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
                {VESSELS.portal.map((d) => (
                  <path
                    key={`shine-${d}`}
                    d={d}
                    stroke="#93C5FD"
                    strokeOpacity="0.7"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
              </g>

              {/* Gallbladder & Bile Ducts (Bright Emerald / Jade Green) */}
              <g
                {...regionProps("biliary")}
                filter={isHighlighted("biliary") ? "url(#active-glow)" : undefined}
              >
                <path
                  d={PATHS.gallbladder}
                  fill="url(#grad-gallbladder)"
                  stroke={isHighlighted("biliary") ? "#1F5129" : "#0F5132"}
                  strokeWidth={isHighlighted("biliary") ? 3.2 : 1.8}
                />
                {/* Glossy highlight on gallbladder fundus */}
                <path
                  d="M326 296C315 324 306 354 304 384"
                  stroke="#D1FAE5"
                  strokeOpacity="0.65"
                  strokeWidth="6"
                  fill="none"
                  strokeLinecap="round"
                  pointerEvents="none"
                />
                {VESSELS.bile.map((d) => (
                  <path key={`hit-${d}`} d={d} stroke="transparent" strokeWidth="24" fill="none" />
                ))}
                {VESSELS.bile.map((d) => (
                  <path
                    key={d}
                    d={d}
                    stroke="#16803C"
                    strokeWidth={isHighlighted("biliary") ? 7.5 : 5.8}
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
                {VESSELS.bile.map((d) => (
                  <path
                    key={`in-${d}`}
                    d={d}
                    stroke="#86EFAC"
                    strokeOpacity="0.85"
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
              </g>

              {/* Hepatic Artery (Bright Arterial Crimson) */}
              <g
                {...regionProps("hepatic-artery")}
                filter={isHighlighted("hepatic-artery") ? "url(#active-glow)" : undefined}
              >
                {VESSELS.artery.map((d) => (
                  <path key={`hit-${d}`} d={d} stroke="transparent" strokeWidth="24" fill="none" />
                ))}
                {VESSELS.artery.map((d) => (
                  <path
                    key={d}
                    d={d}
                    stroke="url(#grad-artery)"
                    strokeWidth={isHighlighted("hepatic-artery") ? 9.5 : 7}
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
                {VESSELS.artery.map((d) => (
                  <path
                    key={`hi-${d}`}
                    d={d}
                    stroke="#FFB3C1"
                    strokeOpacity="0.7"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
              </g>

              {/* Grad-CAM preview overlay, clipped to the liver */}
              <g
                clipPath="url(#liver-clip)"
                pointerEvents="none"
                style={{ opacity: gradCam ? 0.85 : 0, transition: "opacity 260ms ease" }}
              >
                <circle cx={region.focus.x} cy={region.focus.y} r="122" fill="url(#cam-grad)" />
                <circle cx={region.focus.x + 68} cy={region.focus.y + 38} r="58" fill="url(#cam-grad)" opacity="0.55" />
              </g>

              {/* Active structure focal pin */}
              <g pointerEvents="none" transform={`translate(${region.focus.x} ${region.focus.y})`}>
                <circle r="6.5" fill="#1F5129" stroke="#FFFFFF" strokeWidth="2.5" />
                <circle r="15" fill="none" stroke="#FB90A2" strokeWidth="2" />
              </g>
            </g>
          </svg>

          <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-2 text-[11px] font-semibold text-ink/75">
            <span className="flex items-center gap-1.5 rounded-full border border-line bg-white/95 px-2.5 py-1 shadow-sm">
              <span className="h-2 w-4 rounded-full bg-[#E96D68]" /> Hepatic lobes
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-line bg-white/95 px-2.5 py-1 shadow-sm">
              <span className="h-2 w-4 rounded-full bg-[#1D4ED8]" /> Portal vein
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-line bg-white/95 px-2.5 py-1 shadow-sm">
              <span className="h-1.5 w-4 rounded-full bg-[#D92648]" /> Hepatic artery
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-line bg-white/95 px-2.5 py-1 shadow-sm">
              <span className="h-2 w-4 rounded-full bg-[#16803C]" /> Bile ducts &amp; gallbladder
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Select an anatomical structure">
          {ANATOMY.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setActive(r.id)}
              aria-pressed={active === r.id}
              className={`min-h-[44px] rounded-full px-4 text-[13.5px] font-semibold transition-colors duration-fast ${
                active === r.id
                  ? "bg-garden text-white shadow-sm"
                  : "border border-line bg-surface text-garden hover:border-plumeria hover:bg-plumeria-soft"
              }`}
            >
              {r.name}
            </button>
          ))}
        </div>
      </div>

      {/* Tip 2: Open details in the same box, not a new page.
          Tip 6: A single focused details panel for the selected structure. */}
      <aside
        className="card relative flex flex-col p-6 sm:p-8 lg:sticky lg:top-28 lg:self-start"
        aria-live="polite"
      >
        <div key={region.id} className="animate-page-in">
          <span className="eyebrow">{region.kind}</span>
          <h3 className="mt-4 text-4xl font-semibold leading-tight text-garden sm:text-[2.75rem]">
            {region.name}
          </h3>
          <p className="mt-2 font-display text-xl italic text-crimson">{region.segments}</p>

          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-garden">
                Physiological function
              </p>
              <p className="mt-2 leading-relaxed text-ink/85">{region.function}</p>
            </div>
            <div className="rounded-2xl border border-plumeria/40 bg-plumeria-soft/65 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-garden">
                Clinical screening relevance
              </p>
              <p className="mt-2 leading-relaxed text-ink/85">{region.relevance}</p>
            </div>
          </div>
        </div>
        <p className="mt-6 text-xs text-ink/55">
          Hover, tap or tab to any structure on the diagram. The Grad-CAM preview is an illustrative overlay.
        </p>
      </aside>
    </div>
  );
}
