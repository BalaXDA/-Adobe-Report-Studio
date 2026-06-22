"use client";

import Link from "next/link";
import type { ComponentType, FormEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bug,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Copy,
  FileText,
  Grid,
  Layers,
  ListChecks,
  Menu,
  Monitor,
  PanelLeft,
  Plus,
  RotateCw,
  Share,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { StudioLogo } from "./logo";

const HERO_BACKGROUND =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260611_133301_d5f2a94a-b22e-4e4a-a6b6-eacdddf1f5b0.png&w=1280&q=85";

const GRASS_OVERLAY =
  "https://res.cloudinary.com/dy5er7kv5/image/upload/q_auto/f_auto/v1781191264/grass_eam204.png";

const navItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Reports", href: "/reports" },
  { label: "Settings", href: "/settings" },
];

export function LandingHero() {
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    window.location.href = "/reports";
  }

  return (
    <section
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-cover bg-center font-sans text-gray-950"
      style={{ backgroundImage: `url(${HERO_BACKGROUND})` }}
    >
      <div className="absolute inset-0 bg-white/25" />
      <Navbar />

      <div className="relative z-20 flex flex-1 flex-col">
        <div className="min-h-8 flex-1 shrink-0 sm:min-h-12 lg:min-h-16" />
        <main className="mx-auto flex w-full max-w-5xl flex-col items-center px-5 text-center sm:px-8">
          <h1 className="text-[40px] font-normal leading-[1.05] tracking-normal text-gray-950 min-[400px]:text-[44px] sm:text-6xl lg:text-7xl xl:text-[80px]">
            <span className="block animate-fade-up">Build Adobe test</span>
            <span className="block animate-fade-up [animation-delay:100ms]">reports faster.</span>
          </h1>

          <form className="mt-5 w-full max-w-xl animate-fade-up [animation-delay:220ms] sm:mt-6" onSubmit={submitSearch}>
            <div className="flex items-center gap-3 rounded-full bg-white/70 py-1.5 pl-5 pr-1.5 shadow-sm ring-1 ring-gray-200 backdrop-blur-md">
              <input
                className="flex-1 bg-transparent py-2 text-sm text-gray-950 outline-none placeholder:text-gray-500 sm:text-base"
                placeholder="Search build, platform, bug ID, or report title"
                aria-label="Search reports"
              />
              <Link
                href="/login"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-950 text-white transition-transform hover:scale-105 active:scale-95 sm:h-10 sm:w-10"
                aria-label="Enter portal"
              >
                <ArrowRight className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              </Link>
            </div>
          </form>

          <p className="mt-4 max-w-md animate-fade-up text-sm leading-relaxed text-gray-700 [animation-delay:340ms] sm:mt-5 sm:text-base lg:text-lg">
            Turn daily QA results into clean Adobe reports
            <br />
            with live trends, bug summaries, and PDF export <Sparkles className="-mt-1 inline h-4 w-4" />
          </p>

          <div className="mt-4 flex animate-fade-up flex-wrap items-center justify-center gap-3 [animation-delay:460ms] sm:mt-5">
            <Link
              href="/login"
              className="rounded-full bg-gray-950 px-6 py-2.5 text-sm font-medium text-white transition-all hover:bg-gray-800 hover:shadow-lg"
            >
              Enter portal
            </Link>
            <Link
              href="/apps"
              className="rounded-full px-6 py-2.5 text-sm font-medium text-gray-800 ring-1 ring-gray-300 transition-colors hover:bg-white/70"
            >
              Select app
            </Link>
          </div>
        </main>

        <div className="min-h-10 flex-1 shrink-0 sm:min-h-12 lg:min-h-16" />
        <div className="relative z-0 mx-auto -mb-10 w-[92%] max-w-4xl shrink-0 animate-hero-rise [animation-delay:620ms] sm:-mb-20 sm:w-[84%] lg:-mb-32 lg:w-[72%]">
          <ScaledDashboard>
            <DashboardMockup />
          </ScaledDashboard>
        </div>
      </div>

      <img
        src={GRASS_OVERLAY}
        alt=""
        className="pointer-events-none absolute bottom-0 left-0 z-10 w-full select-none"
      />
    </section>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="relative z-30 animate-fade-down px-5 py-4 sm:px-8 sm:py-5 lg:px-10">
      <nav className="flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 text-gray-950" aria-label="Adobe Report Studio home">
          <StudioLogo className="h-5 w-5 sm:h-6 sm:w-6" />
          <span className="hidden text-sm font-semibold sm:inline">Adobe Report Studio</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link href="/login" className="flex items-center gap-1.5 text-[13px] text-gray-700 hover:text-gray-950">
            Portal <ChevronDown className="h-3.5 w-3.5" />
          </Link>
          <Link href="/apps" className="text-[13px] text-gray-700 hover:text-gray-950">
            Apps
          </Link>
          <Link href="/settings" className="text-[13px] text-gray-700 hover:text-gray-950">
            Workspace
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-full bg-gray-950 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-gray-800 sm:px-5"
          >
            Sign in
          </Link>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full text-gray-950 hover:bg-gray-950/10 md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close navigation" : "Open navigation"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="absolute left-4 right-4 top-full animate-fade-up rounded-2xl bg-white/80 px-5 py-3 shadow-xl ring-1 ring-gray-200 backdrop-blur-xl md:hidden">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block border-b border-gray-200 py-3 text-[15px] text-gray-700 last:border-b-0 hover:text-gray-950"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

function ScaledDashboard({ children }: { children: ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState<number | undefined>();
  const designWidth = 896;

  useEffect(() => {
    function updateScale() {
      const outer = outerRef.current;
      const inner = innerRef.current;
      if (!outer || !inner) return;

      const nextScale = Math.min(1, outer.offsetWidth / designWidth);
      setScale(nextScale);
      setHeight(inner.offsetHeight * nextScale);
    }

    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (outerRef.current) observer.observe(outerRef.current);
    if (innerRef.current) observer.observe(innerRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outerRef} style={{ height }}>
      <div
        ref={innerRef}
        style={{ width: designWidth, transform: `scale(${scale})`, transformOrigin: "top left" }}
      >
        {children}
      </div>
    </div>
  );
}

function DashboardMockup() {
  const rows = [
    ["CCX-2140", "Mac ARM install validates entitlement retry", "18", "Low", "Ready"],
    ["CCX-2198", "Windows notification payload renders localized text", "42", "Med", "Drafting"],
    ["CCX-2207", "Files sync stress pass after resume from sleep", "31", "High", "Review"],
    ["CCX-2211", "Beta tab filters private prerelease builds", "27", "Low", "Ready"],
    ["CCX-2220", "Crash reporter attaches ETS payload", "14", "Med", "Drafting"],
  ];

  return (
    <div className="overflow-hidden rounded-t-2xl bg-[#1a1a1c] text-left shadow-[0_-20px_80px_rgba(0,0,0,0.35)] ring-1 ring-white/10">
      <div className="flex items-center gap-4 border-b border-white/5 bg-[#242427] px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <PanelLeft className="h-3.5 w-3.5 text-white/40" />
        <ChevronLeft className="h-3.5 w-3.5 text-white/25" />
        <ChevronRight className="h-3.5 w-3.5 text-white/25" />
        <div className="mx-auto flex items-center gap-2 rounded-md bg-[#1a1a1c] px-6 py-1 text-[10px] text-white/60">
          <Monitor className="h-3.5 w-3.5" />
          adobe-report-studio.local
        </div>
        <div className="flex gap-3">
          {[RotateCw, Share, Plus, Copy].map((Icon) => (
            <Icon key={Icon.displayName ?? Icon.name} className="h-3.5 w-3.5 text-white/40" />
          ))}
        </div>
      </div>

      <div className="flex min-h-[470px]">
        <aside className="w-[22%] border-r border-white/5 bg-[#1e1e21] px-3 py-3.5">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/75">
              <StudioLogo className="h-4 w-4" />
              <span className="text-[10px] font-medium">Studio</span>
            </div>
            <Grid className="h-3.5 w-3.5 text-white/30" />
          </div>

          <div className="mb-5 flex items-center gap-2 rounded-lg bg-white/[0.03] p-2 ring-1 ring-white/5">
            <div className="flex h-4 w-4 items-center justify-center rounded bg-[#e8553f] text-[9px] font-semibold text-white">
              A
            </div>
            <div className="min-w-0">
              <div className="truncate text-[10px] text-white/80">Adobe CC Desktop</div>
              <div className="text-[9px] text-white/30">Build 28.9.8</div>
            </div>
          </div>

          <div className="space-y-1.5">
            <SideItem icon={BarChart3} label="Overview" active />
            <SideItem icon={FileText} label="Reports" />
            <SideItem icon={Bug} label="Bug queue" />
            <SideItem icon={Layers} label="Platforms" />
          </div>

          <div className="mt-7">
            <div className="mb-2 text-[8px] uppercase tracking-[0.18em] text-white/30">Ready to release</div>
            {["Mac Intel smoke", "Windows regression", "ARM installer"].map((item) => (
              <div key={item} className="flex items-center gap-2 py-1.5 text-[10px] text-white/50">
                <span className="h-1.5 w-1.5 rounded-full bg-[#28c840]/70" />
                {item}
              </div>
            ))}
          </div>
        </aside>

        <div className="flex-1 bg-[#19191b] p-5">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e8553f] text-white">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">Adobe Report Studio</div>
                <div className="text-[10px] text-white/40">Daily test report workspace</div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10px] font-medium text-gray-950">
              <Sparkles className="h-3.5 w-3.5" />
              Generate
            </div>
          </div>

          <div className="grid grid-cols-4 divide-x divide-white/5 rounded-xl bg-white/[0.03] ring-1 ring-white/5">
            <Stat label="PASS RATE" value="86%" sublabel="Latest report" />
            <Stat label="BUGS" value="17" sublabel="Active issues" />
            <Stat label="PLATFORMS" value="3" sublabel="Mac / ARM / Win" />
            <Stat label="EXPORTS" value="24" sublabel="PDFs this month" />
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <SubjectCard icon={CheckCircle2} title="Release health" value="Stable" tone="text-[#28c840]" />
            <SubjectCard icon={Bug} title="EPV tracking" value="3 flagged" tone="text-[#febc2e]" />
            <SubjectCard icon={ShieldCheck} title="Coverage" value="128 cases" tone="text-sky-300" />
          </div>

          <div className="mt-5 rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-white">Drafting inbox</div>
                      <div className="text-[10px] text-white/40">Items waiting for the next report</div>
              </div>
              <ListChecks className="h-4 w-4 text-white/30" />
            </div>
            <div className="overflow-hidden rounded-lg ring-1 ring-white/5">
              <table className="w-full border-collapse text-[10px]">
                <thead className="bg-white/[0.03] text-white/30">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">ID</th>
                    <th className="px-3 py-2 text-left font-medium">Test focus</th>
                    <th className="px-3 py-2 text-left font-medium">Runs</th>
                    <th className="px-3 py-2 text-left font-medium">Risk</th>
                    <th className="px-3 py-2 text-left font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {rows.map(([id, focus, runs, risk, status]) => (
                    <tr key={id} className="text-white/60">
                      <td className="px-3 py-2 text-white/40">{id}</td>
                      <td className="px-3 py-2">{focus}</td>
                      <td className="px-3 py-2">{runs}</td>
                      <td className="px-3 py-2">{risk}</td>
                      <td className={`px-3 py-2 ${status === "Drafting" ? "text-[#febc2e]/80" : "text-white/60"}`}>
                        {status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SideItem({
  icon: Icon,
  label,
  active = false,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-[10px] ${
        active ? "bg-white/[0.06] text-white/80" : "text-white/50"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </div>
  );
}

function Stat({ label, value, sublabel }: { label: string; value: string; sublabel: string }) {
  return (
    <div className="p-4">
      <div className="text-[8px] font-medium uppercase tracking-[0.18em] text-white/30">{label}</div>
      <div className="mt-2 text-xl font-medium text-white">{value}</div>
      <div className="mt-0.5 text-[10px] text-white/40">{sublabel}</div>
    </div>
  );
}

function SubjectCard({
  icon: Icon,
  title,
  value,
  tone,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="rounded-lg bg-white/[0.03] p-3 ring-1 ring-white/5">
      <div className={`mb-3 flex h-7 w-7 items-center justify-center rounded-md bg-white/[0.04] ${tone}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-[11px] text-white/75">{title}</div>
      <div className="mt-1 text-[10px] text-white/40">{value}</div>
    </div>
  );
}
