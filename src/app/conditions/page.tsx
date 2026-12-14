import type { Metadata } from "next";
import CardExitShrink from "@/components/CardExitShrink";
import { ComparisonSection, ConditionsSection } from "@/components/Sections";

export const metadata: Metadata = {
  title: "Liver Conditions",
  description:
    "Clinical screening reference for Angiosarcoma, Cholangiocarcinoma, Healthy liver, Hemangioma and Hepatocellular Carcinoma, plus Normal vs. Infected scan comparison.",
};

export default function ConditionsPage() {
  return (
    <>
      <CardExitShrink>
        <ConditionsSection standalone />
      </CardExitShrink>
      <CardExitShrink>
        <ComparisonSection />
      </CardExitShrink>
    </>
  );
}
