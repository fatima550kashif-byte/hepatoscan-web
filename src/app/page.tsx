import CardExitShrink from "@/components/CardExitShrink";
import EditorialShowcase from "@/components/EditorialShowcase";
import HeroSection from "@/components/HeroSection";
import {
  AnatomySection,
  ComparisonSection,
  ConditionsSection,
  HistorySection,
  TriageSection,
} from "@/components/Sections";

/**
 * Exact vertical Home page flow:
 * 1. Intro (LogoRevealIntro mounted in RootLayout)
 * 2. Scrollable Liver View (Hero with TextMorph, aligned paragraph & horizontally exploding liver)
 * 3. Liver Anatomy Walkthrough
 * 4. Normal vs. All Comparisons
 * 5. 5 Hepatic States
 * 6. Evidences of DenseNet
 * 7. Workspace (Scan Triage & MRI upload)
 * 8. History (Per-user Case History dashboard, followed by Footer)
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CardExitShrink>
        <AnatomySection />
      </CardExitShrink>
      <CardExitShrink>
        <ComparisonSection />
      </CardExitShrink>
      <CardExitShrink>
        <ConditionsSection />
      </CardExitShrink>
      <CardExitShrink>
        <EditorialShowcase />
      </CardExitShrink>
      <CardExitShrink>
        <TriageSection />
      </CardExitShrink>
      <CardExitShrink>
        <HistorySection />
      </CardExitShrink>
    </>
  );
}
