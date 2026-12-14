"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useRef, useState, type DragEvent } from "react";
import { ImageUp, RefreshCw, ScanLine, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import AuthGate from "@/components/AuthGate";
import ScanResult from "@/components/ScanResult";
import Disclaimer from "@/components/Disclaimer";
import { PulseButton } from "@/components/ui/PulseButton";
import { fileSize } from "@/lib/format";
import type { ScanRecord } from "@/lib/types";

const ACCEPTED = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 8 * 1024 * 1024;

const STAGES = [
  { at: 0, label: "Uploading scan" },
  { at: 55, label: "Running DenseNet121 inference" },
  { at: 78, label: "Computing Grad-CAM activation map" },
  { at: 92, label: "Saving case record" },
];

/** Downscales the image client-side into a compact preview stored with the case. */
async function makePreview(file: File, max = 512): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function upload(form: FormData, onProgress: (p: number) => void): Promise<{ status: number; body: unknown }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/scans");
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 55));
    };
    xhr.onload = () => resolve({ status: xhr.status, body: xhr.response });
    xhr.onerror = () => reject(new Error("Network error while uploading the scan."));
    xhr.send(form);
  });
}

export default function TriageWorkspace() {
  const { user, loading } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caseLabel, setCaseLabel] = useState("");
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanRecord | null>(null);

  const choose = useCallback(
    (f: File | undefined) => {
      setError(null);
      if (!f) return;
      if (!ACCEPTED.includes(f.type)) {
        setError("Unsupported file type. Please choose a PNG, JPEG or WebP scan image.");
        return;
      }
      if (f.size > MAX_BYTES) {
        setError(`File is ${fileSize(f.size)}. The maximum allowed size is 8 MB.`);
        return;
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setFile(f);
      setPreviewUrl(URL.createObjectURL(f));
    },
    [previewUrl]
  );

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setCaseLabel("");
    setResult(null);
    setProgress(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const analyse = async () => {
    if (!file) return;
    setError(null);
    setProgress(2);
    let ticker: number | undefined;
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("caseLabel", caseLabel);
      form.append("preview", await makePreview(file).catch(() => ""));

      const req = upload(form, (p) => setProgress((cur) => Math.max(cur ?? 0, p)));
      ticker = window.setInterval(() => {
        setProgress((cur) => (cur !== null && cur >= 55 && cur < 95 ? cur + 1 : cur));
      }, 60);
      const { status, body } = await req;
      window.clearInterval(ticker);

      const data = (body ?? {}) as { scan?: ScanRecord; error?: string };
      if (status !== 201 || !data.scan) throw new Error(data.error ?? `Analysis failed (${status}).`);
      setProgress(100);
      window.setTimeout(() => {
        setResult(data.scan!);
        setProgress(null);
      }, 220);
    } catch (err) {
      window.clearInterval(ticker);
      setProgress(null);
      setError(err instanceof Error ? err.message : "Analysis failed.");
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    choose(e.dataTransfer.files?.[0]);
  };

  if (loading) return <div className="skeleton h-[26rem] rounded-3xl" />;
  if (!user) {
    return (
      <AuthGate
        title="Sign in to analyse scans"
        message="The triage workspace stores each prediction in your private case history. Create a free account or sign in to upload a 2D liver MRI slice."
        next="/triage"
      />
    );
  }

  const step = result ? 3 : file ? 2 : 1;
  const stage = [...STAGES].reverse().find((s) => (progress ?? 0) >= s.at)?.label;

  return (
    <div className="card p-4 sm:p-8">
      {/* Tip 8: Progressive three-step flow keeps only the current choices visible. */}
      <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Triage steps">
        {["Upload scan", "Run analysis", "Review triage"].map((label, i) => {
          const n = i + 1;
          const current = n === step;
          const done = n < step;
          return (
            <li key={label} aria-current={current ? "step" : undefined} className="flex flex-col gap-2">
              <span
                className={`h-1.5 rounded-full transition-colors duration-base ${
                  done || current ? "bg-garden" : "bg-line"
                }`}
              />
              <span className={`text-xs font-semibold sm:text-sm ${current ? "text-garden" : "text-ink/50"}`}>
                {n}. {label}
              </span>
            </li>
          );
        })}
      </ol>

      {result ? (
        <div className="animate-page-in">
          <ScanResult scan={result} onUpdated={setResult} />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <Disclaimer compact className="max-w-2xl" />
            <PulseButton variant="plumeria" size="lg" onClick={reset}>
              <RefreshCw className="h-5 w-5" /> Analyse another scan
            </PulseButton>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {/* Tip 6: The drop zone is the single focal element in step one. */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`relative flex min-h-[320px] flex-col items-center justify-center overflow-hidden rounded-[1.6rem] border-2 border-dashed p-6 text-center transition-colors duration-fast ${
              dragging ? "border-garden bg-garden-soft/60" : "border-garden/30 bg-surface"
            }`}
          >
            {previewUrl ? (
              <>
                <img
                  src={previewUrl}
                  alt="Selected scan preview"
                  className="max-h-[300px] rounded-xl object-contain shadow-card"
                />
                {progress !== null && (
                  <span
                    className="pointer-events-none absolute inset-x-6 bottom-6 top-6 overflow-hidden rounded-xl"
                    aria-hidden
                  >
                    <span className="absolute inset-x-0 h-1/3 animate-scan-sweep bg-gradient-to-b from-transparent via-plumeria/35 to-transparent" />
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-plumeria-soft text-garden shadow-card">
                  <ImageUp className="h-7 w-7" aria-hidden />
                </span>
                <p className="mt-5 font-display text-2xl font-semibold text-garden">
                  Drop a 2D liver MRI slice
                </p>
                <p className="mt-2 text-sm text-ink/70">PNG, JPEG or WebP, up to 8 MB</p>
              </>
            )}
            <input
              ref={inputRef}
              id="scan-file"
              type="file"
              accept={ACCEPTED.join(",")}
              className="sr-only"
              onChange={(e) => choose(e.target.files?.[0])}
            />
            {progress === null && (
              <label
                htmlFor="scan-file"
                className="mt-5 inline-flex min-h-[48px] cursor-pointer items-center rounded-full border border-garden/20 bg-white px-6 font-semibold text-garden transition-colors duration-fast hover:border-plumeria hover:bg-plumeria-soft"
              >
                {file ? "Choose a different file" : "Browse files"}
              </label>
            )}
          </div>

          <div className="flex flex-col">
            {file ? (
              <div className="rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{file.name}</p>
                    <p className="text-sm text-ink/60">
                      {file.type.replace("image/", "").toUpperCase()} / {fileSize(file.size)}
                    </p>
                  </div>
                  {progress === null && (
                    <button
                      type="button"
                      onClick={reset}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-white text-garden hover:bg-plumeria-soft"
                      aria-label="Remove selected file"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p className="rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed text-ink/75">
                Upload an axial or coronal 2D liver slice. The image is analysed by the DenseNet121 classifier
                and stored privately in your case history with its Grad-CAM map.
              </p>
            )}

            <label htmlFor="case-label" className="mt-5 text-sm font-semibold text-ink/80">
              Case label <span className="font-normal text-ink/50">(optional)</span>
            </label>
            <input
              id="case-label"
              className="field mt-2"
              value={caseLabel}
              onChange={(e) => setCaseLabel(e.target.value)}
              placeholder="For example: Follow-up, patient 014"
              maxLength={80}
              disabled={progress !== null}
            />

            {progress !== null ? (
              <div className="mt-6" role="status" aria-live="polite">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-garden">{stage}</span>
                  <span className="tabular-nums text-ink/70">{progress}%</span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-pristine">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-garden to-plumeria-dark transition-[width] duration-base"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : (
              <PulseButton variant="plumeria" size="lg" className="mt-6 w-full" onClick={analyse} disabled={!file}>
                <ScanLine className="h-5 w-5" /> Analyze Scan
              </PulseButton>
            )}

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-2xl border border-crimson/30 bg-crimson-soft p-3 text-sm font-medium text-crimson"
              >
                {error}
              </p>
            )}
            <Disclaimer compact className="mt-6" />
          </div>
        </div>
      )}
    </div>
  );
}
