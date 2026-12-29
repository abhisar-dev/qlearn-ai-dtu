"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Play, Pause } from "lucide-react";

function WaveInterferenceDiagram() {
  const [phaseDeg, setPhaseDeg] = useState(45);
  const phaseRad = (phaseDeg * Math.PI) / 180;
  const interferenceRatio = Math.cos(phaseRad / 2); // 1 at 0 deg, 0 at 180 deg
  const prob0 = Math.round(Math.pow(Math.cos(phaseRad / 2), 2) * 100);
  const prob1 = 100 - prob0;

  const buildWavePath = (amp: number, shift: number, yCenter: number) => {
    const pts: string[] = [];
    for (let x = 0; x <= 280; x += 6) {
      const y = yCenter + Math.sin((x / 280) * Math.PI * 4 + shift) * amp;
      pts.push(`${x === 0 ? "M" : "L"}${x},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  return (
    <div className="cryo-glass flex flex-col justify-between p-5">
      <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
            Diagram 01 · Wave Physics
          </span>
          <h3 className="text-sm font-semibold text-ink">Quantum Phase Interference</h3>
        </div>
        <span className="rounded border border-accent/40 bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-accent">
          φ = {phaseDeg}°
        </span>
      </div>

      <div className="my-4 rounded-lg border border-line bg-[#080c16]/90 p-3">
        <svg viewBox="0 0 280 120" className="h-28 w-full overflow-visible">
          {/* Center axis */}
          <line x1="0" y1="60" x2="280" y2="60" stroke="rgba(148,163,184,0.22)" strokeDasharray="3 3" />
          {/* Reference wave A */}
          <path
            d={buildWavePath(18, 0, 60)}
            fill="none"
            stroke="#38BDF8"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          {/* Phase-shifted wave B */}
          <path
            d={buildWavePath(18, phaseRad, 60)}
            fill="none"
            stroke="#A855F7"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
          {/* Resultant Superposition Wave */}
          <motion.path
            d={buildWavePath(34 * Math.abs(interferenceRatio), phaseRad / 2, 60)}
            fill="none"
            stroke={prob0 >= 50 ? "#34D399" : "#FB7185"}
            strokeWidth="2.8"
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        </svg>

        <div className="mt-2 flex items-center justify-between font-mono text-[10.5px]">
          <span className="text-sky-400">Wave |0⟩</span>
          <span className="text-purple-400">Wave e^(iφ)|1⟩</span>
          <span className="text-emerald-400">
            {prob0 > 70 ? "Constructive" : prob0 < 30 ? "Destructive" : "Partial"} ({prob0}% |0⟩ · {prob1}% |1⟩)
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-ink-muted">
          <span>Adjust relative phase φ</span>
          <span className="font-mono text-ink">{phaseDeg}°</span>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          value={phaseDeg}
          onChange={(e) => setPhaseDeg(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer accent-[#38BDF8]"
        />
      </div>
    </div>
  );
}

const GROVER_STEPS = [
  {
    label: "1. Uniform |s⟩",
    desc: "Hadamard creates equal +0.50 amplitude on all 4 states.",
    amps: [0.5, 0.5, 0.5, 0.5],
  },
  {
    label: "2. Oracle Flip",
    desc: "Oracle flips target |10⟩ phase to −0.50 (negative amplitude).",
    amps: [0.5, 0.5, -0.5, 0.5],
  },
  {
    label: "3. Diffusion",
    desc: "Inversion about the mean boosts |10⟩ amplitude to 1.00 (100%).",
    amps: [0.0, 0.0, 1.0, 0.0],
  },
];

function GroverAmplificationDiagram() {
  const [step, setStep] = useState(2);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setStep((s) => (s + 1) % GROVER_STEPS.length);
    }, 2200);
    return () => clearInterval(id);
  }, [playing]);

  const cur = GROVER_STEPS[step];
  const labels = ["|00⟩", "|01⟩", "|10⟩ ★", "|11⟩"];

  return (
    <div className="cryo-glass flex flex-col justify-between p-5">
      <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-purple-400">
            Diagram 02 · Search O(√N)
          </span>
          <h3 className="text-sm font-semibold text-ink">Grover Amplitude Amplification</h3>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1 rounded border border-line-strong bg-surface/80 px-2 py-1 font-mono text-[10px] text-ink hover:border-accent"
        >
          {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {playing ? "Pause" : "Play"}
        </button>
      </div>

      {/* Zero-line Amplitude Plot */}
      <div className="my-4 rounded-lg border border-line bg-[#080c16]/90 px-4 py-4">
        <div className="relative grid h-28 grid-cols-4 items-center gap-3">
          {/* Zero baseline */}
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] bg-slate-500/40" />
          {cur.amps.map((amp, i) => {
            const isNeg = amp < 0;
            const heightPct = Math.abs(amp) * 46; // up to 46% from center
            const isTarget = i === 2;
            return (
              <div key={labels[i]} className="relative flex h-full flex-col items-center justify-center">
                <motion.div
                  animate={{
                    height: `${Math.max(4, heightPct)}%`,
                    y: isNeg ? "50%" : "-50%",
                  }}
                  transition={{ type: "spring", stiffness: 180, damping: 20 }}
                  className={`w-7 rounded-sm ${
                    isNeg
                      ? "bg-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.6)]"
                      : isTarget
                      ? "bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.6)]"
                      : "bg-sky-400/80"
                  }`}
                />
                <span className="absolute -bottom-1 font-mono text-[10px] text-ink-muted">
                  {labels[i]}
                </span>
                <span className="absolute -top-1 font-mono text-[9.5px] text-ink-subtle">
                  {amp > 0 ? `+${amp.toFixed(1)}` : amp.toFixed(1)}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] text-ink-muted">{cur.desc}</p>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {GROVER_STEPS.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep(idx);
            }}
            className={`rounded border px-2 py-1 font-mono text-[10px] transition ${
              step === idx
                ? "border-accent bg-accent-soft text-accent"
                : "border-line bg-surface/60 text-ink-muted hover:text-ink"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function TeleportationDiagram() {
  return (
    <div className="cryo-glass flex flex-col justify-between p-5">
      <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
            Diagram 03 · 3-Qubit Protocol
          </span>
          <h3 className="text-sm font-semibold text-ink">Quantum Teleportation Flow</h3>
        </div>
        <span className="rounded border border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
          Aer if_test
        </span>
      </div>

      <div className="relative my-4 rounded-lg border border-line bg-[#080c16]/90 px-3 py-4">
        <div className="space-y-6">
          {[
            { name: "q₀ |ψ⟩", color: "#38BDF8", delay: 0 },
            { name: "q₁ |0⟩", color: "#A855F7", delay: 0.4 },
            { name: "q₂ |0⟩", color: "#34D399", delay: 0.8 },
          ].map((wire) => (
            <div key={wire.name} className="relative flex items-center">
              <span className="w-14 shrink-0 font-mono text-[10.5px]" style={{ color: wire.color }}>
                {wire.name}
              </span>
              <div className="relative h-[2px] flex-1 bg-slate-700/80">
                <motion.div
                  className="absolute -top-[3px] h-2 w-6 rounded-full"
                  style={{ backgroundColor: wire.color, boxShadow: `0 0 10px ${wire.color}` }}
                  animate={{ left: ["0%", "92%"], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 2.6, delay: wire.delay, repeat: Infinity, ease: "linear" }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Protocol Gates Overlay */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-around pl-16 pr-4">
          <div className="flex flex-col items-center gap-1">
            <span className="rounded border border-purple-400/60 bg-[#0d1424] px-1.5 py-0.5 font-mono text-[10px] text-purple-300">
              Bell Pair
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="rounded border border-sky-400/60 bg-[#0d1424] px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
              M₀, M₁
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="rounded border border-emerald-400/60 bg-[#0d1424] px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
              Xᶜ¹ Zᶜ⁰ → |ψ⟩
            </span>
          </div>
        </div>
      </div>

      <p className="text-[11.5px] leading-relaxed text-ink-muted">
        Alice entangles q₁–q₂, measures q₀ &amp; q₁, and sends 2 classical bits so Bob reconstructs exact |ψ⟩ on q₂.
      </p>
    </div>
  );
}

export default function QuantumDiagramsSuite() {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">Interactive Quantum Diagrams</h2>
          <p className="text-xs text-ink-muted">
            Live physics visualizations for phase interference, Grover search, and teleportation
          </p>
        </div>
        <span className="font-mono text-[11px] text-ink-subtle">3 LIVE SIMULATORS</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <WaveInterferenceDiagram />
        <GroverAmplificationDiagram />
        <TeleportationDiagram />
      </div>
    </section>
  );
}
