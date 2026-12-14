"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef } from "react";
import { buildGlideSettleKeyframes } from "@/lib/choreography";

const EVIDENCE_METRICS = [
  { value: "DenseNet121", label: "Backbone Architecture", note: "121-layer dense feature reuse" },
  { value: "1,799", label: "Held-Out Test Scans", note: "Balanced across all 5 classes" },
  { value: "5 Classes", label: "Multi-Class Output", note: "3 malignant, 1 benign, 1 healthy" },
  { value: "70%", label: "Review Threshold", note: "Flags low-confidence scans" },
];

const CARDS = [
  {
    num: "01",
    title: "Normal Parenchyma",
    subtitle: "Healthy Baseline MRI (360 test scans)",
    image: "/images/scan_healthy.png",
    href: "#comparison",
    lag: 0,
  },
  {
    num: "02",
    title: "Cholangiocarcinoma",
    subtitle: "Grad-CAM Focal Biliary Attention (377 test scans)",
    image: "/images/gradcam_cholangiocarcinoma.png",
    href: "#comparison",
    lag: 150,
  },
  {
    num: "03",
    title: "Hepatocellular Carcinoma",
    subtitle: "High-Urgency Triage Output (349 test scans)",
    image: "/images/gradcam_hcc.png",
    href: "#triage",
    lag: 300,
  },
];

function DiagonalArrow({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M5.5 14.5L14.5 5.5M14.5 5.5H7.2M14.5 5.5V12.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Section 6: "Evidences of DenseNet" — Trained DenseNet121 architecture metrics,
 * evaluation evidence, and 3 tall editorial visual plates animated with the
 * exact 55-keyframe glide-then-settle curve (1800ms linear) on viewport entry.
 */
export default function EditorialShowcase() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-glide-lag]"));
    targets.forEach((node) => {
      node.style.opacity = "0";
      node.style.transform = "translate3d(0, 320px, 0)";
    });

    const keyframes = buildGlideSettleKeyframes(320);
    const anims: Animation[] = [];
    let played = false;

    const io = new IntersectionObserver(
      (entries) => {
        if (played || !entries.some((e) => e.isIntersecting)) return;
        played = true;
        io.disconnect();

        targets.forEach((node) => {
          const lag = Number(node.dataset.glideLag ?? "0");
          const anim = node.animate(keyframes, {
            delay: lag,
            duration: 1800,
            easing: "linear",
            fill: "both",
          });
          anims.push(anim);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    io.observe(root);

    return () => {
      io.disconnect();
      anims.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <section
      id="evidence"
      ref={sectionRef}
      aria-label="Evidences of DenseNet121"
      className="relative scroll-mt-24 py-20"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 xl:pl-20">
        {/* Editorial header row with exact 0ms / 100ms / 100ms lags */}
        <div className="mb-10 grid gap-6 border-b border-line pb-8 lg:grid-cols-[1.2fr_1fr_auto] lg:items-end">
          <div data-glide-lag="0" className="will-change-transform">
            <span className="eyebrow">Evidences of DenseNet</span>
            <h2 className="text-pop mt-4 text-4xl font-semibold leading-[1.04] text-garden-dark sm:text-5xl lg:text-[3.5rem]">
              Trained <em className="font-medium text-raspberry">DenseNet121</em> Evaluation &amp; Grad-CAM
            </h2>
          </div>

          <p
            data-glide-lag="100"
            className="text-pop canvas-panel max-w-md px-3.5 py-2.5 text-[15.5px] font-medium leading-relaxed text-ink will-change-transform"
          >
            Built on DenseNet121 transfer learning and evaluated across 1,799 held-out hepatic
            slices. Grad-CAM overlays verify that predictions attend to parenchymal lesions rather
            than background border artefacts.
          </p>

          <Link
            href="/triage"
            data-glide-lag="100"
            aria-label="Open Scan Triage Workspace"
            className="group inline-flex h-14 w-14 items-center justify-center rounded-full border border-line bg-white/95 text-garden-dark shadow-card transition-colors duration-base hover:border-plumeria hover:bg-plumeria-soft will-change-transform"
          >
            <DiagonalArrow className="h-5 w-5 transition-transform duration-base group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Trained DenseNet121 architecture & evaluation metrics bar */}
        <dl className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {EVIDENCE_METRICS.map((m) => (
            <div key={m.label} className="card p-5">
              <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-raspberry">
                {m.label}
              </dt>
              <dd className="mt-1.5 font-display text-3xl font-semibold text-garden-dark sm:text-4xl">
                {m.value}
              </dd>
              <p className="mt-1 text-xs font-medium text-ink/75">{m.note}</p>
            </div>
          ))}
        </dl>

        {/* 3 Tall Editorial Visual Cards with 0ms / 150ms / 300ms glide lags */}
        <div className="grid gap-6 md:grid-cols-3">
          {CARDS.map((card) => (
            <Link
              key={card.num}
              href={card.href}
              data-glide-lag={String(card.lag)}
              className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white/95 shadow-card backdrop-blur-sm transition-colors duration-base hover:border-garden/40 will-change-transform"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#101913]">
                <img
                  src={card.image}
                  alt={`${card.title} — ${card.subtitle}`}
                  className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-white/95 px-3 py-1 font-display text-sm font-bold text-garden-dark backdrop-blur-sm">
                  {card.num}
                </span>
              </div>

              <div className="flex items-end justify-between gap-3 p-5">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-raspberry">
                    {card.subtitle}
                  </p>
                  <h3 className="mt-1 truncate font-display text-2xl font-semibold text-garden-dark sm:text-[1.7rem]">
                    {card.title}
                  </h3>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-garden-dark transition-transform duration-base group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-plumeria group-hover:bg-plumeria-soft">
                  <DiagonalArrow className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
