"use client";

import { useEffect, useState } from "react";
import BlochSphere3D from "@/components/BlochSphere3D";

const SEQUENCE = [
  { gate: "|0⟩", label: "|0⟩", p0: 100, x: 0, y: 0, z: 1 },
  { gate: "H", label: "|+⟩", p0: 50, x: 1, y: 0, z: 0 },
  { gate: "S", label: "|+i⟩", p0: 50, x: 0, y: 1, z: 0 },
  { gate: "S", label: "|−⟩", p0: 50, x: -1, y: 0, z: 0 },
  { gate: "H", label: "|1⟩", p0: 0, x: 0, y: 0, z: -1 },
];

export default function HeroBlochWidget() {
  const [step, setStep] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setStep((prev) => (prev + 1) % SEQUENCE.length);
    }, 2400);
    return () => clearInterval(id);
  }, []);

  const current = SEQUENCE[step];

  return (
    <div className="quantum-card flex h-full flex-col justify-between p-5">
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
        <span>Qubit Monitor</span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Pure · |r|=1.0
        </span>
      </div>

      <div className="my-2 flex items-center justify-center">
        <BlochSphere3D x={current.x} y={current.y} z={current.z} size={205} interactive showReset />
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-5 gap-1.5">
          {SEQUENCE.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              className={`rounded-lg border py-1.5 font-mono text-[11px] font-bold transition ${
                idx === step
                  ? "border-amber-400/70 bg-amber-400 text-zinc-950"
                  : "border-white/[0.08] bg-[#0b0b10] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
              }`}
              aria-label={`Inspect step ${idx}: ${item.label}`}
            >
              {item.gate}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0b0b10] px-3 py-2 font-mono text-xs">
          <span className="font-bold text-emerald-300">q0 = {current.label}</span>
          <span className="text-zinc-400">
            P(0): <strong className="text-amber-300">{current.p0}%</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
