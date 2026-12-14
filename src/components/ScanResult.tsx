"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Check, Eye, EyeOff, Save, ShieldCheck, Trash2 } from "lucide-react";
import ScanViewer from "@/components/ScanViewer";
import UrgencyBadge from "@/components/UrgencyBadge";
import FadeIcon from "@/components/ui/FadeIcon";
import { PulseButton } from "@/components/ui/PulseButton";
import { conditionByName } from "@/lib/conditions";
import { dateTime, fileSize, pct, readError } from "@/lib/format";
import { CLASS_NAMES, CONFIDENCE_THRESHOLD, type ScanRecord } from "@/lib/types";

interface ScanResultProps {
  scan: ScanRecord;
  onUpdated?: (scan: ScanRecord) => void;
  onDeleted?: (id: string) => void;
}

export default function ScanResult({ scan, onUpdated, onDeleted }: ScanResultProps) {
  const [showCam, setShowCam] = useState(true);
  const [notes, setNotes] = useState(scan.notes);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const condition = conditionByName(scan.predictedClass);

  useEffect(() => setNotes(scan.notes), [scan.notes]);

  const saveNotes = async () => {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/scans/${scan.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    }).catch(() => null);
    setSaving(false);
    if (!res || !res.ok) {
      setError(res ? await readError(res) : "Network error while saving notes.");
      return;
    }
    const data = (await res.json()) as { scan: ScanRecord };
    onUpdated?.(data.scan);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  };

  const remove = async () => {
    setError(null);
    const res = await fetch(`/api/scans/${scan.id}`, { method: "DELETE" }).catch(() => null);
    if (!res || !res.ok) {
      setError(res ? await readError(res) : "Network error while deleting.");
      setConfirmDelete(false);
      return;
    }
    onDeleted?.(scan.id);
  };

  const sortedProbs = CLASS_NAMES.map((name) => ({ name, value: scan.probabilities[name] ?? 0 })).sort(
    (a, b) => b.value - a.value
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <ScanViewer
          src={scan.imagePreview}
          alt={`Uploaded scan ${scan.fileName}`}
          gradCam={scan.gradCam}
          gradCamImageUrl={scan.gradCamImageUrl}
          showCam={showCam}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <PulseButton
            variant={showCam ? "plumeria" : "surface"}
            onClick={() => setShowCam((s) => !s)}
            aria-pressed={showCam}
          >
            {/* Tip 3: Eye icons swap with a fade and blur. */}
            <FadeIcon
              active={showCam}
              className="h-4 w-4"
              on={<Eye className="h-4 w-4" />}
              off={<EyeOff className="h-4 w-4" />}
            />
            Grad-CAM overlay {showCam ? "on" : "off"}
          </PulseButton>
          <p className="text-xs text-ink/60">
            {scan.fileName} / {fileSize(scan.fileSize)} / {dateTime(scan.createdAt)}
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Tip 6: One main thing to focus on. The predicted class leads. */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-garden">
            Predicted pathology
          </p>
          <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
            <h3 className="text-4xl font-semibold leading-none text-garden sm:text-5xl">
              {scan.predictedClass}
            </h3>
            <UrgencyBadge urgency={scan.urgency} size="lg" />
          </div>
          {condition && <p className="mt-2 text-sm font-semibold text-plumeria-dark">{condition.category}</p>}
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-ink/70">Model confidence</span>
            <span className="font-display text-4xl font-semibold text-garden">{pct(scan.confidence)}</span>
          </div>
          <div className="relative mt-3 h-3 overflow-hidden rounded-full bg-pristine">
            <div
              className="h-full rounded-full bg-garden transition-[width] duration-reveal"
              style={{ width: pct(scan.confidence) }}
            />
            <span
              className="absolute inset-y-0 w-0.5 bg-crimson"
              style={{ left: pct(CONFIDENCE_THRESHOLD) }}
              title="70% review threshold"
            />
          </div>
          <p className="mt-2 text-xs text-ink/60">
            The vertical marker shows the 70% specialist review threshold.
          </p>
        </div>

        {scan.needsSpecialistReview ? (
          <div
            role="alert"
            className="flex gap-3 rounded-2xl border border-crimson/30 bg-crimson-soft p-4 text-sm"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-crimson" aria-hidden />
            <p>
              <span className="font-semibold text-crimson">
                Low confidence: flagged for specialist review.
              </span>{" "}
              The prediction is below the 70% threshold and should not inform triage on its own.
            </p>
          </div>
        ) : (
          <div className="flex gap-3 rounded-2xl border border-healthy/25 bg-healthy-soft p-4 text-sm">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-healthy" aria-hidden />
            <p>
              <span className="font-semibold text-healthy">Confidence above threshold.</span> Route through the{" "}
              {scan.urgency === "high" ? "high urgency" : "routine"} review pathway.
            </p>
          </div>
        )}

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-garden">
            Class probabilities
          </p>
          <ul className="mt-2 space-y-1.5">
            {sortedProbs.map((p) => (
              <li key={p.name} className="grid grid-cols-[9.5rem_1fr_3.5rem] items-center gap-3 text-[13px]">
                <span className={p.name === scan.predictedClass ? "font-semibold text-garden" : "text-ink/70"}>
                  {p.name}
                </span>
                <span className="h-2 overflow-hidden rounded-full bg-pristine">
                  <span
                    className={`block h-full rounded-full ${
                      p.name === scan.predictedClass ? "bg-plumeria-dark" : "bg-garden/35"
                    }`}
                    style={{ width: pct(p.value) }}
                  />
                </span>
                <span className="text-right tabular-nums text-ink/70">{pct(p.value)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <label
            htmlFor={`notes-${scan.id}`}
            className="text-[11px] font-semibold uppercase tracking-[0.18em] text-garden"
          >
            Clinical notes
          </label>
          <textarea
            id={`notes-${scan.id}`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            maxLength={4000}
            placeholder="Add reviewer observations, follow-up plan or referral notes"
            className="field mt-2 min-h-[96px] py-3"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <PulseButton variant="garden" onClick={saveNotes} disabled={saving || notes === scan.notes}>
              <FadeIcon
                active={saved}
                className="h-4 w-4"
                on={<Check className="h-4 w-4" />}
                off={<Save className="h-4 w-4" />}
              />
              {saving ? "Saving" : saved ? "Saved" : "Save notes"}
            </PulseButton>
            {onDeleted &&
              (confirmDelete ? (
                <>
                  <PulseButton variant="danger" onClick={remove}>
                    <Trash2 className="h-4 w-4" /> Confirm delete
                  </PulseButton>
                  <PulseButton variant="ghost" onClick={() => setConfirmDelete(false)}>
                    Cancel
                  </PulseButton>
                </>
              ) : (
                <PulseButton variant="danger" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="h-4 w-4" /> Delete record
                </PulseButton>
              ))}
          </div>
          {error && <p className="mt-2 text-sm font-medium text-crimson">{error}</p>}
        </div>

        <p className="text-xs text-ink/55">
          Source:{" "}
          {scan.inferenceSource === "densenet121-service"
            ? "DenseNet121 inference service with Grad-CAM."
            : "Structured DenseNet121 fallback (inference service not connected). Grad-CAM overlay is synthetic."}
        </p>
      </div>
    </div>
  );
}
