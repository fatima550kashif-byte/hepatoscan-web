import type { Metadata } from "next";
import CardExitShrink from "@/components/CardExitShrink";
import { TriageSection } from "@/components/Sections";

export const metadata: Metadata = {
  title: "Scan Triage",
  description:
    "Upload a 2D cross-sectional liver MRI slice for DenseNet121 classification, confidence thresholding and Grad-CAM heatmap review.",
};

export default function TriagePage() {
  return (
    <CardExitShrink>
      <TriageSection standalone />
    </CardExitShrink>
  );
}
