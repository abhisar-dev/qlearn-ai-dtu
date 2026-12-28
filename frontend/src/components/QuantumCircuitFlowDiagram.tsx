"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type FlowMode = "bell" | "superposition" | "interference";

const MODES: Record<
  FlowMode,
  {
    label: string;
    equation: string;
    note: string;
    bars: { state: string; prob: number; color: "cyan" | "gold" }[];
    showCnot: boolean;
    showZ: boolean;
    showSecondH: boolean;
  }
> = {
  bell: {
    label: "Entanglement (Bell State)",
    equation: "|Φ⁺⟩ = (|00⟩ + |11⟩) / √2",
    note: "Hadamard puts q₀ in superposition, then CNOT links q₁ so both qubits collapse together.",
    bars: [
      { state: "|00⟩", prob: 50, color: "cyan" },
      { state: "|01⟩", prob: 0, color: "cyan" },
      { state: "|10⟩", prob: 0, color: "gold" },
      { state: "|11⟩", prob: 50, color: "gold" },
    ],
    showCnot: true,
    showZ: false,
    showSecondH: false,
  },
  superposition: {
    label: "Superposition (Hadamard)",
    equation: "|+⟩⊗|0⟩ = (|00⟩ + |10⟩) / √2",
    note: "Only q₀ enters an equal 50/50 superposition while q₁ stays deterministically at |0⟩.",
    bars: [
      { state: "|00⟩", prob: 50, color: "cyan" },
      { state: "|01⟩", prob: 0, color: "cyan" },
      { state: "|10⟩", prob: 50, color: "gold" },
      { state: "|11⟩", prob: 0, color: "gold" },
    ],
    showCnot: false,
    showZ: false,
    showSecondH: false,
  },
  interference: {
    label: "Phase Interference (H·Z·H)",
    equation: "H·Z·H|0⟩ = |1⟩",
    note: "Z flips relative phase; the second Hadamard interferes amplitudes so |00⟩ cancels to 0%.",
    bars: [
      { state: "|00⟩", prob: 0, color: "cyan" },
      { state: "|01⟩", prob: 0, color: "cyan" },
      { state: "|10⟩", prob: 100, color: "gold" },
      { state: "|11⟩", prob: 0, color: "gold" },
    ],
    showCnot: false,
    showZ: true,
    showSecondH: true,
  },
};

export default function QuantumCircuitFlowDiagram() {
  const [mode, setMode] = useState<FlowMode>("bell");
  const active = MODES[mode];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="cryo-glass flex h-full flex-col justify-between p-5"
    >
      {/* Header + Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-gold" />
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Live Quantum State Flow
            </span>
          </div>
          <h2 className="mt-1 text-base font-semibold text-ink">{active.label}</h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(MODES) as FlowMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition ${
                mode === m
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line bg-subtle text-ink-muted hover:border-line-strong hover:text-ink"
              }`}
            >
              {m === "bell" ? "H + CNOT" : m === "superposition" ? "H Gate" : "H · Z · H"}
            </button>
          ))}
        </div>
      </div>

      {/* Animated 2-Qubit Circuit Canvas */}
      <div className="relative my-5 rounded-lg border border-line bg-canvas/80 px-4 py-6">
        <div className="space-y-9">
          {/* Qubit 0 Wire */}
          <div className="relative flex items-center">
            <span className="w-14 shrink-0 font-mono text-xs text-gold">q₀ |0⟩</span>
            <div className="relative h-[2px] flex-1 bg-line-strong">
              {/* Traveling Photon Pulse on q0 */}
              <motion.div
                key={`p0-${mode}`}
                className="absolute -top-[3px] h-2 w-8 rounded-full bg-gold"
                animate={{ left: ["0%", "94%"], opacity: [0, 0.85, 0.85, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
              />
            </div>
          </div>

          {/* Qubit 1 Wire */}
          <div className="relative flex items-center">
            <span className="w-14 shrink-0 font-mono text-xs text-accent">q₁ |0⟩</span>
            <div className="relative h-[2px] flex-1 bg-line-strong">
              {/* Traveling Photon Pulse on q1 */}
              <motion.div
                key={`p1-${mode}`}
                className="absolute -top-[3px] h-2 w-8 rounded-full bg-accent"
                animate={{ left: ["0%", "94%"], opacity: [0, 0.9, 0.9, 0] }}
                transition={{ duration: 2.2, delay: 0.45, repeat: Infinity, ease: "linear" }}
              />
            </div>
          </div>
        </div>

        {/* Gate Overlay Layer */}
        <div className="pointer-events-none absolute inset-0 flex items-center pl-20 pr-8">
          <div className="relative flex w-full items-center justify-between">
            {/* Step 1: Hadamard H on q0 */}
            <motion.div
              layout
              className="flex flex-col items-center"
              style={{ marginTop: "-38px" }}
              whileHover={{ scale: 1.06 }}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-md border-2 border-accent bg-surface font-mono text-xs font-semibold text-accent shadow-sm">
                H
              </div>
            </motion.div>

            {/* Step 2: CNOT Bridge OR Z Gate */}
            <div className="relative flex h-20 w-12 items-center justify-center">
              {active.showCnot && (
                <motion.div
                  initial={{ opacity: 0, scaleY: 0.2 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  transition={{ duration: 0.35 }}
                  className="flex h-full flex-col items-center justify-between py-2"
                >
                  <div className="h-3.5 w-3.5 rounded-full border-2 border-accent bg-accent" />
                  <motion.div
                    className="w-[2px] flex-1 bg-accent"
                    animate={{ opacity: [0.45, 1, 0.45] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                  />
                  <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-accent bg-surface font-mono text-sm font-bold text-accent">
                    ⊕
                  </div>
                </motion.div>
              )}

              {active.showZ && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-gold bg-surface font-mono text-xs font-semibold text-gold shadow-[0_0_16px_rgba(245,158,11,0.25)]"
                  style={{ marginTop: "-38px" }}
                >
                  Z
                </motion.div>
              )}
            </div>

            {/* Step 3: Optional Second H */}
            <div className="flex w-10 items-center justify-center">
              {active.showSecondH && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-accent bg-surface font-mono text-xs font-semibold text-accent shadow-[0_0_16px_rgba(0,229,255,0.22)]"
                  style={{ marginTop: "-38px" }}
                >
                  H
                </motion.div>
              )}
            </div>

            {/* Measurement Readouts */}
            <div className="flex flex-col gap-3">
              <div className="flex h-7 w-9 items-center justify-center rounded border border-line-strong bg-surface-elevated font-mono text-[10px] text-ink">
                M₀
              </div>
              <div className="flex h-7 w-9 items-center justify-center rounded border border-line-strong bg-surface-elevated font-mono text-[10px] text-ink">
                M₁
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Probability Distribution + Equation */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <code className="rounded border border-line bg-code px-2 py-1 font-mono text-[11.5px] text-accent">
            {active.equation}
          </code>
          <span className="text-[11.5px] text-ink-muted">{active.note}</span>
        </div>

        <div className="grid grid-cols-4 gap-2 pt-1">
          {active.bars.map((b) => (
            <div key={b.state} className="rounded-md border border-line bg-subtle/70 p-2">
              <div className="flex items-center justify-between font-mono text-[10.5px]">
                <span className="text-ink-muted">{b.state}</span>
                <span className={b.color === "cyan" ? "text-accent" : "text-gold"}>{b.prob}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                <motion.div
                  initial={false}
                  animate={{ width: `${b.prob}%` }}
                  transition={{ type: "spring", stiffness: 160, damping: 20 }}
                  className={b.color === "cyan" ? "h-full bg-accent" : "h-full bg-gold"}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-1 text-xs">
          <span className="font-mono text-[11px] text-ink-subtle">
            Powered by Qiskit Aer 0.18.4 · Canonical Circuit IR v1
          </span>
          <Link
            href="/circuit-lab"
            className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
          >
            Build in 8-Qubit Lab <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
