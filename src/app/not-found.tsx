import { ArrowLeft } from "lucide-react";
import { PulseLink } from "@/components/ui/PulseButton";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-5 pb-24 pt-36 text-center sm:px-8">
      <span className="eyebrow">404 / Route not found</span>
      <h1 className="mt-5 text-5xl font-semibold text-garden sm:text-6xl">Page not found</h1>
      <p className="mt-4 max-w-md leading-relaxed text-ink/75">
        The requested HepatoScan view does not exist. Return to the main workspace to explore liver anatomy or run a scan triage.
      </p>
      <div className="mt-8">
        <PulseLink href="/" variant="plumeria" size="lg">
          <ArrowLeft className="h-5 w-5" /> Return Home
        </PulseLink>
      </div>
    </div>
  );
}
