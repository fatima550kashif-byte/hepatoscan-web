"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { CONDITIONS } from "@/lib/conditions";
import FadeIcon from "@/components/ui/FadeIcon";
import Reveal from "@/components/ui/Reveal";
import UrgencyBadge from "@/components/UrgencyBadge";

export default function ConditionsGrid() {
  // Tip 8: Don't show too many choices at once. Only one card expands at a time.
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
      {CONDITIONS.map((c, i) => {
        const expanded = open === c.name;
        // Tip 6: While a card is open, the others recede so one thing holds focus.
        const dimmed = open !== null && !expanded;
        const panelId = `condition-${i}`;
        const isHigh = c.urgency === "high";
        return (
          <Reveal key={c.name} delay={i * 50}>
            <article
              className={`card group relative overflow-hidden p-6 transition-[opacity,transform,box-shadow] duration-base ${
                dimmed ? "opacity-60" : "opacity-100"
              } ${
                expanded
                  ? "shadow-lift ring-2 ring-plumeria"
                  : "hover:-translate-y-0.5 hover:border-plumeria/70"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border font-display text-xl font-semibold ${
                    isHigh
                      ? "border-crimson/25 bg-crimson-soft text-crimson"
                      : "border-healthy/25 bg-healthy-soft text-healthy"
                  }`}
                >
                  {c.short}
                </span>
                <UrgencyBadge urgency={c.urgency} />
              </div>
              <h3 className="mt-5 text-3xl font-semibold leading-tight text-garden">{c.name}</h3>
              <p className="mt-1 text-sm font-semibold uppercase tracking-[0.12em] text-plumeria-dark">
                {c.category}
              </p>
              <p className="mt-3 leading-relaxed text-ink/80">{c.summary}</p>

              {/* Tip 2: Open details in the same box, not a new page. */}
              <button
                type="button"
                onClick={() => setOpen(expanded ? null : c.name)}
                aria-expanded={expanded}
                aria-controls={panelId}
                className="mt-5 flex min-h-[48px] w-full items-center justify-between rounded-full border border-line bg-surface px-5 text-[15px] font-semibold text-garden transition-colors duration-fast hover:border-plumeria hover:bg-plumeria-soft active:scale-[0.99]"
              >
                {expanded ? "Hide clinical details" : "View clinical details"}
                <FadeIcon
                  active={expanded}
                  on={<Minus className="h-5 w-5" />}
                  off={<Plus className="h-5 w-5" />}
                />
              </button>

              <div
                id={panelId}
                className={`grid transition-[grid-template-rows,opacity] duration-reveal ease-out ${
                  expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="min-h-0 overflow-hidden">
                  <dl className="space-y-4 pt-5 text-[15px]">
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-garden">
                        Prevalence
                      </dt>
                      <dd className="mt-1 leading-relaxed text-ink/85">{c.prevalence}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-garden">
                        Typical MRI hallmarks
                      </dt>
                      <dd>
                        <ul className="mt-2 space-y-2">
                          {c.hallmarks.map((h) => (
                            <li key={h} className="flex gap-2.5 leading-snug text-ink/85">
                              <svg viewBox="0 0 12 12" className="mt-1.5 h-3 w-3 shrink-0" aria-hidden>
                                <circle cx="6" cy="6" r="4.5" fill="none" stroke="#1F5129" strokeWidth="1.5" />
                                <circle cx="6" cy="6" r="1.8" fill="#FB90A2" />
                              </svg>
                              {h}
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                    <div className="rounded-2xl border border-line bg-surface p-4">
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-garden">
                        Screening significance
                      </dt>
                      <dd className="mt-1 leading-relaxed text-ink/85">{c.significance}</dd>
                    </div>
                    <p className="text-xs text-ink/60">Held-out test images for this class: {c.testSupport}</p>
                  </dl>
                </div>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
