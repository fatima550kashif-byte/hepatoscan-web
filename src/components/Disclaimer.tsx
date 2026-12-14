import { ShieldAlert } from "lucide-react";

interface DisclaimerProps {
  compact?: boolean;
  className?: string;
}

/** Framed academic, non-diagnostic screening disclaimer. */
export default function Disclaimer({ compact = false, className = "" }: DisclaimerProps) {
  return (
    <aside
      role="note"
      aria-label="Medical disclaimer"
      className={`flex gap-3 rounded-2xl border border-garden/20 bg-white/90 ${
        compact ? "p-3.5 text-[13px]" : "p-4 text-sm"
      } text-ink/80 shadow-sm ${className}`}
    >
      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-garden" aria-hidden />
      <p className="leading-relaxed">
        <span className="font-semibold text-garden">Academic screening tool, not a diagnostic device.</span>{" "}
        HepatoScan outputs are research predictions intended to support triage education. They must not be
        used to diagnose, treat or exclude disease. Every result requires review by a qualified radiologist or
        hepatologist.
      </p>
    </aside>
  );
}
