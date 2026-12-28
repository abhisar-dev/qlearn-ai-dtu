"use client";

import { useState } from "react";
import BlochSphere3D from "@/components/BlochSphere3D";

const SEQUENCE = [
  { gate: "|0⟩", label: "|0⟩", p0: 100, x: 0, y: 0, z: 1, expr: "1.00|0⟩" },
  { gate: "H", label: "|+⟩", p0: 50, x: 1, y: 0, z: 0, expr: "0.71|0⟩ + 0.71|1⟩" },
  { gate: "S", label: "|+i⟩", p0: 50, x: 0, y: 1, z: 0, expr: "0.71|0⟩ + 0.71i|1⟩" },
  { gate: "S", label: "|−⟩", p0: 50, x: -1, y: 0, z: 0, expr: "0.71|0⟩ − 0.71|1⟩" },
  { gate: "H", label: "|1⟩", p0: 0, x: 0, y: 0, z: -1, expr: "1.00|1⟩" },
];

export default function HeroBlochWidget() {
  const [step, setStep] = useState(2);
  const current = SEQUENCE[step];

  return (
    <div className="flex h-full flex-col justify-between rounded-md border border-line bg-surface p-5">
      <div className="flex items-center justify-between text-[11px] font-medium text-ink-subtle">
        <span className="font-mono uppercase tracking-wider">Single-qubit state</span>
        <span className="font-mono text-ok">Pure · |r|=1.0</span>
      </div>

      <div className="my-2 flex items-center justify-center">
        <BlochSphere3D x={current.x} y={current.y} z={current.z} size={196} interactive showReset />
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-5 gap-1">
          {SEQUENCE.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`Inspect step ${idx}: ${item.label}`}
              className={`rounded border py-1 font-mono text-[11px] font-medium transition ${
                idx === step
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line bg-canvas text-ink-muted hover:text-ink"
              }`}
            >
              {item.gate}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-line pt-2.5 font-mono text-[11px]">
          <span className="font-medium text-ink">|ψ⟩ = {current.expr}</span>
          <span className="text-ink-subtle">P(0)={current.p0}%</span>
        </div>
      </div>
    </div>
  );
}
