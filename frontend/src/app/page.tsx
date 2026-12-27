import Link from "next/link";
import {
  Atom,
  BookOpen,
  Bot,
  Code2,
  Cpu,
  GitBranch,
  GraduationCap,
  PlayCircle,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";

const FEATURES = [
  {
    title: "01 · Interactive Learning Modules",
    desc: "11 progressive lessons from classical bits to quantum algorithms with intuition vs. exact Dirac math and backend-graded knowledge checks.",
    href: "/learn",
    icon: BookOpen,
  },
  {
    title: "02 · Visual Concept Animations",
    desc: "9 interactive step-by-step pieces covering qubits, superposition, entanglement, interference, phase, measurement statistics, decoherence, oracles, and teleportation.",
    href: "/animations",
    icon: PlayCircle,
  },
  {
    title: "03 · Quantum Circuit Lab",
    desc: "Drag-and-drop circuits up to 8 qubits with 12 verified gates, step-by-step state snapshots, Bloch spheres, IR JSON import/export, and Qiskit Aer simulation.",
    href: "/circuit-lab",
    icon: Cpu,
  },
  {
    title: "04 · Algorithm Explorer",
    desc: "Execute all 5 proposal algorithms — Deutsch-Jozsa, Grover's Search, Quantum Teleportation, QAOA, and VQE — plus Bernstein-Vazirani with graded checkpoints and live optimizers.",
    href: "/algorithms",
    icon: GitBranch,
  },
  {
    title: "05 · Safe Qiskit Code Lab",
    desc: "Write Qiskit-style Python parsed safely via AST into Canonical Circuit IR — zero arbitrary execution, with line-numbered QT diagnostics.",
    href: "/code-lab",
    icon: Code2,
  },
  {
    title: "06 · QT AI Quantum Mentor",
    desc: "Ask questions grounded directly in your active circuit, actual Qiskit Aer results, reduced Bloch purity, and learner level — complete with runnable suggested circuits.",
    href: "/mentor",
    icon: Bot,
  },
];

const RESEARCH_PAPERS = [
  {
    title: "The Quantum Education Ecosystem: A Review of Global Initiatives, Methods, and Challenges",
    note: "Metwalli et al. (arXiv / Semantic Scholar) — informs our modular non-linear progression path.",
  },
  {
    title: "QubitLens: An Interactive Learning Tool for Quantum State Tomography",
    note: "arXiv — inspires Bloch-sphere & fidelity comparisons between ideal and sampled states.",
  },
  {
    title: "Investigating Immersive Virtual Reality as an Educational Tool for Quantum Computing",
    note: "Quantum HCI literature — guides our spatial single-qubit Bloch visualizations.",
  },
  {
    title: "Generating In-Context, Personalized Feedback for Intelligent Tutors with Large Language Models",
    note: "Reddig, Arora & MacLellan (IJAIED) — motivates QT's strict grounding and safety guardrails.",
  },
  {
    title: "Exploring the Mechanisms of Qubit Representations and Introducing a New Category System for Visual Representations",
    note: "Qerimi et al. (EPJ Quantum Technology) — informs multi-representation clarity (circuits, histograms, Bloch, amplitudes).",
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

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="quantum-card quantum-glow relative overflow-hidden p-8 sm:p-12">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-medium text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            SIH26140 · Smart Education · Software · Team ID 154581 · The Backpropagators
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Ready to explore{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
              quantum computing?
            </span>
          </h1>
          <p className="text-lg leading-relaxed text-slate-300">
            Learn quantum concepts visually, build real circuits up to 8 qubits, simulate on Qiskit Aer without
            quantum hardware, and understand every amplitude and histogram with QT, your context-grounded AI Quantum Mentor.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:opacity-90"
            >
              <BookOpen className="h-4 w-4" />
              Start Learning
            </Link>
            <Link
              href="/circuit-lab"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-6 py-3 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              <Atom className="h-4 w-4" />
              Open Circuit Lab
            </Link>
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-200 hover:border-slate-500"
            >
              Sign In / Create Account
            </Link>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-indigo-900/60 bg-[#0a1228] px-6 py-5">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-cyan-400">
          Core Learning Loop
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm font-semibold text-slate-200 sm:gap-4">
          {["LEARN", "BUILD", "SIMULATE", "VISUALIZE", "ASK QT", "IMPROVE"].map((step, i) => (
            <span key={step} className="flex items-center gap-2 sm:gap-4">
              <span className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-indigo-200">
                {step}
              </span>
              {i < 5 && <span className="text-cyan-400">→</span>}
            </span>
          ))}
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <Link
              key={f.title}
              href={f.href}
              className="quantum-card group flex flex-col justify-between p-6 transition hover:border-cyan-400/50"
            >
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-cyan-300 group-hover:bg-cyan-500/20">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-bold text-white">{f.title}</h2>
                <p className="text-sm leading-relaxed text-slate-400">{f.desc}</p>
              </div>
              <span className="mt-5 text-xs font-semibold text-cyan-400 group-hover:underline">
                Explore module →
              </span>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <div className="quantum-card p-6 space-y-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-300">
            Why Quantum Learning Matters
          </h3>
          <p className="text-sm leading-relaxed text-slate-300">
            In 2019, Google&apos;s Sycamore processor completed a specialized random circuit sampling task in{" "}
            <strong className="text-white">~200 seconds</strong>, compared with classical supercomputer estimates often
            cited around <strong className="text-white">~10,000 years</strong> (later classical advances narrowed this gap).
          </p>
          <p className="text-xs leading-relaxed text-slate-400">
            Built as a low-bandwidth Progressive Web App requiring zero quantum hardware or cloud credits, QLearn AI
            helps Tier-2/Tier-3 college students build practical skills aligned with India&apos;s{" "}
            <span className="text-indigo-300">National Quantum Mission</span>.
          </p>
        </div>

        <div className="quantum-card flex flex-col justify-between gap-4 p-6">
          <div className="flex items-start gap-3">
            <Trophy className="mt-0.5 h-7 w-7 shrink-0 text-amber-400" />
            <div>
              <h3 className="text-base font-bold text-white">Ready to test your quantum intuition?</h3>
              <p className="mt-1 text-sm text-slate-400">
                Take backend-graded checkpoint quizzes and hands-on Qiskit circuit challenges (including phase-sensitive entanglement checks).
              </p>
            </div>
          </div>
          <Link
            href="/quizzes"
            className="w-fit rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Open Quizzes & Challenges
          </Link>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <div className="quantum-card p-6 lg:col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-cyan-300" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Referred Research Foundations (SIH26140 Proposal)
            </h2>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-300">
            {RESEARCH_PAPERS.map((paper) => (
              <li key={paper.title} className="rounded-lg border border-slate-800/80 bg-[#080f24] p-2.5">
                <p className="font-semibold text-slate-100">{paper.title}</p>
                <p className="mt-0.5 text-slate-400">{paper.note}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="quantum-card p-6">
          <div className="mb-3 flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-300" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Team The Backpropagators
            </h2>
          </div>
          <p className="mb-3 font-mono text-[11px] text-cyan-300">
            PS ID: SIH26140 · Team ID: 154581
          </p>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {TEAM_MEMBERS.map((member) => (
              <li key={member} className="rounded-md bg-[#080f24] px-3 py-1.5">
                {member}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
