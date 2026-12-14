import SectionHeading from "@/components/SectionHeading";
import LiverDiagram from "@/components/LiverDiagram";
import ConditionsGrid from "@/components/ConditionsGrid";
import ComparisonShowcase from "@/components/ComparisonShowcase";
import TriageWorkspace from "@/components/TriageWorkspace";
import CaseHistory from "@/components/CaseHistory";
import Reveal from "@/components/ui/Reveal";

interface Props {
  standalone?: boolean;
}

const container = "mx-auto max-w-7xl px-5 sm:px-8 xl:pl-20";

export function AnatomySection({ standalone = false }: Props) {
  return (
    <section
      id="anatomy"
      className={`scroll-mt-24 ${standalone ? "pb-20 pt-32" : "py-20"}`}
      aria-label="Interactive liver anatomy walkthrough"
    >
      <div className={container}>
        <SectionHeading
          as={standalone ? "h1" : "h2"}
          eyebrow="Anatomy Walkthrough"
          title={
            <>
              Know the terrain before reading the <em className="font-medium text-raspberry">heatmap</em>
            </>
          }
          lead="Explore the realistic, colour-coded hepatic anatomy. Hover, tap or tab to any lobe, vessel or biliary duct to inspect its Couinaud segments, physiological role and MRI screening relevance."
        />
        <Reveal>
          <LiverDiagram />
        </Reveal>
      </div>
    </section>
  );
}

export function ConditionsSection({ standalone = false }: Props) {
  return (
    <section
      id="conditions"
      className={`scroll-mt-24 ${standalone ? "pb-20 pt-32" : "py-20"}`}
      aria-label="Five-class liver conditions"
    >
      <div className={container}>
        <SectionHeading
          as={standalone ? "h1" : "h2"}
          eyebrow="5-Class Model Output"
          title={
            <>
              Five hepatic states, <em className="font-medium text-raspberry">one</em> careful read
            </>
          }
          lead="The classifier distinguishes three malignancies, one benign vascular lesion and healthy parenchyma. Open any card in place to review prevalence, MRI hallmarks and triage significance."
        />
        <ConditionsGrid />
      </div>
    </section>
  );
}

export function ComparisonSection({ standalone = false }: Props) {
  return (
    <section
      id="comparison"
      className={`scroll-mt-24 ${standalone ? "pb-20 pt-32" : "py-20"}`}
      aria-label="Normal versus infected liver scan comparison"
    >
      <div className={container}>
        <SectionHeading
          as={standalone ? "h1" : "h2"}
          eyebrow="Trained DenseNet121 Evidence"
          title={
            <>
              Normal vs. <em className="font-medium text-crimson">Infected</em> Liver Scans
            </>
          }
          lead="Contrast real cross-sectional scans and Grad-CAM heatmaps from the trained HepatoScan DenseNet121 model. Switch between Original MRI, Grad-CAM Heatmap and 3D Liver Viewer views inside the same panel."
        />
        <Reveal>
          <ComparisonShowcase />
        </Reveal>
      </div>
    </section>
  );
}

export function TriageSection({ standalone = false }: Props) {
  return (
    <section
      id="triage"
      className={`scroll-mt-24 ${standalone ? "pb-20 pt-32" : "py-20"}`}
      aria-label="Scan upload and triage workspace"
    >
      <div className={container}>
        <SectionHeading
          as={standalone ? "h1" : "h2"}
          eyebrow="Scan Triage Workspace"
          title={
            <>
              Upload a 2D liver slice for <em className="font-medium text-raspberry">explainable</em> screening
            </>
          }
          lead="Signed-in reviewers can upload a cross-sectional MRI slice, inspect the DenseNet121 class probabilities and Grad-CAM focus map, and record clinical notes."
        />
        <Reveal>
          <TriageWorkspace />
        </Reveal>
      </div>
    </section>
  );
}

export function HistorySection({ standalone = false }: Props) {
  return (
    <section
      id="history"
      className={`scroll-mt-24 ${standalone ? "pb-20 pt-32" : "py-20"}`}
      aria-label="Case history and analytics dashboard"
    >
      <div className={container}>
        <SectionHeading
          as={standalone ? "h1" : "h2"}
          eyebrow="Case History & Analytics"
          title={
            <>
              Saved triage records, <em className="font-medium text-raspberry">private</em> to your account
            </>
          }
          lead="Track total scans, urgency breakdown and 14-day review activity. Expand any case row in place to inspect the Grad-CAM overlay, edit notes or delete a record."
        />
        <Reveal>
          <CaseHistory />
        </Reveal>
      </div>
    </section>
  );
}
