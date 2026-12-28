import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Bot,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import HeroBlochWidget from "@/components/HeroBlochWidget";

const RESEARCH_PAPERS = [
  {
    title: "The Quantum Education Ecosystem: A Review of Global Initiatives, Methods, and Challenges",
    note: "Metwalli et al. (arXiv / Semantic Scholar) — modular non-linear progression path.",
  },
  {
    title: "QubitLens: An Interactive Learning Tool for Quantum State Tomography",
    note: "arXiv — Bloch-sphere & fidelity comparisons between ideal and sampled states.",
  },
  {
    title: "Investigating Immersive Virtual Reality as an Educational Tool for Quantum Computing",
    note: "Quantum HCI literature — spatial single-qubit Bloch intuition.",
  },
  {
    title: "Generating In-Context, Personalized Feedback for Intelligent Tutors with Large Language Models",
    note: "Reddig, Arora & MacLellan (IJAIED) — motivates QT's grounding & safety guardrails.",
  },
  {
    title: "Exploring the Mechanisms of Qubit Representations and Introducing a New Category System for Visual Representations",
    note: "Qerimi et al. (EPJ Quantum Technology) — multi-representation visual clarity.",
  },
];

const TEAM_MEMBERS = [
  "Harshit Agarwal (Team Lead)",
  "Om Bhattarai",
  "Soumyadeep De",
  "Veeraj Agarwal",
  "Nitin Layek",
  "Hrittika Shit",
  "Rupam Sadhukhan (Mentor)",
];

const ALGO_PREVIEW = [
  { slug: "deutsch-jozsa", name: "Deutsch–Jozsa", desc: "One query instead of two", level: "BEGINNER", qubits: "2q", color: "text-emerald-300" },
  { slug: "grover-search", name: "Grover's Search", desc: "Finding the needle, quadratically faster", level: "INTERMEDIATE", qubits: "2q", color: "text-amber-300" },
  { slug: "quantum-teleportation", name: "Quantum Teleportation", desc: "Moving a state without moving a particle", level: "INTERMEDIATE", qubits: "3q", color: "text-amber-300" },
  { slug: "qaoa", name: "QAOA", desc: "Tuning a circuit toward a good answer", level: "ADVANCED", qubits: "2q", color: "text-rose-300" },
  { slug: "vqe", name: "VQE", desc: "Letting the circuit search for lowest energy", level: "ADVANCED", qubits: "2q", color: "text-rose-300" },
];

export default function HomePage() {
  return (
    <div className="space-y-20">
      {/* 2-Column Hero */}
      <section className="relative grid items-center gap-10 py-4 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-[#0b1324]/90 px-3.5 py-1.5 text-xs font-medium text-slate-300">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/20 text-sky-300">
              <Bot className="h-3.5 w-3.5" />
            </span>
            Guided by QT, your quantum tutor · <span className="font-mono text-sky-300">SIH26140</span>
          </div>

          <h1 className="text-5xl font-extrabold leading-[1.04] tracking-tighter text-white sm:text-6xl">
            Learn quantum
            <br />
            computing <span className="text-sky-400">by doing</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Ask a question, watch the concept animate, build circuits up to 8 qubits, and run them
            on a real Qiskit Aer simulator — with an interactive 3D Bloch sphere moving as you go.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/learn"
              className="cta-glow inline-flex items-center gap-2 rounded-xl bg-sky-400 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-sky-300"
            >
              Start Learning <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/circuit-lab"
              className="inline-flex items-center gap-2 rounded-xl border border-sky-500/40 bg-[#0b1324]/80 px-6 py-3 text-sm font-semibold text-sky-300 transition hover:bg-sky-500/10"
            >
              Explore the Lab
            </Link>
          </div>

          <div className="grid max-w-lg grid-cols-4 gap-4 border-t border-slate-800/90 pt-6">
            {[
              { val: "11", label: "learning modules" },
              { val: "9", label: "animations" },
              { val: "6", label: "algorithms" },
              { val: "12", label: "verified gates" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-extrabold text-white">{s.val}</div>
                <div className="text-[11px] text-slate-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <HeroBlochWidget />
        </div>
      </section>

      {/* Core Learning Loop Strip */}
      <section className="rounded-2xl border border-slate-800/80 bg-[#09101f]/90 px-6 py-4">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold tracking-wider text-slate-200 sm:gap-4">
          {["LEARN", "BUILD", "SIMULATE", "VISUALIZE", "ASK QT", "IMPROVE"].map((step, i) => (
            <span key={step} className="flex items-center gap-2 sm:gap-4">
              <span className="rounded-lg border border-sky-500/25 bg-sky-500/10 px-3 py-1 text-sky-200">
                {step}
              </span>
              {i < 5 && <span className="text-sky-400">→</span>}
            </span>
          ))}
        </div>
      </section>

      {/* Alternating 01–07 Showcase with Glowing Timeline Rail */}
      <section className="space-y-10">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
            QLearn AI Prototype · The Backpropagators
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            One platform. Seven ways to learn quantum computing.
          </h2>
        </div>

        <div className="relative space-y-12 before:absolute before:bottom-4 before:left-3 before:top-4 before:w-[1px] before:bg-gradient-to-b before:from-sky-400/50 before:via-indigo-500/30 before:to-transparent md:before:left-1/2">
          {/* 01 Learn / QT */}
          <div className="relative grid items-center gap-6 pl-10 md:grid-cols-2 md:gap-12 md:pl-0">
            <span className="timeline-dot absolute left-2 top-6 h-2.5 w-2.5 rounded-full bg-sky-400 md:left-[calc(50%-5px)]" />
            <div className="space-y-3 md:pr-8">
              <span className="font-mono text-xs font-semibold text-sky-400">01 · LEARN</span>
              <h3 className="text-2xl font-bold text-white">Ask QT anything</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                QT runs throughout the platform — grounded in your active circuit, actual Qiskit Aer outputs,
                and partial-trace Bloch purity. Returns plain-language explanations, ordered steps, and runnable circuits.
              </p>
              <Link href="/mentor" className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300">
                Ask QT <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="quantum-card p-5 space-y-3 text-xs md:ml-8">
              <div className="ml-auto w-fit rounded-xl bg-indigo-600/40 px-3 py-1.5 text-indigo-100">
                Why does a qubit exist in superposition?
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-3.5 space-y-2 text-slate-300">
                <p>
                  <strong className="text-sky-300">QT:</strong> Because a qubit is a direction, not a switch. A Hadamard tilts it
                  off the pole so it leans toward both <code className="text-sky-200">|0⟩</code> and <code className="text-sky-200">|1⟩</code> at once.
                </p>
                <ol className="list-decimal space-y-1 pl-4 text-[11px] text-indigo-200">
                  <li>Start at |0⟩</li>
                  <li>Apply H to rotate onto the equator</li>
                  <li>Read the 50/50 split on measurement</li>
                </ol>
              </div>
            </div>
          </div>

          {/* 02 Animations */}
          <div className="relative grid items-center gap-6 pl-10 md:grid-cols-2 md:gap-12 md:pl-0">
            <span className="timeline-dot absolute left-2 top-6 h-2.5 w-2.5 rounded-full bg-sky-400 md:left-[calc(50%-5px)]" />
            <div className="quantum-card order-2 p-5 space-y-3 md:order-1 md:mr-8">
              <div className="flex items-center justify-between font-mono text-xs text-slate-300">
                <span>|0⟩</span>
                <span className="rounded border border-sky-400/50 bg-sky-500/20 px-2.5 py-1 font-bold text-sky-300">H</span>
                <span className="text-sky-300">|+⟩</span>
              </div>
              <div className="space-y-2 font-mono text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-8">|0⟩</span>
                  <div className="h-2.5 flex-1 rounded-full bg-slate-800"><div className="h-full w-1/2 rounded-full bg-sky-400" /></div>
                  <span className="w-9 text-right">50%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-8">|1⟩</span>
                  <div className="h-2.5 flex-1 rounded-full bg-slate-800"><div className="h-full w-1/2 rounded-full bg-indigo-400" /></div>
                  <span className="w-9 text-right">50%</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] text-slate-400">
                {["What is a qubit?", "Superposition", "Entanglement", "Interference", "Phase", "Decoherence", "+3 more"].map((pill) => (
                  <span key={pill} className="rounded-full border border-slate-800 bg-[#070d1a] px-2 py-0.5">{pill}</span>
                ))}
              </div>
            </div>
            <div className="order-1 space-y-3 md:order-2 md:pl-8">
              <span className="font-mono text-xs font-semibold text-sky-400">02 · ANIMATIONS</span>
              <h3 className="text-2xl font-bold text-white">See the idea before the maths</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                9 short interactive pieces — qubits, superposition, entanglement, interference, phase dial,
                measurement statistics, decoherence (T₂ decay), oracles, and teleportation.
              </p>
              <Link href="/animations" className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300">
                Explore animations <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* 03 Circuit Lab */}
          <div className="relative grid items-center gap-6 pl-10 md:grid-cols-2 md:gap-12 md:pl-0">
            <span className="timeline-dot absolute left-2 top-6 h-2.5 w-2.5 rounded-full bg-sky-400 md:left-[calc(50%-5px)]" />
            <div className="space-y-3 md:pr-8">
              <span className="font-mono text-xs font-semibold text-sky-400">03 · CIRCUIT LAB</span>
              <h3 className="text-2xl font-bold text-white">Build circuits. Watch the state move.</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                Place 12 verified gates on up to 8 qubits (click or drag-and-drop), step gate-by-gate with
                live 3D Bloch spheres, probabilities, IR import/export, and QT narration locked to each step.
              </p>
              <Link href="/circuit-lab" className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300">
                Open Circuit Lab <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="quantum-card p-5 space-y-3 font-mono text-xs md:ml-8">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>CIRCUIT</span>
                <span>2 qubits · 2 gates</span>
              </div>
              <div className="space-y-3 py-2">
                <div className="flex items-center gap-3">
                  <span className="w-6 text-sky-300">q0</span>
                  <div className="relative flex flex-1 items-center gap-6 border-b border-slate-700/80 pb-1">
                    <span className="rounded border border-sky-400/60 bg-sky-500/20 px-2.5 py-1 font-bold text-sky-200">H</span>
                    <span className="h-3.5 w-3.5 rounded-full bg-sky-400" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-6 text-sky-300">q1</span>
                  <div className="relative flex flex-1 items-center gap-6 border-b border-slate-700/80 pb-1 pl-[58px]">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-sky-400 text-sky-300">+</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2 text-[11px]">
                <span className="text-amber-300">Pair is maximally entangled (|r| = 0.00)</span>
                <span className="text-white">0.71|00⟩ + 0.71|11⟩</span>
              </div>
            </div>
          </div>

          {/* 04 Algorithms */}
          <div className="relative grid items-center gap-6 pl-10 md:grid-cols-2 md:gap-12 md:pl-0">
            <span className="timeline-dot absolute left-2 top-6 h-2.5 w-2.5 rounded-full bg-sky-400 md:left-[calc(50%-5px)]" />
            <div className="quantum-card order-2 divide-y divide-slate-800/80 p-3 md:order-1 md:mr-8">
              {ALGO_PREVIEW.map((alg) => (
                <Link key={alg.slug} href={`/algorithms/${alg.slug}`} className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 hover:bg-slate-800/40">
                  <div>
                    <div className="text-sm font-bold text-white">{alg.name}</div>
                    <div className="text-[11px] text-slate-400">{alg.desc}</div>
                  </div>
                  <div className="shrink-0 text-right font-mono text-[10px]">
                    <div className={alg.color}>{alg.level}</div>
                    <div className="text-slate-500">{alg.qubits} →</div>
                  </div>
                </Link>
              ))}
            </div>
            <div className="order-1 space-y-3 md:order-2 md:pl-8">
              <span className="font-mono text-xs font-semibold text-sky-400">04 · ALGORITHMS</span>
              <h3 className="text-2xl font-bold text-white">Walk through the famous ones</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                Guided, executable implementations of all 5 SIH proposal algorithms — Deutsch–Jozsa, Grover&apos;s Search,
                Quantum Teleportation (with dynamic Aer <code className="text-sky-300">if_test</code>), QAOA & VQE (live SciPy COBYLA optimizers) — plus Bernstein–Vazirani.
              </p>
              <Link href="/algorithms" className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300">
                Explore algorithms <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* 05 Code Lab */}
          <div className="relative grid items-center gap-6 pl-10 md:grid-cols-2 md:gap-12 md:pl-0">
            <span className="timeline-dot absolute left-2 top-6 h-2.5 w-2.5 rounded-full bg-sky-400 md:left-[calc(50%-5px)]" />
            <div className="space-y-3 md:pr-8">
              <span className="font-mono text-xs font-semibold text-sky-400">05 · CODE</span>
              <h3 className="text-2xl font-bold text-white">Write Qiskit, get a circuit</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                Safe AST-parsed Qiskit DSL translates whitelisted gates into Canonical Circuit IR v1 — anything
                unsafe is refused with a line number and explanation from QT.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/code-lab" className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300">
                  Open Code Lab <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> Parsed, never executed
                </span>
              </div>
            </div>
            <div className="quantum-card overflow-hidden md:ml-8">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 font-mono text-[11px] text-slate-400">
                <span>bell_state.py</span>
                <span className="text-emerald-300">AST allowlist</span>
              </div>
              <pre className="p-4 font-mono text-xs leading-relaxed text-slate-200">
                <span className="text-violet-400">from</span> qiskit <span className="text-violet-400">import</span> <span className="text-sky-300">QuantumCircuit</span>{"\n"}
                qc = <span className="text-sky-300">QuantumCircuit</span>(2){"\n"}
                qc.<span className="text-sky-300">h</span>(0){"\n"}
                qc.<span className="text-sky-300">cx</span>(0, 1){"\n"}
                qc.<span className="text-sky-300">measure_all</span>()
              </pre>
              <div className="flex justify-between border-t border-slate-800 px-4 py-2 font-mono text-[11px]">
                <span className="text-slate-400">→ 2 qubits · 2 gates</span>
                <span className="text-sky-300">|00⟩ 50% · |11⟩ 50%</span>
              </div>
            </div>
          </div>

          {/* 06 Learning Modules & 07 Quizzes */}
          <div className="relative grid items-center gap-6 pl-10 md:grid-cols-2 md:gap-12 md:pl-0">
            <span className="timeline-dot absolute left-2 top-6 h-2.5 w-2.5 rounded-full bg-sky-400 md:left-[calc(50%-5px)]" />
            <div className="quantum-card order-2 p-5 space-y-2 md:order-1 md:mr-8">
              <div className="flex items-center gap-2 text-xs text-amber-300">
                <Trophy className="h-4 w-4" /> Checkpoint Quizzes & Circuit Challenges
              </div>
              <p className="text-sm font-semibold text-white">
                If |ψ⟩ = (|0⟩ − |1⟩)/√2, what is P(1)?
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                <span className="rounded-lg border border-slate-800 bg-[#070d1a] px-3 py-1.5 text-slate-400">A. 0.0</span>
                <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-emerald-200">B. 0.5 ✓</span>
                <span className="rounded-lg border border-slate-800 bg-[#070d1a] px-3 py-1.5 text-slate-400">C. −0.5</span>
                <span className="rounded-lg border border-slate-800 bg-[#070d1a] px-3 py-1.5 text-slate-400">D. 1.0</span>
              </div>
            </div>
            <div className="order-1 space-y-3 md:order-2 md:pl-8">
              <span className="font-mono text-xs font-semibold text-sky-400">06–07 · MODULES & QUIZZES</span>
              <h3 className="text-2xl font-bold text-white">Find out what actually stuck</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                Work through 11 structured modules with starter circuits, then test mastery with backend-graded
                quizzes and phase-sensitive Qiskit Aer circuit challenges powering your personalized dashboard.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link href="/learn" className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300">
                  <BookOpen className="h-3.5 w-3.5" /> 11 Modules
                </Link>
                <Link href="/quizzes" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400/50">
                  Quizzes & Challenges
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Quantum + Research + Team */}
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="quantum-card p-6 space-y-3">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
            Why QLearn AI?
          </p>
          <p className="text-sm leading-relaxed text-slate-300">
            In 2019, Google&apos;s Sycamore processor completed a specialized random circuit sampling task in{" "}
            <strong className="text-white">~200 seconds</strong> vs. classical supercomputer estimates often cited
            around <strong className="text-white">~10,000 years</strong> (later classical advances narrowed this gap).
          </p>
          <p className="text-xs leading-relaxed text-slate-400">
            Built as a low-bandwidth PWA requiring zero quantum hardware or cloud credits, aligned with India&apos;s{" "}
            <span className="text-indigo-300">National Quantum Mission</span>.
          </p>
          <div className="pt-2">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-white">
              <Users className="h-4 w-4 text-sky-400" /> The Backpropagators (ID: 154581)
            </p>
            <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-300">
              {TEAM_MEMBERS.map((m) => (
                <span key={m} className="rounded-md border border-slate-800 bg-[#070d1a] px-2 py-1">{m}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="quantum-card p-6 lg:col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-sky-400" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Referred Research Foundations (SIH26140)
            </h2>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {RESEARCH_PAPERS.map((paper) => (
              <li key={paper.title} className="rounded-lg border border-slate-800/80 bg-[#070d1a] p-2.5">
                <p className="font-semibold text-slate-100">{paper.title}</p>
                <p className="mt-0.5 text-slate-400">{paper.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Hult Prize Impact & Classroom Suite */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Beyond Simulation · Real-World Impact Edition
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-white">
              Built for classrooms, rural bandwidth &amp; verified skills
            </h2>
          </div>
          <Link href="/impact" className="text-xs font-semibold text-sky-400 hover:underline">
            View Live Impact Telemetry →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: "/impact-lab",
              tag: "Applied QAOA",
              title: "Quantum for Your City",
              desc: "Optimize rural vaccine routing, solar microgrids & emergency shifts with Qiskit COBYLA vs. exact classical brute-force.",
              accent: "text-emerald-300 border-emerald-500/30",
            },
            {
              href: "/circuit-lab",
              tag: "Noise + Offline ≤4q",
              title: "Noise Lab & Offline JS",
              desc: "Inject real Aer depolarizing/readout errors online, or fall back to an honest ≤4-qubit browser engine with zero internet.",
              accent: "text-rose-300 border-rose-500/30",
            },
            {
              href: "/algorithms",
              tag: "Query Scaling",
              title: "Classical vs. Quantum Race",
              desc: "Interactive scaling arena comparing Grover & Deutsch–Jozsa oracle queries against classical baselines up to N=4096.",
              accent: "text-sky-300 border-sky-500/30",
            },
            {
              href: "/instructor",
              tag: "Faculty RBAC",
              title: "Classroom Console & Passports",
              desc: "Per-question misconception heatmaps, formula-safe CSV exports, opt-in HMAC Skill Passports & 5-language QT Mentor.",
              accent: "text-violet-300 border-violet-500/30",
            },
          ].map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className={`quantum-card flex flex-col justify-between p-5 transition hover:border-sky-400/50 ${card.accent}`}
            >
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider opacity-90">
                  {card.tag}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-white">{card.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{card.desc}</p>
              </div>
              <span className="mt-3 text-xs font-semibold text-sky-300">Open →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom Framed CTA Banner */}
      <section className="quantum-card quantum-glow flex flex-col items-center p-10 text-center space-y-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/15 text-sky-300">
          <Sparkles className="h-7 w-7" />
        </span>
        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Ready to explore quantum computing?
        </h2>
        <p className="text-sm text-slate-400">Learn it. Visualize it. Build it.</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/learn" className="cta-glow inline-flex items-center gap-2 rounded-xl bg-sky-400 px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-sky-300">
            Start Learning <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/circuit-lab" className="inline-flex items-center gap-2 rounded-xl border border-sky-500/40 bg-[#0b1324] px-6 py-2.5 text-sm font-semibold text-sky-300 hover:bg-sky-500/10">
            <Atom className="h-4 w-4" /> Open Circuit Lab
          </Link>
        </div>
      </section>
    </div>
  );
}
