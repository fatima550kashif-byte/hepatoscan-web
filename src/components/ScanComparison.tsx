"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { AlertTriangle, CheckCircle2, Eye, Flame, Grid2X2, Minus, Plus } from "lucide-react";
import FadeIcon from "@/components/ui/FadeIcon";
import { PulseButton } from "@/components/ui/PulseButton";

type ViewMode = "original" | "gradcam";
type InfectedKey = "cholangiocarcinoma" | "angiosarcoma" | "hcc";

interface InfectedCase {
  id: InfectedKey;
  label: string;
  short: string;
  confidence: string;
  scanSrc: string;
  gradCamSrc: string;
  morphology: string;
  margins: string;
  gradCamNote: string;
}

// Tip 8: Three focused malignant examples to compare against Healthy parenchyma.
const INFECTED_CASES: InfectedCase[] = [
  {
    id: "cholangiocarcinoma",
    label: "Cholangiocarcinoma",
    short: "Cholangiocarcinoma",
    confidence: "100% (Test Set)",
    scanSrc: "/images/scan_cholangiocarcinoma.png",
    gradCamSrc: "/images/gradcam_cholangiocarcinoma.png",
    morphology: "Focal intrahepatic mass with central fibrous stroma and biliary ductal disruption.",
    margins: "Irregular infiltrating margins with peripheral rim enhancement and subtle capsular retraction.",
    gradCamNote: "DenseNet121 concentrates peak crimson-amber Grad-CAM intensity directly over the focal lesion.",
  },
  {
    id: "angiosarcoma",
    label: "Angiosarcoma",
    short: "Angiosarcoma",
    confidence: "100% (Test Set)",
    scanSrc: "/images/scan_angiosarcoma.png",
    gradCamSrc: "/images/gradcam_angiosarcoma.png",
    morphology: "Heterogeneous vascular tumour with multifocal attenuation and internal haemorrhagic zones.",
    margins: "Poorly circumscribed, irregular borders distorting the right hepatic lobe contour.",
    gradCamNote: "Broad high-intensity Grad-CAM activation sweeps across the abnormal vascular parenchyma.",
  },
  {
    id: "hcc",
    label: "Hepatocellular Carcinoma",
    short: "HCC",
    confidence: "100% (Test Set)",
    scanSrc: "/images/scan_hcc.png",
    gradCamSrc: "/images/gradcam_hcc.png",
    morphology: "Primary hepatocyte malignancy arising within altered parenchymal texture and vascular remodelling.",
    margins: "Distinct focal heterogeneity with arterial hyperenhancement and delayed washout features.",
    gradCamNote: "Grad-CAM highlights the focal capsular and parenchymal boundary driving the malignant prediction.",
  },
];

const HEALTHY_CASE = {
  label: "Normal (Healthy) Liver",
  confidence: "100% (Test Set)",
  scanSrc: "/images/scan_healthy.png",
  gradCamSrc: "/images/gradcam_healthy.png",
  morphology: "Clean, homogeneous hepatic parenchyma with uniform attenuation and intact lobar proportions.",
  margins: "Smooth, continuous capsular contour with patent hepatic and portal vasculature.",
  gradCamNote: "Diffuse, low-intensity baseline Grad-CAM distribution without a focal malignant hotspot.",
};

export default function ScanComparison() {
  const [viewMode, setViewMode] = useState<ViewMode>("original");
  const [infectedId, setInfectedId] = useState<InfectedKey>("cholangiocarcinoma");
  const [showFullFigures, setShowFullFigures] = useState(false);

  const infected = INFECTED_CASES.find((c) => c.id === infectedId) ?? INFECTED_CASES[0];
  const isGradCam = viewMode === "gradcam";

  return (
    <div className="card p-5 sm:p-8">
      {/* Top control bar: Tip 2 in-box mode toggle + infected class selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Comparison image view">
          <PulseButton
            variant={!isGradCam ? "garden" : "surface"}
            onClick={() => setViewMode("original")}
            aria-pressed={!isGradCam}
          >
            <Eye className="h-4 w-4" aria-hidden />
            Original MRI Scan
          </PulseButton>
          <PulseButton
            variant={isGradCam ? "plumeria" : "surface"}
            onClick={() => setViewMode("gradcam")}
            aria-pressed={isGradCam}
          >
            {/* Tip 3: Smooth fade and blur icon transition between states. */}
            <FadeIcon
              active={isGradCam}
              className="h-4 w-4"
              on={<Flame className="h-4 w-4" />}
              off={<Flame className="h-4 w-4 opacity-60" />}
            />
            Grad-CAM Heatmap
          </PulseButton>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Select infected tumor class">
          <span className="mr-1 text-xs font-semibold uppercase tracking-[0.16em] text-ink/55">
            Compare against:
          </span>
          {INFECTED_CASES.map((item) => {
            const selected = item.id === infectedId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setInfectedId(item.id)}
                className={`min-h-[44px] rounded-full px-4 text-sm font-semibold transition-colors duration-fast ${
                  selected
                    ? "bg-crimson text-white shadow-sm"
                    : "border border-line bg-surface text-garden hover:border-plumeria hover:bg-plumeria-soft"
                }`}
              >
                {item.short}
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-side Normal vs. Infected comparison */}
      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        {/* Normal (Healthy) Liver Card */}
        <article className="flex flex-col overflow-hidden rounded-3xl border border-healthy/25 bg-surface/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-healthy">
                Baseline Reference
              </p>
              <h3 className="mt-1 text-3xl font-semibold text-garden">{HEALTHY_CASE.label}</h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-healthy-soft px-3.5 py-1.5 text-xs font-semibold text-healthy ring-1 ring-healthy/25">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
              Healthy / Normal Review
            </span>
          </div>

          <div className="relative mt-4 aspect-square overflow-hidden rounded-2xl border border-line bg-[#0f1712]">
            <img
              src={HEALTHY_CASE.scanSrc}
              alt="Normal healthy liver cross-sectional scan from trained dataset"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-base ${
                isGradCam ? "opacity-0" : "opacity-100"
              }`}
            />
            <img
              src={HEALTHY_CASE.gradCamSrc}
              alt="DenseNet121 Grad-CAM heatmap on a healthy liver scan"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-base ${
                isGradCam ? "opacity-100" : "opacity-0"
              }`}
            />
            <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-garden backdrop-blur-sm">
              {isGradCam ? "DenseNet121 Grad-CAM" : "Original 256x256 Slice"}
            </span>
          </div>

          <dl className="mt-5 grid gap-3 text-sm">
            <div className="rounded-2xl border border-line bg-white p-3.5">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-healthy">
                Parenchyma &amp; Contour
              </dt>
              <dd className="mt-1 leading-relaxed text-ink/80">{HEALTHY_CASE.morphology}</dd>
            </div>
            <div className="rounded-2xl border border-line bg-white p-3.5">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-healthy">
                {isGradCam ? "Grad-CAM Activation" : "Vascular & Margin Profile"}
              </dt>
              <dd className="mt-1 leading-relaxed text-ink/80">
                {isGradCam ? HEALTHY_CASE.gradCamNote : HEALTHY_CASE.margins}
              </dd>
            </div>
          </dl>
        </article>

        {/* Infected / Tumor-Affected Liver Card */}
        <article className="flex flex-col overflow-hidden rounded-3xl border border-crimson/25 bg-crimson-soft/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-crimson">
                Tumor-Affected Pathology
              </p>
              <h3 className="mt-1 text-3xl font-semibold text-garden">{infected.label}</h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
              High Urgency Alert
            </span>
          </div>

          <div className="relative mt-4 aspect-square overflow-hidden rounded-2xl border border-crimson/20 bg-[#170f13]">
            <img
              src={infected.scanSrc}
              alt={`${infected.label} tumor-affected liver cross-sectional scan`}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-base ${
                isGradCam ? "opacity-0" : "opacity-100"
              }`}
            />
            <img
              src={infected.gradCamSrc}
              alt={`DenseNet121 Grad-CAM attention heatmap for ${infected.label}`}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-base ${
                isGradCam ? "opacity-100" : "opacity-0"
              }`}
            />
            <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-crimson backdrop-blur-sm">
              {isGradCam ? "High-Intensity Grad-CAM Focus" : "Original 256x256 Slice"}
            </span>
          </div>

          <dl className="mt-5 grid gap-3 text-sm">
            <div className="rounded-2xl border border-crimson/15 bg-white p-3.5">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-crimson">
                Focal Lesion Morphology
              </dt>
              <dd className="mt-1 leading-relaxed text-ink/80">{infected.morphology}</dd>
            </div>
            <div className="rounded-2xl border border-crimson/15 bg-white p-3.5">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-crimson">
                {isGradCam ? "DenseNet121 Attention Map" : "Irregular Margins & Hallmarks"}
              </dt>
              <dd className="mt-1 leading-relaxed text-ink/80">
                {isGradCam ? infected.gradCamNote : infected.margins}
              </dd>
            </div>
          </dl>
        </article>
      </div>

      {/* Tip 2: Expand full trained-model figures inside the same box */}
      <div className="mt-6 border-t border-line pt-5">
        <button
          type="button"
          onClick={() => setShowFullFigures((s) => !s)}
          aria-expanded={showFullFigures}
          className="flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-line bg-surface px-5 text-sm font-semibold text-garden transition-colors duration-fast hover:border-plumeria hover:bg-plumeria-soft"
        >
          <span className="inline-flex items-center gap-2.5">
            <Grid2X2 className="h-4 w-4 text-garden" aria-hidden />
            {showFullFigures
              ? "Hide full trained-model reference sheets"
              : "Inspect full 5-class sample grid and Grad-CAM model figures"}
          </span>
          <FadeIcon
            active={showFullFigures}
            className="h-5 w-5"
            on={<Minus className="h-5 w-5" />}
            off={<Plus className="h-5 w-5" />}
          />
        </button>

        <div
          className={`grid transition-[grid-template-rows,opacity] duration-reveal ease-out ${
            showFullFigures ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="mt-5 grid gap-6 lg:grid-cols-2">
              <figure className="rounded-2xl border border-line bg-white p-4">
                <figcaption className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-garden">
                  Trained DenseNet121 Grad-CAM Sanity Check (All 5 Classes)
                </figcaption>
                <img
                  src="/images/06_gradcam_samples.png"
                  alt="Complete 5-class Grad-CAM sanity check output from the trained DenseNet121 model"
                  className="w-full rounded-xl border border-line"
                />
              </figure>
              <figure className="rounded-2xl border border-line bg-white p-4">
                <figcaption className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-garden">
                  Cross-Sectional Liver Scan Sample Grid per Class
                </figcaption>
                <img
                  src="/images/03_sample_grid_per_class.png"
                  alt="Sample cross-sectional liver scans per class from the HepatoScan dataset"
                  className="max-h-[420px] w-full rounded-xl border border-line object-contain bg-white"
                />
              </figure>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
