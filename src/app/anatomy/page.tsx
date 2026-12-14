import type { Metadata } from "next";
import CardExitShrink from "@/components/CardExitShrink";
import { AnatomySection } from "@/components/Sections";

export const metadata: Metadata = {
  title: "Anatomy Walkthrough",
  description:
    "Interactive visceral liver anatomy diagram covering Couinaud segments, lobes, hepatic portal vein, hepatic artery and biliary ducts.",
};

export default function AnatomyPage() {
  return (
    <CardExitShrink>
      <AnatomySection standalone />
    </CardExitShrink>
  );
}
