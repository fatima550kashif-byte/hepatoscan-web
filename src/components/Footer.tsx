import Link from "next/link";
import Logo from "@/components/ui/Logo";
import Disclaimer from "@/components/Disclaimer";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between xl:pl-20">
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <Logo className="h-11 w-11" />
            <span className="font-display text-3xl font-semibold text-garden">HepatoScan</span>
          </div>
          <p className="max-w-lg text-sm leading-relaxed text-ink/75">
            AI-Assisted Hepatic MRI Screening &amp; Visual Explainability Platform
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold">
          <Link className="text-garden transition-colors duration-fast hover:text-plumeria-dark" href="/anatomy">
            Anatomy
          </Link>
          <Link className="text-garden transition-colors duration-fast hover:text-plumeria-dark" href="/conditions">
            Conditions
          </Link>
          <Link className="text-garden transition-colors duration-fast hover:text-plumeria-dark" href="/triage">
            Triage
          </Link>
          <Link className="text-garden transition-colors duration-fast hover:text-plumeria-dark" href="/scans">
            History
          </Link>
        </nav>
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8 xl:pl-20">
        <Disclaimer compact />
        <p className="mt-6 text-center text-xs text-ink/55">
          &copy; 2026 HepatoScan. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
