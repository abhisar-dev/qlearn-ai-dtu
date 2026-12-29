import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  CinematicSection,
  Tilt3DCard,
} from "@/components/CinematicMotionPrimitives";
import QuantumCryoCanvas from "@/components/QuantumCryoCanvas";
import QuantumCircuitFlowDiagram from "@/components/QuantumCircuitFlowDiagram";
import QuantumPolyhedraCards from "@/components/QuantumPolyhedraCards";
import QuantumTabsShowcase from "@/components/QuantumTabsShowcase";
import StudioLauncher from "@/components/StudioLauncher";
import { ImagesBadge } from "@/components/ui/images-badge";
import { Vortex } from "@/components/ui/vortex";

const BADGE_PREVIEWS = [
  "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 108"><rect width="140" height="108" fill="#0d1f2d"/><circle cx="70" cy="54" r="32" fill="none" stroke="#38bdf8" stroke-width="2"/><ellipse cx="70" cy="54" rx="32" ry="12" fill="none" stroke="#a855f7" stroke-width="1.5"/><line x1="70" y1="54" x2="94" y2="34" stroke="#34d399" stroke-width="2.5"/><text x="10" y="18" fill="#f8fafc" font-family="monospace" font-size="9">BLOCH 3D</text></svg>`
    ),
  "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 108"><rect width="140" height="108" fill="#141824"/><line x1="16" y1="38" x2="124" y2="38" stroke="#38bdf8" stroke-width="2"/><line x1="16" y1="72" x2="124" y2="72" stroke="#a855f7" stroke-width="2"/><rect x="38" y="26" width="22" height="24" rx="3" fill="#0a1020" stroke="#38bdf8" stroke-width="1.5"/><text x="45" y="42" fill="#38bdf8" font-family="monospace" font-size="12">H</text><line x1="88" y1="38" x2="88" y2="72" stroke="#34d399" stroke-width="2"/><circle cx="88" cy="38" r="4" fill="#34d399"/><circle cx="88" cy="72" r="8" fill="none" stroke="#34d399" stroke-width="2"/><text x="10" y="18" fill="#f8fafc" font-family="monospace" font-size="9">BELL CNOT</text></svg>`
    ),
  "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 108"><rect width="140" height="108" fill="#0a0f24"/><rect x="24" y="54" width="18" height="36" fill="#38bdf8" rx="2"/><rect x="52" y="30" width="18" height="60" fill="#a855f7" rx="2"/><rect x="80" y="44" width="18" height="46" fill="#34d399" rx="2"/><rect x="108" y="64" width="18" height="26" fill="#38bdf8" rx="2"/><text x="10" y="18" fill="#f8fafc" font-family="monospace" font-size="9">QISKIT AER</text></svg>`
    ),
];

const ALGORITHMS = [
  { slug: "deutsch-jozsa", id: "ALG-01", title: "Deutsch–Jozsa", note: "1 oracle query vs. 2ⁿ⁻¹ + 1 classical", qubits: "2q", category: "Oracle" },
  { slug: "grover-search", id: "ALG-02", title: "Grover's Search", note: "O(√N) amplitude amplification", qubits: "2q", category: "Search" },
  { slug: "quantum-teleportation", id: "ALG-03", title: "Quantum Teleportation", note: "Mid-circuit feed-forward (Aer if_test)", qubits: "3q", category: "Protocol" },
  { slug: "qaoa", id: "ALG-04", title: "QAOA MaxCut", note: "Variational cost Hamiltonian + COBYLA", qubits: "2q", category: "Variational" },
  { slug: "vqe", id: "ALG-05", title: "VQE (H₂ STO-3G)", note: "Ground energy −1.8573 Ha electronic", qubits: "2q", category: "Chemistry" },
  { slug: "bernstein-vazirani", id: "ALG-06", title: "Bernstein–Vazirani", note: "Recovers hidden bitstring s = 110", qubits: "4q", category: "Oracle" },
];

const WORKFLOW = [
  { n: "01", title: "Learn", href: "/learn", desc: "11 modular essays & checks" },
  { n: "02", title: "Visualize", href: "/animations", desc: "9 Bloch & phase interactives" },
  { n: "03", title: "Build", href: "/circuit-lab", desc: "1–8q wire canvas & Noise Lab" },
  { n: "04", title: "Code", href: "/code-lab", desc: "AST-validated Qiskit DSL" },
  { n: "05", title: "Assess", href: "/quizzes", desc: "Graded quizzes & challenges" },
  { n: "06", title: "Ask QT", href: "/mentor", desc: "Grounded 5-language tutor" },
];

export default function HomePage() {
  return (
    <div className="relative space-y-10">
      {/* Aceternity Vortex Landing Hero */}
      <CinematicSection>
        <div className="w-full overflow-hidden rounded-2xl border border-line-strong shadow-[0_24px_70px_-20px_rgba(56,189,248,0.28)]">
          <Vortex
            backgroundColor="#040711"
            baseHue={195}
            rangeHue={110}
            className="flex min-h-[26rem] w-full flex-col items-center justify-center px-5 py-12 text-center md:px-10"
          >
            <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-[#0a1020]/85 px-3 py-1 text-[11px] font-medium text-ink-muted backdrop-blur-md">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                <span className="font-mono">Qiskit Aer 0.18.4 · Cryo-Sim Engine</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold-soft px-3 py-1 font-mono text-[11px] font-medium text-gold backdrop-blur-md">
                Team Outliers · DTU
              </div>
            </div>

            <h1 className="max-w-3xl text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl">
              Quantum learning, built like a{" "}
              <span className="bg-gradient-to-r from-[#38BDF8] via-[#A855F7] to-[#34D399] bg-clip-text text-transparent">
                precision hardware lab.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 md:text-base">
              Visualize 3D Bloch statevectors, watch entanglement propagate gate-by-gate, run AST-validated Qiskit code, and debug misconceptions with QT — directly in your browser.
            </p>

            <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row">
              <Link
                href="/circuit-lab"
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white shadow-[0px_2px_0px_0px_#FFFFFF40_inset] transition hover:bg-[#1D4ED8]"
              >
                Open 3D Circuit Lab <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/animations"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/10"
              >
                Explore Motion Labs
              </Link>
            </div>

            <div className="mt-6">
              <ImagesBadge
                text="Hover to Preview QLearn Quantum Labs"
                images={BADGE_PREVIEWS}
                folderSize={{ width: 48, height: 36 }}
                teaserImageSize={{ width: 40, height: 28 }}
                hoverImageSize={{ width: 140, height: 108 }}
                hoverTranslateY={-110}
                hoverSpread={50}
              />
            </div>

            <dl className="mt-8 grid grid-cols-2 overflow-hidden rounded-xl border border-white/10 bg-[#070b17]/80 text-xs backdrop-blur-md sm:grid-cols-4">
              {[
                { k: "Modules", v: "11" },
                { k: "Algorithms", v: "6" },
                { k: "Verified gates", v: "12" },
                { k: "Backend tests", v: "265" },
              ].map((m, idx) => (
                <div
                  key={m.k}
                  className={`min-w-[116px] px-5 py-3 ${idx > 0 ? "border-t border-white/10 sm:border-l sm:border-t-0" : ""}`}
                >
                  <dt className="text-[11px] text-slate-400">{m.k}</dt>
                  <dd className="mt-0.5 font-mono text-lg font-semibold text-white">{m.v}</dd>
                </div>
              ))}
            </dl>
          </Vortex>
        </div>
      </CinematicSection>

      {/* Primary Interactive Split: Motion Circuit Flow + Real-Time 3D WebGL Bloch Core */}
      <CinematicSection delay={0.08}>
        <section className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <QuantumCircuitFlowDiagram />
          </div>
          <div className="lg:col-span-4">
            <QuantumCryoCanvas />
          </div>
        </section>
      </CinematicSection>

      {/* 3D Polyhedra Core Quantum Pillars (Tetrahedron · Octahedron · Icosahedron) */}
      <CinematicSection delay={0.1}>
        <QuantumPolyhedraCards />
      </CinematicSection>

      {/* Aceternity 3D Stacked Interactive Workspace Tabs */}
      <CinematicSection delay={0.11}>
        <QuantumTabsShowcase />
      </CinematicSection>

      {/* Interactive Studio Launcher */}
      <CinematicSection delay={0.12}>
        <section>
          <StudioLauncher />
        </section>
      </CinematicSection>

      {/* 6-Step Workflow Rail with 3D Tilt Cards */}
      <CinematicSection delay={0.14}>
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink">Learning Pipeline</h2>
            <span className="font-mono text-[11px] text-ink-subtle">01 → 06</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
            {WORKFLOW.map((step) => (
              <Tilt3DCard
                key={step.n}
                className="rounded-lg border border-line bg-surface transition hover:border-line-strong"
              >
                <Link
                  href={step.href}
                  className="group flex h-full flex-col justify-between p-4"
                >
                  <span className="font-mono text-[10px] text-ink-subtle">{step.n}</span>
                  <div className="mt-4 space-y-0.5">
                    <p className="text-[13px] font-medium text-ink group-hover:text-accent">{step.title}</p>
                    <p className="text-[11.5px] leading-snug text-ink-muted">{step.desc}</p>
                  </div>
                </Link>
              </Tilt3DCard>
            ))}
          </div>
        </section>
      </CinematicSection>

      {/* Linear-style Dense Algorithm Table + Platform Panel */}
      <CinematicSection delay={0.16}>
        <section className="grid gap-5 lg:grid-cols-12">
        <div className="sci-panel overflow-hidden lg:col-span-8">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Verified Algorithms</h2>
            <Link href="/algorithms" className="text-xs font-medium text-accent hover:underline">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-line">
            {ALGORITHMS.map((a) => (
              <Link
                key={a.slug}
                href={`/algorithms/${a.slug}`}
                className="group grid grid-cols-[64px_1fr_auto] items-center gap-3 px-4 py-2.5 text-xs transition hover:bg-subtle"
              >
                <span className="font-mono text-[11px] text-ink-subtle">{a.id}</span>
                <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                  <span className="font-medium text-ink group-hover:text-accent">{a.title}</span>
                  <span className="truncate text-[11.5px] text-ink-muted">{a.note}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="hidden rounded border border-line bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-muted sm:inline">
                    {a.category}
                  </span>
                  <span className="font-mono text-[11px] text-ink-subtle">{a.qubits}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-ink-subtle group-hover:text-accent" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="sci-panel flex flex-col justify-between overflow-hidden lg:col-span-4">
          <div className="border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Platform Modules</h2>
          </div>
          <div className="divide-y divide-line">
            {[
              { href: "/impact-lab", title: "Impact QAOA Lab", desc: "Weighted MaxCut logistics graphs." },
              { href: "/impact", title: "Live DB Telemetry", desc: "Real usage counters & SDG alignment." },
              { href: "/instructor", title: "Faculty Console", desc: "Misconception heatmap & CSV export." },
              { href: "/dashboard", title: "Skill Passports", desc: "HMAC-SHA256 verified credentials." },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between gap-2 px-4 py-3 transition hover:bg-subtle"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-ink group-hover:text-accent">{item.title}</p>
                  <p className="text-[11px] text-ink-muted">{item.desc}</p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle group-hover:text-accent" />
              </Link>
            ))}
          </div>
        </div>
      </section>
      </CinematicSection>
    </div>
  );
}
