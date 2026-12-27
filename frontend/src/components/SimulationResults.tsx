"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BlochVector, SimulationResult } from "@/lib/types";

function BlochSphereMini({ vec }: { vec: BlochVector }) {
  // Simple isometric projection of (x, y, z) onto 2D circle
  const cx = 56;
  const cy = 56;
  const r = 40;
  const px = cx + (vec.y * 0.85 - vec.x * 0.45) * r;
  const py = cy + (-vec.z * 0.9 + vec.x * 0.25) * r;

  return (
    <div className="rounded-xl border border-indigo-900/70 bg-[#080f24] p-3 text-center">
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-semibold text-cyan-300">q{vec.qubit}</span>
        {vec.entangled ? (
          <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] text-violet-300">
            Entangled
          </span>
        ) : (
          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
            Pure
          </span>
        )}
      </div>
      <svg width="112" height="112" viewBox="0 0 112 112" className="mx-auto">
        <circle cx={cx} cy={cy} r={r} fill="rgba(34,211,238,0.05)" stroke="#334155" strokeWidth="1.2" />
        <ellipse cx={cx} cy={cy} rx={r} ry={13} fill="none" stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />
        <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke="#334155" strokeWidth="1" />
        <text x={cx - 6} y={11} fill="#94a3b8" fontSize="9">|0⟩</text>
        <text x={cx - 6} y={108} fill="#94a3b8" fontSize="9">|1⟩</text>
        <line x1={cx} y1={cy} x2={px} y2={py} stroke="#22d3ee" strokeWidth="2.4" />
        <circle cx={px} cy={py} r={4} fill="#22d3ee" />
      </svg>
      <div className="mt-1 font-mono text-[10px] text-slate-400">
        ({vec.x.toFixed(2)}, {vec.y.toFixed(2)}, {vec.z.toFixed(2)}) · |r|={vec.radius.toFixed(2)}
      </div>
    </div>
  );
}

export default function SimulationResults({ result }: { result: SimulationResult }) {
  const countData = Object.entries(result.counts).map(([basis, count]) => ({
    basis: `|${basis}⟩`,
    counts: count,
    shotPct: Number(((count / result.shots) * 100).toFixed(1)),
  }));

  const probData = Object.entries(result.probabilities)
    .filter(([, p]) => p > 0.0001)
    .map(([basis, p]) => ({
      basis: `|${basis}⟩`,
      probability: Number((p * 100).toFixed(2)),
    }));

  const nonZeroStatevector = result.statevector.filter((s) => s.probability > 0.00001);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/20 bg-cyan-500/5 px-4 py-2.5 text-xs text-slate-300">
        <span>
          <strong className="text-cyan-300">Real Qiskit Aer Output</strong> · Qiskit{" "}
          {result.metadata.qiskit_version} / Aer {result.metadata.qiskit_aer_version} ·{" "}
          {result.shots} shots · {result.metadata.runtime_ms} ms
        </span>
        <span className="font-mono text-[11px] text-indigo-300">
          Bit Order: |q0…q{result.qubits - 1}⟩ (q0-left) · Norm: {result.statevector_norm}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="quantum-card p-4">
          <h3 className="mb-1 text-sm font-semibold text-white">
            Measurement Counts (Finite-Shot Aer Sampling)
          </h3>
          <p className="mb-3 text-xs text-slate-400">
            Actual stochastic outcomes across {result.shots} shots.
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="basis" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d152c",
                    borderColor: "#334155",
                    borderRadius: "0.5rem",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="counts" fill="#22d3ee" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="quantum-card p-4">
          <h3 className="mb-1 text-sm font-semibold text-white">
            Ideal Probability Distribution (|α|² from Statevector)
          </h3>
          <p className="mb-3 text-xs text-slate-400">
            Exact pre-measurement Born-rule probabilities (%).
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={probData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="basis" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d152c",
                    borderColor: "#334155",
                    borderRadius: "0.5rem",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="probability" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="quantum-card p-4">
        <h3 className="mb-3 text-sm font-semibold text-white">
          Single-Qubit Reduced Bloch Spheres (Partial Trace)
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {result.bloch_vectors.map((vec) => (
            <BlochSphereMini key={vec.qubit} vec={vec} />
          ))}
        </div>
      </div>

      <div className="quantum-card overflow-x-auto p-4">
        <h3 className="mb-3 text-sm font-semibold text-white">
          Pre-Measurement Statevector Amplitudes (Non-Zero Basis States)
        </h3>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2 pr-4">Basis (q0-left)</th>
              <th className="py-2 pr-4">Amplitude (α)</th>
              <th className="py-2 pr-4">Magnitude |α|</th>
              <th className="py-2 pr-4">Phase (rad)</th>
              <th className="py-2">Ideal Prob |α|²</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 font-mono">
            {nonZeroStatevector.map((s) => (
              <tr key={s.basis} className="text-slate-200">
                <td className="py-2 pr-4 font-semibold text-cyan-300">|{s.basis}⟩</td>
                <td className="py-2 pr-4">
                  {s.real.toFixed(4)} {s.imag >= 0 ? "+" : "-"} {Math.abs(s.imag).toFixed(4)}i
                </td>
                <td className="py-2 pr-4">{s.magnitude.toFixed(4)}</td>
                <td className="py-2 pr-4">{s.phase_rad.toFixed(3)}</td>
                <td className="py-2 text-violet-300">{(s.probability * 100).toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
