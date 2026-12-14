"use client";

/* eslint-disable @next/next/no-img-element */
import type { GradCamFocus } from "@/lib/types";

interface ScanViewerProps {
  src?: string;
  alt: string;
  gradCam: GradCamFocus;
  gradCamImageUrl?: string;
  showCam: boolean;
}

/**
 * Displays the uploaded liver scan with an optional Grad-CAM heatmap overlay.
 * Renders the real base64 PNG heatmap returned by the Python DenseNet121
 * service whenever present; falls back to the synthetic radial focus only when
 * no Grad-CAM image was returned.
 */
export default function ScanViewer({ src, alt, gradCam, gradCamImageUrl, showCam }: ScanViewerProps) {
  const r = Math.max(0.08, gradCam.radius) * 100;
  const a = gradCam.intensity;
  const synthetic = `radial-gradient(${r}% ${r}% at ${gradCam.x * 100}% ${gradCam.y * 100}%,
      rgba(255,247,194,${0.92 * a}) 0%,
      rgba(217,56,90,${0.85 * a}) 32%,
      rgba(251,144,162,${0.55 * a}) 62%,
      rgba(31,81,41,${0.32 * a}) 82%,
      rgba(31,81,41,0) 100%)`;

  const hasLiveGradCam = Boolean(gradCamImageUrl && gradCamImageUrl.startsWith("data:image/"));

  return (
    <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-[1.4rem] border border-line bg-[#101c15] p-3">
      {src ? (
        <div className="relative">
          <img src={src} alt={alt} className="block max-h-[420px] w-auto max-w-full rounded-xl" />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-xl transition-opacity duration-base"
            style={{ opacity: showCam ? 1 : 0 }}
          >
            {gradCamImageUrl ? (
              <img
                src={gradCamImageUrl}
                alt="DenseNet121 Grad-CAM heatmap overlay"
                className="h-full w-full rounded-xl object-fill opacity-75 mix-blend-screen"
              />
            ) : (
              <div className="h-full w-full rounded-xl mix-blend-screen" style={{ background: synthetic }} />
            )}
          </div>
          {showCam && (
            <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-garden-dark shadow-sm backdrop-blur-sm">
              {hasLiveGradCam ? "Live DenseNet121 Grad-CAM" : "Synthetic Focus Overlay"}
            </span>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-10 text-pristine/70">
          <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden>
            <rect x="6" y="6" width="52" height="52" rx="10" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M16 40c8-14 18-18 32-14" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="24" cy="24" r="4" fill="currentColor" />
          </svg>
          <p className="text-sm">No stored preview for this case</p>
        </div>
      )}
      {/* Frame corners */}
      <svg
        className="pointer-events-none absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)] text-plumeria/70"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
        aria-hidden
      >
        <path
          d="M0 8V0h8M92 0h8v8M100 92v8h-8M8 100H0v-8"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.9"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
