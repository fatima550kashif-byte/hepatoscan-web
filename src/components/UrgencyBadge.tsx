import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { Urgency } from "@/lib/types";

export default function UrgencyBadge({ urgency, size = "md" }: { urgency: Urgency; size?: "md" | "lg" }) {
  const high = urgency === "high";
  const pad = size === "lg" ? "px-4 py-2 text-sm" : "px-3 py-1.5 text-xs";
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold ${pad} ${
        high
          ? "bg-crimson text-white shadow-sm"
          : "bg-healthy-soft text-healthy ring-1 ring-healthy/25"
      }`}
    >
      {high ? (
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
      ) : (
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
      )}
      {high ? "High Urgency" : "Normal Review"}
    </span>
  );
}
