import type { Metadata } from "next";
import CardExitShrink from "@/components/CardExitShrink";
import { HistorySection } from "@/components/Sections";

export const metadata: Metadata = {
  title: "Case History",
  description:
    "Review saved liver scan triage predictions, edit clinical notes and inspect aggregated urgency statistics.",
};

export default function ScansPage() {
  return (
    <CardExitShrink>
      <HistorySection standalone />
    </CardExitShrink>
  );
}
