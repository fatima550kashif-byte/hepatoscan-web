"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, Database, FileImage } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import AuthGate from "@/components/AuthGate";
import ScanResult from "@/components/ScanResult";
import UrgencyBadge from "@/components/UrgencyBadge";
import { PulseButton, PulseLink } from "@/components/ui/PulseButton";
import { dateTime, pct, readError } from "@/lib/format";
import { CLASS_NAMES, type ScanRecord, type ScanStats } from "@/lib/types";

type Filter = "all" | "high" | "normal" | "flagged";

// Tip 8: Four filters only, and the list reveals six cases at a time.
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All cases" },
  { id: "high", label: "High urgency" },
  { id: "normal", label: "Normal review" },
  { id: "flagged", label: "Specialist review" },
];
const PAGE = 6;

function StatCard({ label, value, hint, accent = "garden" }: { label: string; value: string; hint?: string; accent?: "garden" | "crimson" }) {
  return (
    <div className="rounded-3xl border border-line bg-white p-5 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/60">{label}</p>
      <p className={`mt-2 font-display text-4xl font-semibold ${accent === "crimson" ? "text-crimson" : "text-garden"}`}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-ink/55">{hint}</p>}
    </div>
  );
}

function Analytics({ stats }: { stats: ScanStats }) {
  const max = Math.max(1, ...stats.timeline.map((t) => t.count));
  const highShare = stats.total ? stats.highUrgency / stats.total : 0;
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Total scans" value={String(stats.total)} />
        <StatCard label="Mean confidence" value={stats.total ? pct(stats.averageConfidence, 0) : "--"} />
        <StatCard label="High urgency" value={String(stats.highUrgency)} hint="Malignant class predictions" accent="crimson" />
        <StatCard label="Specialist review" value={String(stats.specialistReview)} hint="Confidence below 70%" />
      </div>

      <div className="rounded-3xl border border-line bg-white p-5 shadow-sm">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/60">Triage breakdown</p>
        <div
          className="mt-3 flex h-4 overflow-hidden rounded-full bg-healthy-soft"
          role="img"
          aria-label={`${stats.highUrgency} high urgency, ${stats.normalReview} normal review`}
        >
          <div className="h-full bg-crimson transition-[width] duration-reveal" style={{ width: pct(highShare) }} />
          <div className="h-full flex-1 bg-healthy" />
        </div>
        <div className="mt-2 flex justify-between text-xs font-semibold">
          <span className="text-crimson">High urgency {stats.highUrgency}</span>
          <span className="text-healthy">Normal review {stats.normalReview}</span>
        </div>

        <ul className="mt-5 grid grid-cols-5 gap-2 text-center">
          {CLASS_NAMES.map((c) => (
            <li key={c} className="rounded-2xl border border-line bg-surface px-1 py-2">
              <p className="font-display text-2xl font-semibold text-garden">{stats.byClass[c] ?? 0}</p>
              <p className="text-[10px] leading-tight text-ink/65">
                {c === "Hepatocellular Carcinoma" ? "HCC" : c}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/60">Last 14 days</p>
        <div className="mt-3 flex h-24 items-end gap-1.5" role="img" aria-label="Scans per day over the last 14 days">
          {stats.timeline.map((t) => (
            <div key={t.date} className="group relative flex h-full flex-1 flex-col justify-end">
              <div
                className={`rounded-t-md transition-[height] duration-reveal ${
                  t.count ? "bg-garden" : "bg-pristine"
                }`}
                style={{ height: `${Math.max(6, (t.count / max) * 100)}%` }}
                title={`${t.date}: ${t.count} scan${t.count === 1 ? "" : "s"}`}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-ink/50">
          <span>{stats.timeline[0]?.date.slice(5)}</span>
          <span>Today</span>
        </div>
      </div>
    </div>
  );
}

export default function CaseHistory() {
  const { user, loading } = useAuth();
  const [scans, setScans] = useState<ScanRecord[] | null>(null);
  const [stats, setStats] = useState<ScanStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [limit, setLimit] = useState(PAGE);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [s, st] = await Promise.all([
        fetch("/api/scans", { cache: "no-store" }),
        fetch("/api/stats", { cache: "no-store" }),
      ]);
      if (!s.ok) throw new Error(await readError(s));
      if (!st.ok) throw new Error(await readError(st));
      setScans(((await s.json()) as { scans: ScanRecord[] }).scans);
      setStats(((await st.json()) as { stats: ScanStats }).stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load case history.");
      setScans([]);
    }
  }, []);

  const refreshStats = useCallback(async () => {
    const st = await fetch("/api/stats", { cache: "no-store" }).catch(() => null);
    if (st?.ok) setStats(((await st.json()) as { stats: ScanStats }).stats);
  }, []);

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  const filtered = useMemo(() => {
    const list = scans ?? [];
    if (filter === "high") return list.filter((s) => s.urgency === "high");
    if (filter === "normal") return list.filter((s) => s.urgency === "normal");
    if (filter === "flagged") return list.filter((s) => s.needsSpecialistReview);
    return list;
  }, [scans, filter]);

  if (loading) return <div className="skeleton h-[26rem] rounded-3xl" />;
  if (!user) {
    return (
      <AuthGate
        title="Your case history is private"
        message="Sign in to see saved scans, update clinical notes and review triage analytics tied to your account."
        next="/scans"
      />
    );
  }

  if (error) {
    return (
      <div className="card flex flex-col items-center gap-4 p-10 text-center">
        <Database className="h-10 w-10 text-crimson" aria-hidden />
        <p className="max-w-lg font-medium text-ink/80">{error}</p>
        <PulseButton variant="surface" onClick={load}>
          Try again
        </PulseButton>
      </div>
    );
  }

  if (!scans || !stats) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-48 rounded-3xl" />
        <div className="skeleton h-20 rounded-3xl" />
        <div className="skeleton h-20 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Analytics stats={stats} />

      <div className="card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter cases">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => {
                  setFilter(f.id);
                  setLimit(PAGE);
                  setOpenId(null);
                }}
                className={`min-h-[44px] rounded-full px-4 text-sm font-semibold transition-colors duration-fast ${
                  filter === f.id
                    ? "bg-garden text-white"
                    : "border border-line bg-surface text-garden hover:border-plumeria hover:bg-plumeria-soft"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="text-sm text-ink/60">
            {filtered.length} case{filtered.length === 1 ? "" : "s"}
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-14 text-center">
            <FileImage className="h-10 w-10 text-garden/55" aria-hidden />
            <p className="text-ink/70">
              {scans.length ? "No cases match this filter." : "No scans analysed yet."}
            </p>
            {!scans.length && (
              <PulseLink href="/triage" variant="plumeria">
                Analyze your first scan
              </PulseLink>
            )}
          </div>
        ) : (
          <ul className="mt-5 space-y-3">
            {filtered.slice(0, limit).map((s) => {
              const open = openId === s.id;
              return (
                <li
                  key={s.id}
                  className={`overflow-hidden rounded-3xl border bg-surface/65 transition-[opacity,box-shadow,border-color] duration-base ${
                    open ? "border-plumeria shadow-card" : "border-line"
                  } ${openId && !open ? "opacity-60 hover:opacity-100" : ""}`}
                >
                  {/* Tip 2: Case details open inside this same row. */}
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : s.id)}
                    aria-expanded={open}
                    className="flex min-h-[72px] w-full items-center gap-4 px-4 py-3 text-left transition-colors duration-fast hover:bg-plumeria-soft/60 sm:px-5"
                  >
                    {s.imagePreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.imagePreview} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-garden text-white">
                        <FileImage className="h-5 w-5" aria-hidden />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink">{s.caseLabel}</span>
                      <span className="block truncate text-sm text-ink/60">{dateTime(s.createdAt)}</span>
                    </span>
                    <span className="hidden text-right sm:block">
                      <span className="block font-display text-xl font-semibold text-garden">
                        {s.predictedClass}
                      </span>
                      <span className="block text-sm tabular-nums text-plumeria-dark">
                        {pct(s.confidence)}
                        {s.needsSpecialistReview ? " / review" : ""}
                      </span>
                    </span>
                    <span className="hidden md:block">
                      <UrgencyBadge urgency={s.urgency} />
                    </span>
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-garden transition-transform duration-base ${
                        open ? "rotate-180" : ""
                      }`}
                    >
                      <ChevronDown className="h-5 w-5" aria-hidden />
                    </span>
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] duration-reveal ease-out ${
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="min-h-0 overflow-hidden">
                      {open && (
                        <div className="border-t border-line bg-white p-4 sm:p-6">
                          <ScanResult
                            scan={s}
                            onUpdated={(u) => setScans((list) => (list ?? []).map((x) => (x.id === u.id ? u : x)))}
                            onDeleted={(id) => {
                              setScans((list) => (list ?? []).filter((x) => x.id !== id));
                              setOpenId(null);
                              void refreshStats();
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {filtered.length > limit && (
          <div className="mt-5 flex justify-center">
            <PulseButton variant="surface" onClick={() => setLimit((l) => l + PAGE)}>
              <ChevronDown className="h-4 w-4" aria-hidden />
              Show {Math.min(PAGE, filtered.length - limit)} more
            </PulseButton>
          </div>
        )}
      </div>
    </div>
  );
}
