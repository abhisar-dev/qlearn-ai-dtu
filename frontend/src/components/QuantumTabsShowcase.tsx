"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Code2, Cpu, GitBranch, MessageSquare, Sparkles, Trophy } from "lucide-react";
import { Tabs, TabItem } from "@/components/ui/tabs";

interface ModuleTabMeta {
  title: string;
  value: string;
  href: string;
  badge: string;
  accent: string;
  headline: string;
  description: string;
  highlights: string[];
  codePreview: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MODULE_TABS: ModuleTabMeta[] = [
  {
    title: "Circuit Lab",
    value: "circuit-lab",
    href: "/circuit-lab",
    badge: "1–8 Qubits · Qiskit Aer",
    accent: "#38BDF8",
    headline: "Visual Drag-and-Drop Quantum Circuit Lab",
    description:
      "Place H, X, Z, RX/RY/RZ, and CNOT gates onto 1–8 qubit wires. Scrub step-by-step through statevectors, Bloch spheres, and hardware noise models.",
    highlights: ["12 verified quantum gates", "Step-by-step state scrubber", "Real-hardware Noise Lab"],
    codePreview: "q0: ─[H]───●───[M]\n           │\nq1: ──────[⊕]──[M]   |Φ⁺⟩ = (|00⟩+|11⟩)/√2",
    icon: Cpu,
  },
  {
    title: "Code Lab",
    value: "code-lab",
    href: "/code-lab",
    badge: "AST-Safe Qiskit DSL",
    accent: "#A855F7",
    headline: "Write Python Qiskit, Simulate Safely",
    description:
      "Write QuantumCircuit Python in the browser. Our AST-validated parser translates whitelisted gates directly into Qiskit Aer with line-by-line QT explanations.",
    highlights: ["Zero eval/exec sandboxing", "Line-level QT error hints", "Instant circuit export"],
    codePreview: "qc = QuantumCircuit(2)\nqc.h(0)\nqc.cx(0, 1)\nqc.measure_all()  # -> 50% |00⟩, 50% |11⟩",
    icon: Code2,
  },
  {
    title: "Algorithms",
    value: "algorithms",
    href: "/algorithms",
    badge: "6 Verified Walkthroughs",
    accent: "#34D399",
    headline: "Walk Through Famous Quantum Algorithms",
    description:
      "Interactive guided walkthroughs for Deutsch–Jozsa, Grover's Search, Quantum Teleportation, Bernstein–Vazirani, QAOA MaxCut, and VQE (H₂).",
    highlights: ["Amplitude amplification", "Mid-circuit Aer if_test", "SciPy COBYLA optimizers"],
    codePreview: "Grover O(√N) · Teleportation (3q) · QAOA MaxCut\nVQE H₂ STO-3G: -1.8573 Ha ground state",
    icon: GitBranch,
  },
  {
    title: "Visual Labs",
    value: "animations",
    href: "/animations",
    badge: "9 Interactive Visuals",
    accent: "#38BDF8",
    headline: "See the Quantum Intuition Before the Maths",
    description:
      "Explore 9 interactive animations covering qubits, superposition, phase interference, entanglement, and decoherence without writing a single line of code.",
    highlights: ["Wave interference sliders", "Phase kickback visualizer", "Decoherence & T1/T2 decay"],
    codePreview: "ψ = α|0⟩ + βe^(iφ)|1⟩   |α|² + |β|² = 1\nConstructive + Destructive Amplitude Interference",
    icon: Sparkles,
  },
  {
    title: "Learn",
    value: "learn",
    href: "/learn",
    badge: "11 Structured Modules",
    accent: "#A855F7",
    headline: "Modular Quantum Curriculum & Checks",
    description:
      "11 beginner-to-advanced lessons with embedded runnable circuits and backend-graded knowledge checkpoints.",
    highlights: ["Beginner to Variational", "Inline runnable circuits", "Progress saved to profile"],
    codePreview: "01 Qubits -> 02 Superposition -> 03 Gates\n04 Entanglement -> 05 Oracles -> 06 QAOA/VQE",
    icon: BookOpen,
  },
  {
    title: "QT Mentor",
    value: "mentor",
    href: "/mentor",
    badge: "5-Language Grounded AI",
    accent: "#34D399",
    headline: "Ask QT Anything About Your Circuit",
    description:
      "Context-aware AI Quantum Mentor grounded in your actual Circuit IR, Aer statevector, and Bloch purity — available in English, Hinglish, Hindi, Bengali & Tamil.",
    highlights: ["Zero-hallucination grounding", "Detects entanglement errors", "Inline suggested circuits"],
    codePreview: "QT: Notice CNOT links q0 -> q1 after H(q0).\nPurity drops to 0.5 per qubit (maximally entangled).",
    icon: MessageSquare,
  },
  {
    title: "Quizzes",
    value: "quizzes",
    href: "/quizzes",
    badge: "Graded + Skill Passport",
    accent: "#38BDF8",
    headline: "Test Mastery & Earn Your Skill Passport",
    description:
      "Phase-sensitive circuit challenges and graded quizzes backed by an HMAC-SHA256 verifiable Skill Passport.",
    highlights: ["Phase-sensitive grading", "Instant feedback & hints", "Shareable Skill Passport"],
    codePreview: "Challenge: Build |Φ⁻⟩ = (|00⟩ - |11⟩)/√2\nStatus: Verified · HMAC-SHA256 Passport Ready",
    icon: Trophy,
  },
];

export default function QuantumTabsShowcase() {
  const tabs: TabItem[] = MODULE_TABS.map((m) => {
    const Icon = m.icon;
    return {
      title: m.title,
      value: m.value,
      content: (
        <div className="cryo-glass relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/80 px-3 py-1 font-mono text-[11px]" style={{ color: m.accent }}>
                <Icon className="h-3.5 w-3.5" />
                <span>{m.badge}</span>
              </div>
              <h3 className="text-xl font-bold text-ink md:text-2xl">{m.headline}</h3>
              <p className="max-w-2xl text-xs leading-relaxed text-ink-muted md:text-sm">
                {m.description}
              </p>
            </div>

            <Link
              href={m.href}
              className="sci-btn-primary shrink-0 px-4 py-2 text-xs"
            >
              Open {m.title} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-12">
            <div className="space-y-2 md:col-span-5">
              {m.highlights.map((h) => (
                <div
                  key={h}
                  className="flex items-center gap-2 rounded-lg border border-line bg-[#14161a]/90 px-3 py-2 text-xs text-ink"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: m.accent }} />
                  <span>{h}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-line-strong bg-[#0a0d14]/95 p-4 font-mono text-xs leading-relaxed text-ink md:col-span-7">
              <div className="mb-2 flex items-center justify-between border-b border-line pb-1.5 text-[10px] text-ink-subtle">
                <span>QLEARN_PREVIEW // {m.value.toUpperCase()}</span>
                <span style={{ color: m.accent }}>LIVE</span>
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap text-[11.5px]" style={{ color: m.accent }}>
                {m.codePreview}
              </pre>
            </div>
          </div>
        </div>
      ),
    };
  });

  return (
    <section className="space-y-3 pb-10">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">Interactive Workspace Tabs</h2>
          <p className="text-xs text-ink-muted">
            Switch any tab to bring its 3D workspace card forward
          </p>
        </div>
        <span className="font-mono text-[11px] text-ink-subtle">01 → 07</span>
      </div>

      <div className="relative flex h-[27rem] w-full flex-col items-start justify-start [perspective:1000px] md:h-[22rem]">
        <Tabs tabs={tabs} />
      </div>
    </section>
  );
}
