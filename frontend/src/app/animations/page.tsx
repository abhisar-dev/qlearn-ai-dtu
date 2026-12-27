"use client";

import { useEffect, useState } from "react";
import { Bot, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import BlochSphere3D from "@/components/BlochSphere3D";

interface AnimationStep {
  label: string;
  description: string;
  stateText: string;
  probs: { basis: string; pct: number }[];
  blochX: number;
  blochY: number;
  blochZ: number;
  blochNote: string;
  phaseDeg?: number;
}

interface AnimationItem {
  id: string;
  title: string;
  tagline: string;
  steps: AnimationStep[];
}

const ANIMATIONS: AnimationItem[] = [
  {
    id: "what-is-qubit",
    title: "What is a Qubit?",
    tagline: "A switch versus a direction",
    steps: [
      { label: "North Pole |0⟩", description: "Like a classical bit 0, a qubit initialized in |0⟩ always measures 0.", stateText: "|ψ⟩ = 1|0⟩ + 0|1⟩", probs: [{ basis: "|0⟩", pct: 100 }, { basis: "|1⟩", pct: 0 }], blochX: 0, blochY: 0, blochZ: 1, blochNote: "Pure |0⟩ at +Z" },
      { label: "Bit Flip X", description: "Applying Pauli-X rotates the state by π around the X-axis to the south pole |1⟩.", stateText: "|ψ⟩ = 0|0⟩ + 1|1⟩", probs: [{ basis: "|0⟩", pct: 0 }, { basis: "|1⟩", pct: 100 }], blochX: 0, blochY: 0, blochZ: -1, blochNote: "Pure |1⟩ at −Z" },
      { label: "Arbitrary Tilted State", description: "Unlike a classical switch, a qubit can occupy any point (x, y, z) on the unit sphere.", stateText: "|ψ⟩ = cos(π/6)|0⟩ + sin(π/6)|1⟩", probs: [{ basis: "|0⟩", pct: 75 }, { basis: "|1⟩", pct: 25 }], blochX: 0.866, blochY: 0, blochZ: 0.5, blochNote: "Tilt θ = π/3" },
    ],
  },
  {
    id: "superposition",
    title: "Superposition",
    tagline: "One state becomes two",
    steps: [
      { label: "Definite |0⟩", description: "Qubit starts at the north pole (z = +1). 100% probability of measuring 0.", stateText: "|ψ⟩ = |0⟩", probs: [{ basis: "|0⟩", pct: 100 }, { basis: "|1⟩", pct: 0 }], blochX: 0, blochY: 0, blochZ: 1, blochNote: "North pole |0⟩" },
      { label: "Mid-Rotation (Illustration)", description: "Intuitive meridian tilt toward the equator (exact H rotates π around (X+Z)/√2).", stateText: "|ψ⟩ ≈ 0.92|0⟩ + 0.38|1⟩", probs: [{ basis: "|0⟩", pct: 85 }, { basis: "|1⟩", pct: 15 }], blochX: 0.71, blochY: 0, blochZ: 0.71, blochNote: "Interpolated path" },
      { label: "Superposed |+⟩", description: "After H, amplitudes are equal (+1/√2, +1/√2): 50% |0⟩ and 50% |1⟩.", stateText: "|ψ⟩ = (|0⟩ + |1⟩)/√2", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Equator |+⟩ (+X)" },
    ],
  },
  {
    id: "entanglement",
    title: "Entanglement",
    tagline: "Two qubits, one state",
    steps: [
      { label: "Initial |00⟩", description: "Both qubits are separable pure states sitting at |0⟩.", stateText: "|ψ⟩ = |00⟩", probs: [{ basis: "|00⟩", pct: 100 }, { basis: "|11⟩", pct: 0 }], blochX: 0, blochY: 0, blochZ: 1, blochNote: "q0 pure (|r| = 1.0)" },
      { label: "Apply H(0)", description: "q0 moves to |+⟩ while q1 stays |0⟩ — still completely separable!", stateText: "|ψ⟩ = (|00⟩ + |10⟩)/√2", probs: [{ basis: "|00⟩", pct: 50 }, { basis: "|10⟩", pct: 50 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "q0 pure at +X (|r| = 1.0)" },
      { label: "Apply CNOT(0,1)", description: "q0 and q1 become entangled! Each qubit's reduced Bloch vector collapses to the centre (|r| = 0.0).", stateText: "|Φ⁺⟩ = (|00⟩ + |11⟩)/√2", probs: [{ basis: "|00⟩", pct: 50 }, { basis: "|11⟩", pct: 50 }], blochX: 0, blochY: 0, blochZ: 0, blochNote: "q0 reduced state (|r| = 0.0)" },
    ],
  },
  {
    id: "interference",
    title: "Interference",
    tagline: "Paths that cancel",
    steps: [
      { label: "Start |0⟩", description: "Single path at |0⟩ with amplitude +1.", stateText: "|ψ⟩ = |0⟩", probs: [{ basis: "|0⟩", pct: 100 }, { basis: "|1⟩", pct: 0 }], blochX: 0, blochY: 0, blochZ: 1, blochNote: "|0⟩" },
      { label: "First H", description: "Splits into two equal positive-phase paths |0⟩ and |1⟩.", stateText: "|+⟩ = (|0⟩ + |1⟩)/√2", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "|+⟩" },
      { label: "Second H", description: "The |1⟩ amplitudes (+1/2 and −1/2) cancel destructively while |0⟩ reinforces constructively!", stateText: "H|+⟩ = |0⟩", probs: [{ basis: "|0⟩", pct: 100 }, { basis: "|1⟩", pct: 0 }], blochX: 0, blochY: 0, blochZ: 1, blochNote: "Restored |0⟩" },
    ],
  },
  {
    id: "phase-flip",
    title: "Phase",
    tagline: "The invisible angle",
    steps: [
      { label: "Build |+⟩ (φ = 0)", description: "Equal Z-basis probabilities (50/50) with relative phase φ = 0.", stateText: "|ψ⟩ = (|0⟩ + e^(i0)|1⟩)/√2", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "+X equator", phaseDeg: 0 },
      { label: "Apply Z (φ = π)", description: "Z-basis probabilities look IDENTICAL (50/50), yet the hidden phase dial flipped by 180°!", stateText: "|ψ⟩ = (|0⟩ + e^(iπ)|1⟩)/√2", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: -1, blochY: 0, blochZ: 0, blochNote: "−X equator", phaseDeg: 180 },
      { label: "Reveal with H → |1⟩", description: "Applying Hadamard converts the hidden phase directly into a deterministic |1⟩ outcome!", stateText: "H|−⟩ = |1⟩", probs: [{ basis: "|0⟩", pct: 0 }, { basis: "|1⟩", pct: 100 }], blochX: 0, blochY: 0, blochZ: -1, blochNote: "South pole |1⟩", phaseDeg: 180 },
    ],
  },
  {
    id: "measurement-stats",
    title: "Measurement Statistics",
    tagline: "Why we run 1000 shots",
    steps: [
      { label: "10 Shots (Noisy)", description: "With few shots, a 50/50 |+⟩ state easily fluctuates (e.g. 70% / 30%).", stateText: "N = 10 shots (high variance)", probs: [{ basis: "|0⟩", pct: 70 }, { basis: "|1⟩", pct: 30 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Ideal state is still |+⟩" },
      { label: "100 Shots (Closer)", description: "Standard error shrinks as 1/√N — counts cluster closer to 50/50.", stateText: "N = 100 shots (σ ≈ 5%)", probs: [{ basis: "|0⟩", pct: 54 }, { basis: "|1⟩", pct: 46 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Ideal state is still |+⟩" },
      { label: "10,000 Shots (Converged)", description: "Sample frequencies closely match the exact Born-rule probabilities |α|².", stateText: "N = 10,000 shots (σ ≈ 0.5%)", probs: [{ basis: "|0⟩", pct: 50.2 }, { basis: "|1⟩", pct: 49.8 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Ideal state is still |+⟩" },
    ],
  },
  {
    id: "decoherence",
    title: "Decoherence",
    tagline: "Losing the quantum",
    steps: [
      { label: "Coherent |+⟩ (t = 0)", description: "No environmental loss yet — purity is 1.0 and vector sits on the sphere surface.", stateText: "|r| = 1.00 (pure state)", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Surface (+X, purity 1.0)" },
      { label: "Partial Dephasing (t = T₂ ln 2 ≈ 0.69 T₂)", description: "Under exponential T₂ decay |r(t)| = e⁻ᵗ/ᵀ², coherence halves at t = T₂ ln 2 (and equals e⁻¹ ≈ 0.368 at t = T₂).", stateText: "|r| = 0.50 (mixed state)", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 0.5, blochY: 0, blochZ: 0, blochNote: "Inside sphere (purity 0.625)" },
      { label: "Fully Dephased (t ≫ T₂)", description: "Relative phase information is lost completely; H can no longer interfere back to |0⟩.", stateText: "|r| = 0.00 (classical 50/50 coin)", probs: [{ basis: "|0⟩", pct: 50 }, { basis: "|1⟩", pct: 50 }], blochX: 0, blochY: 0, blochZ: 0, blochNote: "Centre (purity 0.5)" },
    ],
  },
  {
    id: "oracles",
    title: "Amplitude Amplification",
    tagline: "How Grover marks & boosts",
    steps: [
      { label: "Uniform Superposition", description: "Prepare inputs in |+⟩|+⟩ so all 4 candidates share equal +0.5 amplitude.", stateText: "0.5(|00⟩+|01⟩+|10⟩+|11⟩)", probs: [{ basis: "|00⟩", pct: 25 }, { basis: "|01⟩", pct: 25 }, { basis: "|10⟩", pct: 25 }, { basis: "|11⟩", pct: 25 }], blochX: 1, blochY: 0, blochZ: 0, blochNote: "Input qubits at |+⟩" },
      { label: "Oracle Marks |11⟩", description: "CZ flips the phase of |11⟩ from +0.5 to −0.5 without altering Z-basis probabilities yet!", stateText: "0.5(|00⟩+|01⟩+|10⟩−|11⟩)", probs: [{ basis: "|00⟩", pct: 25 }, { basis: "|01⟩", pct: 25 }, { basis: "|10⟩", pct: 25 }, { basis: "|11⟩", pct: 25 }], blochX: 0, blochY: 0, blochZ: 0, blochNote: "Phase-entangled oracle output" },
      { label: "Diffusion Amplifies |11⟩", description: "Inversion about the mean boosts |11⟩ from 25% directly to 100%.", stateText: "|ψ⟩ = |11⟩ (up to global phase)", probs: [{ basis: "|00⟩", pct: 0 }, { basis: "|01⟩", pct: 0 }, { basis: "|10⟩", pct: 0 }, { basis: "|11⟩", pct: 100 }], blochX: 0, blochY: 0, blochZ: -1, blochNote: "Solution |11⟩ found!" },
    ],
  },
  {
    id: "teleportation",
    title: "No-Cloning & Teleportation",
    tagline: "Move a state, never copy it",
    steps: [
      { label: "State Prepared on q0", description: "Alice prepares |ψ⟩ = RY(π/3)|0⟩ (75% |0⟩, 25% |1⟩) on q0 and shares Bell pair (q1, q2).", stateText: "q0 = |ψ⟩, (q1,q2) = |Φ⁺⟩", probs: [{ basis: "q2=|0⟩", pct: 50 }, { basis: "q2=|1⟩", pct: 50 }], blochX: 0.866, blochY: 0, blochZ: 0.5, blochNote: "Alice's q0 state" },
      { label: "Alice Measures (q0, q1)", description: "Alice's Bell-basis measurement destroys the original state on q0 (respecting No-Cloning) and produces 2 classical bits.", stateText: "2 classical bits sent to Bob", probs: [{ basis: "q2=|0⟩", pct: 50 }, { basis: "q2=|1⟩", pct: 50 }], blochX: 0, blochY: 0, blochZ: 0, blochNote: "Bob looks random until msg arrives" },
      { label: "Bob Applies X/Z Fix", description: "Using Alice's 2 classical bits, Bob recovers the exact pure state |ψ⟩ on q2!", stateText: "q2 = |ψ⟩ (P0=75%, P1=25%)", probs: [{ basis: "q2=|0⟩", pct: 75 }, { basis: "q2=|1⟩", pct: 25 }], blochX: 0.866, blochY: 0, blochZ: 0.5, blochNote: "Exact state on Bob's q2" },
    ],
  },
];

function PhaseDial({ degrees }: { degrees: number }) {
  const rad = (degrees * Math.PI) / 180;
  const x2 = 42 + Math.cos(rad) * 28;
  const y2 = 42 - Math.sin(rad) * 28;
  return (
    <div className="flex flex-col items-center rounded-xl border border-slate-800 bg-[#070d1a] p-3">
      <svg width="84" height="84" viewBox="0 0 84 84" aria-label={`Phase dial at ${degrees} degrees`}>
        <circle cx="42" cy="42" r="32" fill="rgba(56,189,248,0.06)" stroke="#334155" strokeWidth="1.5" />
        <line x1="42" y1="42" x2={x2} y2={y2} stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" className="transition-all duration-500" />
        <circle cx={x2} cy={y2} r="4" fill="#38bdf8" className="transition-all duration-500" />
        <circle cx="42" cy="42" r="2.5" fill="#cbd5e1" />
      </svg>
      <span className="mt-1 font-mono text-[11px] text-sky-300">Phase φ = {degrees}°</span>
    </div>
  );
}

export default function AnimationsPage() {
  const [activeId, setActiveId] = useState(ANIMATIONS[0].id);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const anim = ANIMATIONS.find((a) => a.id === activeId) || ANIMATIONS[0];
  const step = anim.steps[stepIdx] || anim.steps[0];
  const mag = Math.sqrt(step.blochX ** 2 + step.blochY ** 2 + step.blochZ ** 2);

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

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
          ANIMATIONS
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
          See the idea before the maths
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          9 short interactive pieces — click any concept card below to drive it step by step.
        </p>
      </div>

      {/* Focused Stage Card */}
      <div className="quantum-card quantum-glow p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <span className="font-mono text-[11px] uppercase text-sky-400">Interactive Concept Stage</span>
            <h2 className="text-xl font-bold text-white">{anim.title}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {anim.steps.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx(idx);
                }}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  idx === stepIdx
                    ? "border-sky-400 bg-sky-400/20 text-sky-200"
                    : "border-slate-800 bg-[#070d1a] text-slate-400 hover:border-slate-600"
                }`}
              >
                {idx + 1}. {s.label.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid items-center gap-6 md:grid-cols-2">
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="flex items-center justify-center gap-4">
              <BlochSphere3D
                x={step.blochX}
                y={step.blochY}
                z={step.blochZ}
                radius={mag}
                size={210}
                interactive
                showReset
                label={`Bloch sphere illustration: ${step.blochNote}`}
              />
              {step.phaseDeg !== undefined && <PhaseDial degrees={step.phaseDeg} />}
            </div>
            <p className="font-mono text-xs font-semibold text-sky-300">{step.stateText}</p>
            <p className="text-[11px] text-slate-400">
              {step.blochNote} · |r| = {mag.toFixed(2)}
            </p>
          </div>

          <div className="flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="font-mono text-xs text-indigo-300">
                Step {stepIdx + 1} of {anim.steps.length} — {step.label}
              </span>
              <div className="space-y-2 pt-1">
                {step.probs.map((p) => (
                  <div key={p.basis} className="space-y-1">
                    <div className="flex justify-between font-mono text-xs text-slate-300">
                      <span>{p.basis}</span>
                      <span>{p.pct}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-all duration-500"
                        style={{ width: `${p.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-sky-500/20 bg-[#070d1a] p-3.5 text-xs text-slate-300">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
                <Bot className="h-4 w-4" />
              </span>
              <p className="leading-relaxed">
                <strong className="text-sky-300">QT Narration:</strong> {step.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  if (stepIdx >= anim.steps.length - 1) setStepIdx(0);
                  setPlaying(!playing);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? "Pause" : "Play"}
              </button>
              <button
                onClick={() => {
                  setPlaying(false);
                  setStepIdx((prev) => (prev + 1) % anim.steps.length);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400/50"
              >
                <SkipForward className="h-3.5 w-3.5" /> Next Step
              </button>
              <button
                onClick={() => {
                  setPlaying(false);
                  setStepIdx(0);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400/50"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Concept Grid matching reference /animations */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ANIMATIONS.map((a, i) => {
          const active = a.id === activeId;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setActiveId(a.id);
                setStepIdx(0);
                setPlaying(false);
              }}
              className={`quantum-card quantum-card-hover flex flex-col items-start gap-2 p-5 text-left ${
                active ? "border-sky-400/60 ring-1 ring-sky-400/30" : ""
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-300">
                  <Play className="h-3.5 w-3.5" />
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {String(i + 1).padStart(2, "0")} / 09
                </span>
              </div>
              <h3 className="text-base font-bold text-white">{a.title}</h3>
              <p className="text-xs font-medium text-sky-300">{a.tagline}</p>
              <span className="mt-1 text-[11px] text-slate-400">
                {active ? "Viewing above" : "Open animation →"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
