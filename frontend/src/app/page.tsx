import Link from "next/link";
import {
  Atom,
  BookOpen,
  Bot,
  Code2,
  Cpu,
  GitBranch,
  PlayCircle,
  Sparkles,
  Trophy,
} from "lucide-react";

const FEATURES = [
  {
    title: "01 · Interactive Learning Modules",
    desc: "11 progressive lessons from classical bits to quantum algorithms with intuition vs. exact Dirac math and knowledge checks.",
    href: "/learn",
    icon: BookOpen,
  },
  {
    title: "02 · Visual Concept Animations",
    desc: "Step through Bloch-sphere rotations, superposition, entanglement, interference, and measurement collapse.",
    href: "/animations",
    icon: PlayCircle,
  },
  {
    title: "03 · Quantum Circuit Lab",
    desc: "Build circuits up to 8 qubits with 12 verified gates and run real Qiskit Aer statevector & shot simulations.",
    href: "/circuit-lab",
    icon: Cpu,
  },
  {
    title: "04 · Algorithm Explorer",
    desc: "Execute Deutsch-Jozsa, Bernstein-Vazirani, Grover's Search, and Quantum Teleportation against theoretical predictions.",
    href: "/algorithms",
    icon: GitBranch,
  },
  {
    title: "05 · Safe Qiskit Code Lab",
    desc: "Write Qiskit-style Python parsed safely via AST into Canonical Circuit IR — zero arbitrary execution.",
    href: "/code-lab",
    icon: Code2,
  },
  {
    title: "06 · QT AI Quantum Mentor",
    desc: "Ask questions grounded directly in your active circuit, actual Qiskit Aer results, and learner level.",
    href: "/mentor",
    icon: Bot,
  },
];

export default function HomePage() {
  return (
    <div className="space-y-14">
      <section className="quantum-card quantum-glow relative overflow-hidden p-8 sm:p-12">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-medium text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            SIH26140 · Smart Education · Team The Backpropagators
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

      <section className="quantum-card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Trophy className="h-8 w-8 text-amber-400" />
          <div>
            <h3 className="text-base font-bold text-white">Ready to test your quantum intuition?</h3>
            <p className="text-sm text-slate-400">
              Take backend-graded checkpoint quizzes and hands-on Qiskit circuit challenges.
            </p>
          </div>
        </div>
        <Link
          href="/quizzes"
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Open Quizzes & Challenges
        </Link>
      </section>
    </div>
  );
}
