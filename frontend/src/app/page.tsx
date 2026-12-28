import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  GitBranch,
  Globe2,
  GraduationCap,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import HeroBlochWidget from "@/components/HeroBlochWidget";
import StudioLauncher from "@/components/StudioLauncher";

const ALGORITHMS = [
  { slug: "deutsch-jozsa", title: "Deutsch–Jozsa", tag: "1 query vs 2ⁿ⁻¹+1", qubits: "2q", tone: "text-emerald-300" },
  { slug: "grover-search", title: "Grover's Search", tag: "O(√N) amplification", qubits: "2q", tone: "text-amber-300" },
  { slug: "quantum-teleportation", title: "Teleportation", tag: "Dynamic Aer if_test", qubits: "3q", tone: "text-purple-300" },
  { slug: "qaoa", title: "QAOA MaxCut", tag: "SciPy COBYLA loop", qubits: "2q", tone: "text-teal-300" },
  { slug: "vqe", title: "VQE (H₂ STO-3G)", tag: "−1.8573 Ha exact", qubits: "2q", tone: "text-emerald-300" },
  { slug: "bernstein-vazirani", title: "Bernstein–Vazirani", tag: "Recovers s='110'", qubits: "4q", tone: "text-amber-300" },
];

const PIPELINE = [
  { n: "01", title: "Learn", href: "/learn", note: "11 Dirac modules" },
  { n: "02", title: "Visualize", href: "/animations", note: "9 phase & T₂ labs" },
  { n: "03", title: "Build", href: "/circuit-lab", note: "1–8q drag-and-drop" },
  { n: "04", title: "Code", href: "/code-lab", note: "Safe AST Qiskit DSL" },
  { n: "05", title: "Simulate", href: "/impact-lab", note: "Aer + Noise + QAOA" },
  { n: "06", title: "Ask QT", href: "/mentor", note: "5 vernacular modes" },
];

const RESEARCH = [
  { title: "The Quantum Education Ecosystem", meta: "Metwalli et al. · arXiv / Semantic Scholar" },
  { title: "QubitLens: Interactive Quantum State Tomography", meta: "arXiv preprint" },
  { title: "Immersive VR as an Educational Tool for Quantum Computing", meta: "Quantum HCI literature" },
  { title: "In-Context Feedback for Intelligent Tutors with LLMs", meta: "Reddig, Arora & MacLellan · IJAIED" },
  { title: "Category System for Qubit Visual Representations", meta: "Qerimi et al. · EPJ Quantum Technology" },
];

const GUARANTEES = [
  "Real Qiskit Aer simulation",
  "AST-sandboxed Code Lab",
  "Offline ≤4q JS fallback",
  "No physical hardware needed",
  "Opt-in HMAC passports",
  "5-language QT guidance",
];

export default function HomePage() {
  return (
    <div className="space-y-7">
      {/* Asymmetric Full-Width Studio Header Banner (NOT a classic centered hero) */}
      <section className="quantum-card quantum-glow relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-purple-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
              <span>Interactive Quantum Education</span>
              <span className="text-zinc-500">·</span>
              <span className="text-amber-300">Open-Access Workbench</span>
            </div>

            <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
              Quantum computing,{" "}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
                built like a real studio.
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              A hardware-free quantum workbench pairing live Qiskit Aer simulation, real-hardware noise
              experiments, applied city-scale QAOA, molecular H₂ VQE, and vernacular AI mentoring inside one low-bandwidth PWA.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/circuit-lab"
                className="cta-glow inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300"
              >
                Launch Workbench <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/learn"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-5 py-2.5 text-sm font-semibold text-zinc-100 transition hover:border-amber-400/50 hover:text-amber-200"
              >
                <BookOpen className="h-4 w-4 text-amber-300" /> Start Curriculum
              </Link>
            </div>
          </div>

          {/* Compact Inline 2x2 KPI Grid */}
          <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
            {[
              { k: "11", v: "Lessons", c: "text-emerald-300" },
              { k: "6", v: "Verified Algos", c: "text-amber-300" },
              { k: "255", v: "Backend Tests", c: "text-purple-300" },
              { k: "5", v: "QT Languages", c: "text-teal-300" },
            ].map((s) => (
              <div
                key={s.v}
                className="rounded-2xl border border-white/[0.07] bg-[#0c0c12]/80 px-4 py-3 text-left"
              >
                <p className={`font-mono text-2xl font-bold leading-none ${s.c}`}>{s.k}</p>
                <p className="mt-1 text-[11px] text-zinc-400">{s.v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Studio Bento Row: Tabbed Launcher (8 cols) + Compact Bloch Instrument (4 cols) */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <StudioLauncher />
        </div>
        <div className="lg:col-span-4">
          <HeroBlochWidget />
        </div>
      </section>

      {/* Horizontal 6-Step Studio Pipeline Ribbon */}
      <section className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {PIPELINE.map((p) => (
          <Link
            key={p.n}
            href={p.href}
            className="quantum-card quantum-card-hover flex flex-col justify-between p-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold text-amber-300">{p.n}</span>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-600" />
            </div>
            <div className="mt-3">
              <p className="font-display text-sm font-bold text-white">{p.title}</p>
              <p className="text-[11px] text-zinc-500">{p.note}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Split Bento Row: Algorithms Matrix + Global Impact Suite */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Left: Compact Algorithm Matrix */}
        <div className="quantum-card space-y-4 p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-300">
                Verified Library
              </p>
              <h2 className="font-display text-xl font-bold text-white">Executable Quantum Algorithms</h2>
            </div>
            <Link href="/algorithms" className="text-xs font-semibold text-emerald-300 hover:underline">
              Race Arena →
            </Link>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {ALGORITHMS.map((a) => (
              <Link
                key={a.slug}
                href={`/algorithms/${a.slug}`}
                className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#0d0d13] px-4 py-3 transition hover:border-emerald-500/40"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
                    <GitBranch className={`h-3.5 w-3.5 shrink-0 ${a.tone}`} />
                    <span className="truncate">{a.title}</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-zinc-400">{a.tag}</p>
                </div>
                <span className="ml-2 shrink-0 rounded-md bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                  {a.qubits}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Right: Classroom & Impact Capabilities */}
        <div className="quantum-card flex flex-col justify-between space-y-4 p-6 lg:col-span-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-purple-300">
              Global Impact Suite
            </p>
            <h2 className="font-display text-xl font-bold text-white">Beyond the Simulator</h2>
          </div>

          <div className="space-y-2.5">
            {[
              { href: "/impact-lab", icon: Globe2, title: "Quantum for Your City (QAOA)", desc: "Cold-chain, microgrid & disaster shift optimization.", color: "text-amber-300" },
              { href: "/impact", icon: BarChart3, title: "Live DB Impact Telemetry", desc: "Real metrics, SDGs 4/8/9/10 & cross-subsidy model.", color: "text-emerald-300" },
              { href: "/instructor", icon: Users, title: "Faculty Console & Heatmap", desc: "Per-question miss heatmap & formula-safe CSV.", color: "text-purple-300" },
              { href: "/dashboard", icon: Award, title: "HMAC-Signed Skill Passports", desc: "Opt-in verifiable Proof-of-Work credentials.", color: "text-teal-300" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-[#0d0d13] p-3 transition hover:border-purple-400/40"
                >
                  <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] ${item.color}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">{item.title}</p>
                    <p className="text-[11px] text-zinc-400">{item.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Row: Academic Foundations & Team */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="quantum-card p-6 lg:col-span-8">
          <div className="mb-3 flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-emerald-400" />
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Research Foundations
            </h2>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {RESEARCH.map((r) => (
              <div key={r.title} className="rounded-xl border border-white/[0.06] bg-[#0d0d13] p-3">
                <p className="text-xs font-semibold text-zinc-100">{r.title}</p>
                <p className="mt-0.5 text-[11px] text-zinc-500">{r.meta}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="quantum-card flex flex-col justify-between p-6 lg:col-span-4">
          <div className="space-y-2.5">
            <p className="flex items-center gap-1.5 text-xs font-bold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" /> Platform Guarantees
            </p>
            <p className="text-[11px] leading-relaxed text-zinc-400">
              Built for classrooms and independent learners with zero physical quantum hardware required — combining authentic simulation, safe code execution, and privacy-first credentials.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
              {GUARANTEES.map((g) => (
                <span key={g} className="rounded-lg border border-white/[0.07] bg-[#0d0d13] px-2 py-1 text-zinc-300">
                  {g}
                </span>
              ))}
            </div>
          </div>
          <Link
            href="/algorithms"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:underline"
          >
            <Zap className="h-3.5 w-3.5" /> Explore Classical vs. Quantum Race →
          </Link>
        </div>
      </section>
    </div>
  );
}
