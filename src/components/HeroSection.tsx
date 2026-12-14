"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, ArrowUpRight, Compass } from "lucide-react";
import Disclaimer from "@/components/Disclaimer";
import SimpleLiverIllustration from "@/components/SimpleLiverIllustration";
import TextMorph from "@/components/TextMorph";
import { PulseLink } from "@/components/ui/PulseButton";
import {
  COUT,
  QOUT,
  WORDMARK_STAGGER_ORDER,
  waitForHeroReady,
} from "@/lib/choreography";

const WORDMARK_LETTERS = "HEPATOSCAN".split("");

const CAPTIONS = [
  { num: "01", line1: "DenseNet121", line2: "5-Class MRI" },
  { num: "02", line1: "Grad-CAM", line2: "Focal Heatmaps" },
  { num: "03", line1: "Hepatic Imaging", line2: "Visual Clarity" },
  { num: "04", line1: "Clinical Triage", line2: "Saved History" },
];

/**
 * Embers Foundry-style Editorial Hero with aligned right column (paragraph +
 * borderless horizontally exploding liver diagram sharing one crisp vertical
 * axis), TextMorph primary header, WAAPI choreography triggered right after
 * LogoRevealIntro, compact Grad-CAM preview card, architectural wordmark,
 * and 01-04 masked captions.
 */
export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    const anims: Animation[] = [];

    void waitForHeroReady(3400).then(() => {
      if (cancelled || !sectionRef.current) return;
      const el = sectionRef.current;

      // 1. Hero liver illustration container: scale(1.12) -> scale(1) (0ms, 1350ms, QOUT)
      const liver = el.querySelector<HTMLElement>("[data-hero-liver]");
      if (liver) {
        anims.push(
          liver.animate(
            [{ transform: "scale(1.12)" }, { transform: "scale(1)" }],
            { delay: 0, duration: 1350, easing: QOUT, fill: "both" }
          )
        );
      }

      // 3. Hero headline inner block: translateY(-100%) -> none (390ms, 950ms, COUT)
      const headline = el.querySelector<HTMLElement>("[data-hero-headline]");
      if (headline) {
        anims.push(
          headline.animate(
            [{ transform: "translateY(-100%)" }, { transform: "none" }],
            { delay: 390, duration: 950, easing: COUT, fill: "both" }
          )
        );
      }

      // 4. Hero body inner block: translateY(100%) -> none (450ms, 900ms, COUT)
      const body = el.querySelector<HTMLElement>("[data-hero-body]");
      if (body) {
        anims.push(
          body.animate(
            [{ transform: "translateY(100%)" }, { transform: "none" }],
            { delay: 450, duration: 900, easing: COUT, fill: "both" }
          )
        );
      }

      // 5. Preview card: opacity 0 -> 1 (570ms, 260ms, linear)
      const preview = el.querySelector<HTMLElement>("[data-hero-preview]");
      if (preview) {
        anims.push(
          preview.animate([{ opacity: 0 }, { opacity: 1 }], {
            delay: 570,
            duration: 260,
            easing: "linear",
            fill: "both",
          })
        );
      }

      // 7. Architectural wordmark letters: staggered non-linear order (630ms+, 450ms each, COUT)
      const letters = el.querySelectorAll<HTMLElement>("[data-wordmark-letter]");
      WORDMARK_STAGGER_ORDER.forEach((letterIndex, orderIdx) => {
        const node = letters[letterIndex];
        if (!node) return;
        anims.push(
          node.animate(
            [
              { opacity: 0, transform: "translateY(0.06em)" },
              { opacity: 1, transform: "none" },
            ],
            {
              delay: 630 + orderIdx * 42,
              duration: 450,
              easing: COUT,
              fill: "both",
            }
          )
        );
      });

      // 8. Bottom captions 01-04 inner rows: translateY(100%) -> none (730, 870, 970, 1000ms, 220ms each, COUT)
      const captions = el.querySelectorAll<HTMLElement>("[data-hero-caption]");
      const captionDelays = [730, 870, 970, 1000];
      captions.forEach((node, idx) => {
        anims.push(
          node.animate(
            [{ transform: "translateY(100%)" }, { transform: "none" }],
            {
              delay: captionDelays[idx] ?? 1000,
              duration: 220,
              easing: COUT,
              fill: "both",
            }
          )
        );
      });
    });

    return () => {
      cancelled = true;
      anims.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="relative overflow-hidden pb-16 pt-[108px] sm:pt-[118px]"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 xl:pl-20">
        {/* Two balanced columns: Left editorial identity & CTAs | Right strictly aligned paragraph + liver diagram */}
        <div className="grid items-start gap-10 lg:grid-cols-[0.95fr_1.15fr] lg:gap-12">
          {/* Left Column: Masked Headline, TextMorph, Grad-CAM Preview Card & Primary CTAs */}
          <div className="flex flex-col items-start">
            <div className="overflow-hidden">
              <span
                data-hero-headline
                className="text-pop block text-xs font-bold uppercase tracking-[0.24em] text-garden-dark sm:text-[13px]"
              >
                Explainable AI for 2D MRI Liver Screening.
              </span>
            </div>

            {/* Tip 6: Single focal hero display header with gooey TextMorph */}
            <h1
              id="hero-title"
              className="text-pop mt-3 font-display text-[clamp(3.6rem,10vw,7.4rem)] font-semibold leading-[0.88] tracking-[-0.025em] text-garden-dark"
            >
              <TextMorph
                words={["HepatoScan", "Liver AI", "MRI Triage"]}
                duration={1}
                hold={2.2}
                easing="ease-in-out"
              />
            </h1>

            {/* Mid-left compact 1px-bordered Grad-CAM preview card */}
            <Link
              href="/triage"
              data-hero-preview
              className="group mt-8 flex w-full max-w-md items-center gap-4 rounded-2xl border border-line bg-white/95 p-3 shadow-card backdrop-blur-sm transition-colors duration-base hover:border-garden/40"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-[#0f1712]">
                <img
                  src="/images/gradcam_cholangiocarcinoma.png"
                  alt="Trained DenseNet121 Grad-CAM preview thumbnail"
                  data-hero-asset
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-raspberry">
                  Live Grad-CAM Preview
                </p>
                <p className="mt-1 font-display text-2xl font-semibold leading-tight text-garden-dark">
                  Run Scan Triage
                </p>
                <p className="mt-1 text-xs font-medium leading-snug text-ink/80">
                  Upload a 2D liver MRI slice for instant class probabilities and heatmap focus.
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-garden-dark transition-transform duration-base group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-plumeria group-hover:bg-plumeria-soft">
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </span>
            </Link>

            <div className="mt-7 flex flex-wrap gap-3">
              <PulseLink href="/triage" variant="plumeria" size="lg">
                Analyze Scan <ArrowRight className="h-5 w-5" />
              </PulseLink>
              <PulseLink href="/anatomy" variant="surface" size="lg">
                <Compass className="h-5 w-5" /> Explore Anatomy
              </PulseLink>
            </div>
          </div>

          {/* Right Column: Paragraph and Borderless Horizontally Exploding Liver strictly on one vertical axis */}
          <div className="flex w-full max-w-2xl flex-col items-start gap-6 lg:ml-auto">
            <div className="w-full overflow-hidden">
              <p
                data-hero-body
                className="text-pop canvas-panel w-full px-4 py-3 text-[15.5px] font-medium leading-relaxed text-ink sm:text-base"
              >
                A fine-tuned DenseNet121 classifier screens 2D cross-sectional hepatic MRI across
                five clinical classes, pairing rapid triage urgency scoring with Grad-CAM heatmaps
                that highlight focal tissue morphology behind every prediction.
              </p>
            </div>

            <div data-hero-liver className="w-full will-change-transform">
              <SimpleLiverIllustration />
            </div>
          </div>
        </div>

        {/* Oversized Architectural Background Wordmark spanning edge-to-edge along lower Hero */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative -mx-5 -mt-4 select-none overflow-hidden sm:-mx-8 lg:-mt-10"
        >
          <p className="flex w-full justify-between px-2 font-display text-[clamp(3.1rem,13.6vw,11.8rem)] font-light leading-[0.84] tracking-[0.04em] text-garden/[0.11]">
            {WORDMARK_LETTERS.map((char, idx) => (
              <span
                key={`${char}-${idx}`}
                data-wordmark-letter
                className="inline-block will-change-[transform,opacity]"
              >
                {char}
              </span>
            ))}
          </p>
        </div>

        {/* Bottom 4-Column Numbered Captions (01 to 04, each inside overflow-hidden mask) */}
        <div className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-7 lg:grid-cols-4">
          {CAPTIONS.map((cap) => (
            <div key={cap.num} className="overflow-hidden">
              <div
                data-hero-caption
                className="canvas-panel flex items-center gap-4 px-3 py-2 will-change-transform"
              >
                <span className="text-pop font-display text-4xl font-light leading-none text-garden-dark sm:text-5xl">
                  {cap.num}
                </span>
                <span
                  className="h-10 w-px shrink-0"
                  style={{ backgroundColor: "rgba(31, 81, 41, 0.38)" }}
                  aria-hidden
                />
                <div className="min-w-0 text-xs leading-snug sm:text-[13px]">
                  <p className="text-pop font-bold text-garden-dark">{cap.line1}</p>
                  <p className="text-pop font-medium text-ink/85">{cap.line2}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Framed academic screening non-diagnostic disclaimer */}
        <div className="mt-8">
          <Disclaimer />
        </div>
      </div>
    </section>
  );
}
