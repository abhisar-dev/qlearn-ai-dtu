"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";

interface AnimationStep {
  label: string;
  description: string;
  stateText: string;
  probs: { basis: string; pct: number }[];
  blochX: number;
  blochY: number;
  blochZ: number;
  blochNote: string;
}

interface AnimationItem {
  id: string;
  title: string;
  subtitle: string;
  steps: AnimationStep[];
}

const ANIMATIONS: AnimationItem[] = [
  {
    id: "what-is-qubit",
    title: "1. What is a Qubit?",
    subtitle: "Comparing a classical 0/1 switch against a unit vector on the Bloch sphere.",
    steps: [
      { label: "North Pole |0⟩", description: "Like a classical bit 0, a qubit initialized in |0⟩ always measures 0.", stateText: "|ψ⟩ = 1|0⟩ + 0|1⟩", probs: [{ basis: "|0⟩", pct: 100 }, { basis: "|1⟩", pct: 0 }], blochX: 0, blochY: 0, blochZ: 1, blochNote: "Pure |0⟩ at +Z" },
      { label: "Bit Flip X", description: "Applying Pauli-X rotates the state by π around the X-axis to the south pole |1⟩.", stateText: "|ψ⟩ = 0|0⟩ + 1|1⟩", probs: [{ basis: "|0⟩", pct: 0 }, { basis: "|1⟩", pct: 100 }], blochX: 0, blochY: 0, blochZ: -1, blochNote: "Pure |1⟩ at −Z" },
      { label: "Arbitrary Tilted State", description: "Unlike a classical switch, a qubit can occupy any point (x, y, z) on the unit sphere.", stateText: "|ψ⟩ = cos(π/6)|0⟩ + sin(π/6)|1⟩", probs: [{ basis: "|0⟩", pct: 75 }, { basis: "|1⟩", pct: 25 }], blochX: 0.866, blochY: 0, blochZ: 0.5, blochNote: "Tilt θ = π/3" },
    ],
  },
  {
    id: "superposition",
    title: "2. Superposition (Hadamard)",
    subtitle: "Visualizing how H maps basis state |0⟩ onto the equator state |+⟩.",
    steps: [
      { label: "Initial |0⟩", description: "Qubit starts at the north pole (z = +1). 100% probability of measuring 0.", stateText: "|ψ⟩ = |0⟩", probs: [{ basis: "|0⟩", pct: 100 }, { basis: "|1⟩", pct: 0 }], blochX: 0, blochY: 0, blochZ: 1, blochNote: "North pole |0⟩" },
      { label: "Mid-Rotation (Illustration)", description: "Intuitive interpolation along the X–Z meridian toward the equator (exact H rotates π around (X+Z)/√2).", stateText: "|ψ⟩ ≈ 0.92|0⟩ + 0.38|1⟩", probs: [{ basis: "|0⟩", pct: 85 }, { basis: "|1⟩", pct: 15 }], blochX: 0.71, blochY: 0, blochZ: 0.71, blochNote: "Interpolated path" },
      { label: "Equal Superposition |+⟩", description: "After H, amplitudes are equal in magnitude (+1/√2, +1/√2): 50% |0⟩, 50% |1⟩.", stateText: "|ψ⟩ = (|0⟩ + |1⟩)/√2", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Equator |+⟩ (+X)" },
    ],
  },
  {
    id: "entanglement",
    title: "3. Entanglement (Bell Pair)",
    subtitle: "How CNOT correlates two qubits so neither has an independent pure Bloch state.",
    steps: [
      { label: "Initial |00⟩", description: "Both qubits are separable pure states sitting at |0⟩.", stateText: "|ψ⟩ = |00⟩", probs: [{ basis: "|00⟩", pct: 100 }, { basis: "|11⟩", pct: 0 }], blochX: 0, blochY: 0, blochZ: 1, blochNote: "q0 pure (|r| = 1.0)" },
      { label: "Apply H(0)", description: "q0 moves to |+⟩ while q1 stays |0⟩ — still completely separable!", stateText: "|ψ⟩ = (|00⟩ + |10⟩)/√2", probs: [{ basis: "|00⟩", pct: 50 }, { basis: "|10⟩", pct: 50 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "q0 pure at +X (|r| = 1.0)" },
      { label: "Apply CNOT(0,1)", description: "q0 and q1 become entangled! Each qubit's reduced Bloch vector collapses to the center (|r| = 0.0).", stateText: "|Φ⁺⟩ = (|00⟩ + |11⟩)/√2", probs: [{ basis: "|00⟩", pct: 50 }, { basis: "|11⟩", pct: 50 }], blochX: 0, blochY: 0, blochZ: 0, blochNote: "q0 reduced state (|r| = 0.0)" },
    ],
  },
  {
    id: "interference",
    title: "4. Interference (H · H = I)",
    subtitle: "Why applying Hadamard twice deterministically restores |0⟩ instead of random noise.",
    steps: [
      { label: "Start |0⟩", description: "Single path at |0⟩ with amplitude +1.", stateText: "|ψ⟩ = |0⟩", probs: [{ basis: "|0⟩", pct: 100 }, { basis: "|1⟩", pct: 0 }], blochX: 0, blochY: 0, blochZ: 1, blochNote: "|0⟩" },
      { label: "First H", description: "Splits into two equal positive-phase paths |0⟩ and |1⟩.", stateText: "|+⟩ = (|0⟩ + |1⟩)/√2", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "|+⟩" },
      { label: "Second H", description: "The |1⟩ amplitudes (+1/2 and −1/2) cancel destructively while |0⟩ reinforces constructively!", stateText: "H|+⟩ = |0⟩", probs: [{ basis: "|0⟩", pct: 100 }, { basis: "|1⟩", pct: 0 }], blochX: 0, blochY: 0, blochZ: 1, blochNote: "Restored |0⟩" },
    ],
  },
  {
    id: "phase-flip",
    title: "5. Relative Phase (H–Z–H)",
    subtitle: "A hidden phase flip on the equator turns into a visible bit flip after Hadamard.",
    steps: [
      { label: "H(0) → |+⟩", description: "Positive relative phase between |0⟩ and |1⟩.", stateText: "|+⟩ = (|0⟩ + |1⟩)/√2", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "+X equator" },
      { label: "Z(0) → |−⟩", description: "Same Z-basis probabilities (50/50), yet the qubit rotated π around Z to |−⟩!", stateText: "|−⟩ = (|0⟩ − |1⟩)/√2", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: -1, blochY: 0, blochZ: 0, blochNote: "−X equator" },
      { label: "H(0) → |1⟩", description: "Phase converts directly into a deterministic |1⟩ measurement outcome.", stateText: "H|−⟩ = |1⟩", probs: [{ basis: "|0⟩", pct: 0 }, { basis: "|1⟩", pct: 100 }], blochX: 0, blochY: 0, blochZ: -1, blochNote: "South pole |1⟩" },
    ],
  },
  {
    id: "measurement-stats",
    title: "6. Measurement Statistics",
    subtitle: "Finite-shot sampling converges toward ideal Born-rule probabilities as shots grow.",
    steps: [
      { label: "10 Shots (Noisy)", description: "With few shots, a 50/50 |+⟩ state easily fluctuates (e.g. 70% / 30%).", stateText: "N = 10 shots (high variance)", probs: [{ basis: "|0⟩", pct: 70 }, { basis: "|1⟩", pct: 30 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Ideal state is still |+⟩" },
      { label: "100 Shots (Closer)", description: "Standard error shrinks as 1/√N — counts cluster closer to 50/50.", stateText: "N = 100 shots (σ ≈ 5%)", probs: [{ basis: "|0⟩", pct: 54 }, { basis: "|1⟩", pct: 46 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Ideal state is still |+⟩" },
      { label: "10,000 Shots (Converged)", description: "Sample frequencies closely approximate the exact Born-rule probabilities |α|².", stateText: "N = 10,000 shots (σ ≈ 0.5%)", probs: [{ basis: "|0⟩", pct: 50.2 }, { basis: "|1⟩", pct: 49.8 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Ideal state is still |+⟩" },
    ],
  },
  {
    id: "decoherence",
    title: "7. Decoherence (T₂ Phase Decay)",
    subtitle: "Environmental noise erodes phase coherence, shrinking the Bloch vector inside the sphere.",
    steps: [
      { label: "Coherent |+⟩ (t = 0)", description: "No environmental loss yet — purity is 1.0 and vector sits on the sphere surface.", stateText: "|r| = 1.00 (pure state)", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Surface (+X, purity 1.0)" },
      { label: "Partial Dephasing (t = T₂ ln 2 ≈ 0.69 T₂)", description: "Under exponential T₂ decay |r(t)| = e⁻ᵗ/ᵀ², coherence halves at t = T₂ ln 2 (and equals e⁻¹ ≈ 0.368 at t = T₂).", stateText: "|r| = 0.50 (mixed state)", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 0.5, blochY: 0, blochZ: 0, blochNote: "Inside sphere (purity 0.625)" },
      { label: "Fully Dephased (t ≫ T₂)", description: "Relative phase information is lost completely; H can no longer interfere back to |0⟩.", stateText: "|r| = 0.00 (classical 50/50 coin)", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 0, blochY: 0, blochZ: 0, blochNote: "Center (purity 0.5)" },
    ],
  },
  {
    id: "oracles",
    title: "8. Phase-Marking Oracles (Grover)",
    subtitle: "How Grover's oracle tags the target state in complex phase before diffusion amplifies it.",
    steps: [
      { label: "Uniform Superposition", description: "Prepare inputs in |+⟩|+⟩ so all 4 candidates share equal +0.5 amplitude.", stateText: "0.5(|00⟩+|01⟩+|10⟩+|11⟩)", probs: [{ basis: "|00⟩", pct: 25 }, { basis: "|01⟩", pct: 25 }, { basis: "|10⟩", pct: 25 }, { basis: "|11⟩", pct: 25 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Input qubits at |+⟩" },
      { label: "Oracle Marks |11⟩", description: "CZ flips the phase of |11⟩ from +0.5 to −0.5 without altering Z-basis probabilities yet!", stateText: "0.5(|00⟩+|01⟩+|10⟩−|11⟩)", probs: [{ basis: "|00⟩", pct: 25 }, { basis: "|01⟩", pct: 25 }, { basis: "|10⟩", pct: 25 }, { basis: "|11⟩", pct: 25 }], blochX: 0, blochY: 0, blochZ: 0, blochNote: "Phase-entangled oracle output" },
      { label: "Diffusion Amplifies |11⟩", description: "Inversion about the mean boosts |11⟩ from 25% directly to 100%.", stateText: "|ψ⟩ = |11⟩ (up to global phase)", probs: [{ basis: "|00⟩", pct: 0 }, { basis: "|01⟩", pct: 0 }, { basis: "|10⟩", pct: 0 }, { basis: "|11⟩", pct: 100 }], blochX: 0, blochY: 0, blochZ: -1, blochNote: "Solution |11⟩ found!" },
    ],
  },
  {
    id: "teleportation",
    title: "9. Teleportation & No-Cloning",
    subtitle: "Moving a quantum state across distance via entanglement and 2 classical bits.",
    steps: [
      { label: "State Prepared on q0", description: "Alice prepares |ψ⟩ = RY(π/3)|0⟩ (75% |0⟩, 25% |1⟩) on q0 and shares Bell pair (q1, q2).", stateText: "q0 = |ψ⟩, (q1,q2) = |Φ⁺⟩", probs: [{ basis: "q2=|0⟩", pct: 50 }, { basis: "q2=|1⟩", pct: 50 }], blochX: 0.866, blochY: 0, blochZ: 0.5, blochNote: "Alice's q0 state" },
      { label: "Alice Measures (q0, q1)", description: "Alice's Bell-basis measurement destroys the original state on q0 (respecting No-Cloning) and produces 2 classical bits.", stateText: "2 classical bits sent to Bob", probs: [{ basis: "q2=|0⟩", pct: 50 }, { basis: "q2=|1⟩", pct: 50 }], blochX: 0, blochY: 0, blochZ: 0, blochNote: "Bob looks random until msg arrives" },
      { label: "Bob Applies X/Z Fix", description: "Using Alice's 2 classical bits, Bob recovers the exact pure state |ψ⟩ on q2!", stateText: "q2 = |ψ⟩ (P0=75%, P1=25%)", probs: [{ basis: "q2=|0⟩", pct: 75 }, { basis: "q2=|1⟩", pct: 25 }], blochX: 0.866, blochY: 0, blochZ: 0.5, blochNote: "Exact state on Bob's q2" },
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
      setStepIdx((prev) => {
        if (prev + 1 >= anim.steps.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(timer);
  }, [playing, anim.steps.length]);

  const cx = 100;
  const cy = 100;
  const r = 68;
  const px = cx + (step.blochY * 0.86 - step.blochX * 0.45) * r;
  const py = cy + (-step.blochZ * 0.92 + step.blochX * 0.25) * r;
  const mag = Math.sqrt(step.blochX ** 2 + step.blochY ** 2 + step.blochZ ** 2);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Interactive Concept Animations (9 Pieces)</h1>
        <p className="mt-1 text-sm text-slate-400">
          See the idea before the math: 9 short visual walkthroughs covering qubits, superposition, entanglement, interference, phase, measurement statistics, decoherence, oracles, and teleportation.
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
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              a.id === activeId
                ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                : "border-slate-800 bg-[#0d152c] text-slate-300 hover:border-slate-600"
            }`}
          >
            {a.title}
          </button>
        ))}
      </div>

      <div className="quantum-card grid gap-6 p-6 md:grid-cols-2">
        <div className="flex flex-col items-center justify-center">
          <svg width="210" height="210" viewBox="0 0 200 200" aria-label={`Bloch sphere illustration: ${step.blochNote}`}>
            <circle cx={cx} cy={cy} r={r} fill="rgba(34,211,238,0.06)" stroke="#334155" strokeWidth="1.5" />
            <ellipse cx={cx} cy={cy} rx={r} ry={22} fill="none" stroke="#334155" strokeDasharray="4 4" />
            <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke="#475569" />
            <line x1={cx - r * 0.86} y1={cy} x2={cx + r * 0.86} y2={cy} stroke="#334155" strokeDasharray="3 3" />
            <line x1={cx + r * 0.45} y1={cy - r * 0.25} x2={cx - r * 0.45} y2={cy + r * 0.25} stroke="#334155" strokeDasharray="3 3" />
            <text x={cx - 10} y={20} fill="#94a3b8" fontSize="12">|0⟩</text>
            <text x={cx - 10} y={188} fill="#94a3b8" fontSize="12">|1⟩</text>
            <text x={cx - r - 24} y={cy + 20} fill="#64748b" fontSize="10">|+⟩</text>
            <text x={cx + r + 5} y={cy + 4} fill="#64748b" fontSize="10">+Y</text>
            <line x1={cx} y1={cy} x2={px} y2={py} stroke="#22d3ee" strokeWidth="3.5" className="transition-all duration-500" />
            <circle cx={px} cy={py} r="6.5" fill="#22d3ee" className="transition-all duration-500" />
          </svg>
          <p className="mt-1 font-mono text-xs text-cyan-300">{step.stateText}</p>
          <p className="text-[11px] text-slate-400">
            {step.blochNote} · |r| = {mag.toFixed(2)}
          </p>
        </div>

        <div className="flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <span className="font-mono text-xs text-indigo-300">
              Step {stepIdx + 1} of {anim.steps.length} — {step.label}
            </span>
            <h2 className="text-xl font-bold text-white">{anim.title}</h2>
            <p className="text-sm leading-relaxed text-slate-300">{step.description}</p>

            <div className="space-y-2 pt-2">
              {step.probs.map((p) => (
                <div key={p.basis} className="space-y-1">
                  <div className="flex justify-between font-mono text-xs text-slate-300">
                    <span>{p.basis}</span>
                    <span>{p.pct}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-500"
                      style={{ width: `${p.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                if (stepIdx >= anim.steps.length - 1) setStepIdx(0);
                setPlaying(!playing);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? "Pause" : "Play"}
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setStepIdx((prev) => (prev + 1) % anim.steps.length);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
            >
              <SkipForward className="h-3.5 w-3.5" /> Next Step
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            Educational conceptual animations (deterministic visual guide — run live circuits in Circuit Lab for Qiskit Aer sampling).
          </p>
        </div>
      </div>
    </div>
  );
}
