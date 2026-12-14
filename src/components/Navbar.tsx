"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { PulseButton, PulseLink } from "@/components/ui/PulseButton";
import { useAuth } from "@/components/AuthProvider";
import { COUT, waitForHeroReady } from "@/lib/choreography";

// Tip 8: Don't show too many choices at once. Four primary destinations only.
const LINKS = [
  { href: "/anatomy", label: "Anatomy", section: "anatomy" },
  { href: "/conditions", label: "Conditions", section: "conditions" },
  { href: "/triage", label: "Triage", section: "triage" },
  { href: "/scans", label: "History", section: "history" },
];

/** Scroll-spy for the multi-section home page. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) {
      setActive(null);
      return;
    }
    const nodes = LINKS.map((l) => document.getElementById(l.section)).filter(
      Boolean
    ) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5] }
    );
    nodes.forEach((n) => io.observe(n));
    const onScroll = () => {
      if (window.scrollY < 200) setActive(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [enabled]);
  return active;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

/**
 * Persistent top navigation bar (fixed, z-index 20, height 84px).
 * Animates masked nav items 1-5 on load via Web Animations API (delays 100..500ms).
 */
export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const activeSection = useActiveSection(pathname === "/");

  useEffect(() => setOpen(false), [pathname]);

  // Exact WAAPI nav mask choreography: delays 100, 200, 300, 400, 500ms, 300ms each, COUT.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    const anims: Animation[] = [];

    void waitForHeroReady(3400).then(() => {
      if (cancelled || !headerRef.current) return;
      const items = headerRef.current.querySelectorAll<HTMLElement>("[data-nav-item]");
      const delays = [100, 200, 300, 400, 500];
      items.forEach((el, idx) => {
        const anim = el.animate(
          [
            { transform: "translateY(-110%)" },
            { transform: "none" },
          ],
          {
            delay: delays[idx] ?? 500,
            duration: 300,
            easing: COUT,
            fill: "both",
          }
        );
        anims.push(anim);
      });
    });

    return () => {
      cancelled = true;
      anims.forEach((a) => a.cancel());
    };
  }, []);

  const isActive = (l: (typeof LINKS)[number]) =>
    pathname === l.href || (pathname === "/" && activeSection === l.section);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-20 h-[84px] border-b border-line bg-pristine/90 backdrop-blur-md"
    >
      <nav
        className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8"
        aria-label="Primary"
      >
        {/* Left: HepatoScan custom SVG logo */}
        <Link href="/" className="group flex items-center gap-3" aria-label="HepatoScan home">
          <Logo className="h-10 w-10 transition-transform duration-base group-hover:rotate-[-6deg]" />
          <span className="text-pop font-display text-[1.85rem] font-semibold leading-none tracking-tight text-garden-dark">
            HepatoScan
          </span>
        </Link>

        {/* Center: Uppercase masked horizontal nav links (items 1-4) */}
        <ul className="hidden items-center gap-7 lg:flex">
          {LINKS.map((l) => {
            const active = isActive(l);
            return (
              <li key={l.href} className="overflow-hidden">
                <Link
                  href={l.href}
                  data-nav-item
                  aria-current={active ? "page" : undefined}
                  className={`text-pop relative block py-2 text-[12.5px] font-bold uppercase tracking-[0.2em] text-garden-dark opacity-[0.94] transition-opacity duration-300 hover:opacity-60 ${
                    active ? "text-raspberry" : ""
                  }`}
                >
                  {l.label}
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-raspberry transition-transform duration-base ${
                      active ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right: Auth buttons (masked item 5) + minimal 2-line Menu toggle */}
        <div className="flex items-center gap-2.5">
          <div className="hidden overflow-hidden lg:block">
            <div data-nav-item className="flex items-center gap-2">
              {loading ? (
                <div className="skeleton h-11 w-44" />
              ) : user ? (
                <>
                  <Link
                    href="/scans"
                    className="flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-white/90 py-1 pl-1 pr-4 text-garden transition-colors duration-fast hover:border-plumeria hover:bg-plumeria-soft"
                    title={user.email}
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-garden text-xs font-semibold text-white">
                      {initials(user.name)}
                    </span>
                    <span className="max-w-[8rem] truncate text-xs font-semibold uppercase tracking-[0.12em]">
                      {user.name}
                    </span>
                  </Link>
                  <PulseButton variant="ghost" onClick={handleLogout} aria-label="Sign out">
                    <LogOut className="h-4 w-4" /> Sign Out
                  </PulseButton>
                </>
              ) : (
                <>
                  <PulseLink href="/login" variant="surface" className="!min-h-[44px] !px-4 text-xs uppercase tracking-[0.14em]">
                    Sign In
                  </PulseLink>
                  <PulseLink href="/signup" variant="plumeria" className="!min-h-[44px] !px-4 text-xs uppercase tracking-[0.14em]">
                    Sign Up
                  </PulseLink>
                </>
              )}
            </div>
          </div>

          {/* Minimal 2-line editorial Menu toggle */}
          <button
            type="button"
            className="flex h-11 w-11 flex-col items-center justify-center gap-[6px] rounded-full border border-line bg-white/90 text-garden transition-colors duration-fast hover:border-garden/40 hover:bg-surface"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="editorial-drawer"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <span
              className={`block h-[1.5px] w-5 rounded-full bg-garden transition-transform duration-base ${
                open ? "translate-y-[3.75px] rotate-45" : ""
              }`}
            />
            <span
              className={`block h-[1.5px] w-5 rounded-full bg-garden transition-transform duration-base ${
                open ? "-translate-y-[3.75px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Clean slide-down navigation drawer */}
      <div
        id="editorial-drawer"
        className={`grid overflow-hidden border-line bg-surface/95 backdrop-blur-md transition-[grid-template-rows,opacity] duration-base ${
          open ? "grid-rows-[1fr] border-b opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0">
          <div className="mx-auto max-w-7xl px-5 py-5 sm:px-8">
            <ul className="grid gap-1 sm:grid-cols-4">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`flex min-h-[48px] items-center rounded-2xl px-4 text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-fast ${
                      isActive(l)
                        ? "bg-garden-soft text-raspberry"
                        : "text-garden hover:bg-white"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4 lg:hidden">
              {user ? (
                <PulseButton variant="surface" className="flex-1" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" /> Sign Out ({user.name.split(" ")[0]})
                </PulseButton>
              ) : (
                <>
                  <PulseLink href="/login" variant="surface" className="flex-1">
                    Sign In
                  </PulseLink>
                  <PulseLink href="/signup" variant="plumeria" className="flex-1">
                    Sign Up
                  </PulseLink>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
