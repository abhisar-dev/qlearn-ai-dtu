"use client";

import { useEffect, useState } from "react";
import BlochSphere3D from "@/components/BlochSphere3D";

const SEQUENCE = [
  { gate: "—", label: "|0⟩", p0: 100, x: 0, y: 0, z: 1 },
  { gate: "H", label: "|+⟩", p0: 50, x: 1, y: 0, z: 0 },
  { gate: "S", label: "|+i⟩", p0: 50, x: 0, y: 1, z: 0 },
  { gate: "S", label: "|−⟩", p0: 50, x: -1, y: 0, z: 0 },
  { gate: "H", label: "|1⟩", p0: 0, x: 0, y: 0, z: -1 },
];

export default function HeroBlochWidget() {
  const [step, setStep] = useState(2);

  useEffect(() => {
    const id = setInterval(() => {
      setStep((prev) => (prev + 1) % SEQUENCE.length);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  const current = SEQUENCE[step];

  return (
    <div className="quantum-card quantum-glow p-5 sm:p-6">
      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold tracking-wider text-slate-400">
        <span>LIVE STATE</span>
        <span className="inline-flex items-center gap-1.5 text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Bloch sphere
        </span>
      </div>

      <BlochSphere3D x={current.x} y={current.y} z={current.z} size={230} interactive showReset />

      <p className="mt-1 text-center text-[11px] text-slate-500">
        q0 · drag to rotate
      </p>

      <div className="mt-4 flex items-center justify-center gap-2">
        {SEQUENCE.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStep(idx)}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-xs font-bold transition ${
                idx === step
                  ? "border-sky-400 bg-sky-400 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.5)]"
                  : "border-slate-700/80 bg-[#0b1324] text-slate-300 hover:border-slate-500"
              }`}
              aria-label={`Inspect step ${idx}: ${item.label}`}
            >
              {item.gate}
            </button>
            {idx < SEQUENCE.length - 1 && <span className="h-[1px] w-2.5 bg-slate-700" />}
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 font-mono text-xs">
        <span className="font-bold text-white">{current.label}</span>
        <span className="text-slate-400">
          P(0) = <strong className="text-sky-300">{current.p0}%</strong>
        </span>
      </div>
    </div>
  );
}
