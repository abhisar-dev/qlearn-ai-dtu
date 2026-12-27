"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";

interface AnimStep {
  label: string;
  stateFormula: string;
  p0: number;
  p1: number;
  blochX: number;
  blochZ: number;
  note: string;
}

interface ConceptAnim {
  id: string;
  title: string;
  subtitle: string;
  steps: AnimStep[];
}

const ANIMATIONS: ConceptAnim[] = [
  {
    id: "superposition",
    title: "Superposition via Hadamard (H)",
    subtitle: "Watch |0⟩ rotate from the North Pole onto the equator |+⟩.",
    steps: [
      { label: "Initial |0⟩", stateFormula: "|ψ⟩ = 1.00|0⟩ + 0.00|1⟩", p0: 100, p1: 0, blochX: 0, blochZ: 1, note: "Definite classical-like basis state |0⟩." },
      { label: "Halfway Rotation", stateFormula: "|ψ⟩ = 0.92|0⟩ + 0.38|1⟩", p0: 85, p1: 15, blochX: 0.71, blochZ: 0.71, note: "Coherent amplitude flows smoothly into |1⟩." },
      { label: "Final |+⟩ = H|0⟩", stateFormula: "|ψ⟩ = 0.71|0⟩ + 0.71|1⟩", p0: 50, p1: 50, blochX: 1, blochZ: 0, note: "Equal 50/50 superposition with zero relative phase." },
    ],
  },
  {
    id: "interference",
    title: "Quantum Interference (H · H = I)",
    subtitle: "Amplitudes for |1⟩ have opposite signs (+0.5 and −0.5) and cancel.",
    steps: [
      { label: "Start |0⟩", stateFormula: "|ψ⟩ = |0⟩", p0: 100, p1: 0, blochX: 0, blochZ: 1, note: "Qubit begins at the north pole." },
      { label: "After First H", stateFormula: "|+⟩ = (|0⟩ + |1⟩)/√2", p0: 50, p1: 50, blochX: 1, blochZ: 0, note: "Equal superposition — NOT measured yet!" },
      { label: "After Second H", stateFormula: "0.5(|0⟩+|1⟩) + 0.5(|0⟩−|1⟩) = |0⟩", p0: 100, p1: 0, blochX: 0, blochZ: 1, note: "Constructive interference restores |0⟩ with 100% probability." },
    ],
  },
  {
    id: "phase-flip",
    title: "Relative Phase & Z Gate (H → Z → H)",
    subtitle: "Z flips the sign of |1⟩ without changing Z-basis probabilities — until H reveals it!",
    steps: [
      { label: "After H", stateFormula: "|+⟩ = (|0⟩ + |1⟩)/√2", p0: 50, p1: 50, blochX: 1, blochZ: 0, note: "Bloch vector points along +X." },
      { label: "After Z", stateFormula: "|−⟩ = (|0⟩ − |1⟩)/√2", p0: 50, p1: 50, blochX: -1, blochZ: 0, note: "Probabilities still 50/50, but Bloch vector flipped to −X!" },
      { label: "After Second H", stateFormula: "H|−⟩ = |1⟩", p0: 0, p1: 100, blochX: 0, blochZ: -1, note: "Relative phase turns into deterministic |1⟩!" },
    ],
  },
  {
    id: "entanglement",
    title: "Entanglement (Bell State |Φ+⟩)",
    subtitle: "CNOT links q1 to q0 so neither qubit has an independent pure state.",
    steps: [
      { label: "Initial |00⟩", stateFormula: "|ψ⟩ = |00⟩", p0: 100, p1: 0, blochX: 0, blochZ: 1, note: "Separable product state |0⟩ ⊗ |0⟩." },
      { label: "Apply H(q0)", stateFormula: "(|00⟩ + |10⟩)/√2", p0: 50, p1: 50, blochX: 1, blochZ: 0, note: "Still separable: |+⟩ ⊗ |0⟩." },
      { label: "Apply CNOT(0,1)", stateFormula: "(|00⟩ + |11⟩)/√2", p0: 50, p1: 50, blochX: 0, blochZ: 0, note: "Maximally entangled! Single-qubit reduced Bloch vector shrinks to (0, 0, 0)." },
    ],
  },
];

export default function AnimationsPage() {
  const [activeId, setActiveId] = useState(ANIMATIONS[0].id);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const anim = ANIMATIONS.find((a) => a.id === activeId) || ANIMATIONS[0];
  const step = anim.steps[stepIdx] || anim.steps[0];

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % anim.steps.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [playing, anim.steps.length]);

  const cx = 90;
  const cy = 90;
  const r = 64;
  const px = cx + step.blochX * r * 0.85;
  const py = cy - step.blochZ * r * 0.9;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Interactive Quantum Animations</h1>
        <p className="mt-1 text-sm text-slate-400">
          See the geometry before the algebra. Step through or play mathematically faithful Bloch-sphere and amplitude transitions.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {ANIMATIONS.map((a) => (
          <button
            key={a.id}
            onClick={() => {
              setActiveId(a.id);
              setStepIdx(0);
              setPlaying(false);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              a.id === activeId
                ? "bg-cyan-500 text-slate-950"
                : "border border-slate-700 bg-[#0d152c] text-slate-300 hover:border-cyan-400/50"
            }`}
          >
            {a.title}
          </button>
        ))}
      </div>

      <div className="quantum-card grid gap-6 p-6 md:grid-cols-2">
        <div className="flex flex-col items-center justify-center rounded-xl border border-indigo-900/60 bg-[#080f24] p-6">
          <svg width="180" height="180" viewBox="0 0 180 180">
            <circle cx={cx} cy={cy} r={r} fill="rgba(34,211,238,0.06)" stroke="#334155" strokeWidth="1.5" />
            <ellipse cx={cx} cy={cy} rx={r} ry={20} fill="none" stroke="#334155" strokeDasharray="4 4" />
            <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke="#334155" />
            <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke="#334155" />
            <text x={cx - 8} y={18} fill="#94a3b8" fontSize="11">|0⟩</text>
            <text x={cx - 8} y={172} fill="#94a3b8" fontSize="11">|1⟩</text>
            <text x={cx + r + 5} y={cy + 4} fill="#94a3b8" fontSize="10">|+⟩</text>
            <text x={4} y={cy + 4} fill="#94a3b8" fontSize="10">|−⟩</text>
            <line x1={cx} y1={cy} x2={px} y2={py} stroke="#22d3ee" strokeWidth="3" className="transition-all duration-500" />
            <circle cx={px} cy={py} r={6} fill="#22d3ee" className="transition-all duration-500" />
          </svg>
          <p className="mt-3 font-mono text-xs text-cyan-300">{step.stateFormula}</p>
        </div>

        <div className="flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <span className="rounded bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
              Step {stepIdx + 1} of {anim.steps.length}: {step.label}
            </span>
            <h2 className="text-xl font-bold text-white">{anim.title}</h2>
            <p className="text-sm text-slate-300">{step.note}</p>

            <div className="space-y-2 pt-2">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-mono text-cyan-300">P(|0⟩ / |00⟩)</span>
                  <span>{step.p0}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full bg-cyan-400 transition-all duration-500" style={{ width: `${step.p0}%` }} />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-mono text-violet-300">P(|1⟩ / |11⟩)</span>
                  <span>{step.p1}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full bg-violet-500 transition-all duration-500" style={{ width: `${step.p1}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              onClick={() => setPlaying(!playing)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? "Pause" : "Play"}
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setStepIdx((prev) => (prev + 1) % anim.steps.length);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200"
            >
              <SkipForward className="h-3.5 w-3.5" /> Next Step
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
