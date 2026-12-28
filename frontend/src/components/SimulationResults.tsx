"use client";

import { useState } from "react";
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
import BlochSphere3D from "@/components/BlochSphere3D";

export function BlochSphereMini({ vec }: { vec: BlochVector }) {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#080d19] p-3 text-center">
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-mono font-semibold text-sky-300">q{vec.qubit}</span>
        {vec.entangled ? (
          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
            Entangled
          </span>
        ) : (
          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
            Pure
          </span>
        )}
      </div>
      <BlochSphere3D
        x={vec.x}
        y={vec.y}
        z={vec.z}
        radius={vec.radius}
        purity={vec.purity}
        entangled={vec.entangled}
        size={132}
        interactive
        label={`Bloch sphere for qubit ${vec.qubit}`}
      />
    </div>
  );
}

function cleanNum(v: number, digits: number): string {
  const rounded = Number(v.toFixed(digits));
  return (rounded === 0 ? 0 : rounded).toFixed(digits);
}

function formatKetAmplitude(real: number, imag: number): { sign: "+" | "−"; coeff: string } {
  const r = Math.abs(real) < 0.005 ? 0 : real;
  const im = Math.abs(imag) < 0.005 ? 0 : imag;
  if (im === 0) {
    return { sign: r < 0 ? "−" : "+", coeff: Math.abs(r).toFixed(2) };
  }
  if (r === 0) {
    return { sign: im < 0 ? "−" : "+", coeff: `${Math.abs(im).toFixed(2)}i` };
  }
  const innerSign = im < 0 ? " − " : " + ";
  return { sign: "+", coeff: `(${r.toFixed(2)}${innerSign}${Math.abs(im).toFixed(2)}i)` };
}

export default function SimulationResults({ result }: { result: SimulationResult }) {
  const [showAllStates, setShowAllStates] = useState(false);
  const maxBars = showAllStates ? 256 : 16;
  const safeShots = result.shots > 0 ? result.shots : 1;
  const isOfflineEngine =
    result.metadata.sdk === "offline_ts" ||
    result.metadata.simulator_backend.toLowerCase().includes("offline browser");
  const isNonDefaultMapping = Boolean(
    result.partial_measurement ||
      result.classical_bits !== result.qubits ||
      (result.counts_bit_order &&
        result.counts_bit_order !== "q0_left" &&
        result.counts_bit_order !==
          `c0_left (${Array.from({ length: result.qubits }, (_, i) => `c${i}=q${i}`).join(", ")})`)
  );
  const formatCountAxis = (bits: string) => (isNonDefaultMapping ? bits : `|${bits}⟩`);

  const fullCountData = Object.entries(result.counts)
    .map(([basis, count]) => ({
      basis: formatCountAxis(basis),
      counts: count,
      shotPct: Number(((count / safeShots) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.counts - a.counts || a.basis.localeCompare(b.basis));
  const countData = fullCountData.slice(0, maxBars).sort((a, b) => a.basis.localeCompare(b.basis));

  const fullProbData = Object.entries(result.probabilities)
    .filter(([, p]) => p > 0.0001)
    .map(([basis, p]) => ({
      basis: `|${basis}⟩`,
      probability: Number((p * 100).toFixed(2)),
    }))
    .sort((a, b) => b.probability - a.probability || a.basis.localeCompare(b.basis));
  const probData = fullProbData.slice(0, maxBars).sort((a, b) => a.basis.localeCompare(b.basis));

  const allNonZeroStatevector = result.statevector
    .filter((s) => s.probability > 0.00001)
    .sort((a, b) => b.probability - a.probability || a.basis.localeCompare(b.basis));
  const svTableCap = showAllStates ? 256 : 32;
  const nonZeroStatevector = allNonZeroStatevector.slice(0, svTableCap).sort((a, b) => a.basis.localeCompare(b.basis));

  // Build concise, phase-accurate ket formula from dominant basis states
  const significantTerms = result.statevector
    .filter((s) => s.magnitude > 0.01)
    .sort((a, b) => b.probability - a.probability || a.basis.localeCompare(b.basis));
  const ketTerms = significantTerms
    .slice(0, 6)
    .sort((a, b) => a.basis.localeCompare(b.basis))
    .map((s, idx) => {
      const { sign, coeff } = formatKetAmplitude(s.real, s.imag);
      if (idx === 0) return `${sign === "−" ? "−" : ""}${coeff}|${s.basis}⟩`;
      return ` ${sign} ${coeff}|${s.basis}⟩`;
    })
    .join("");

  // Build ideal vs noisy shot probability comparison data if Noise Lab was enabled
  const noiseCompareData = result.noise_simulation
    ? Array.from(
        new Set([
          ...Object.keys(result.shot_probabilities),
          ...Object.keys(result.noise_simulation.noisy_shot_probabilities),
        ])
      )
        .map((basis) => ({
          basis: `|${basis}⟩`,
          idealPct: Number(((result.shot_probabilities[basis] ?? 0) * 100).toFixed(1)),
          noisyPct: Number(((result.noise_simulation!.noisy_shot_probabilities[basis] ?? 0) * 100).toFixed(1)),
        }))
        .sort((a, b) => Math.max(b.idealPct, b.noisyPct) - Math.max(a.idealPct, a.noisyPct) || a.basis.localeCompare(b.basis))
        .slice(0, maxBars)
        .sort((a, b) => a.basis.localeCompare(b.basis))
    : [];

  return (
    <div className="space-y-6">
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs ${
          isOfflineEngine
            ? "border-amber-500/40 bg-amber-500/10 text-amber-100"
            : "border-sky-500/25 bg-sky-500/5 text-slate-300"
        }`}
      >
        <span>
          {isOfflineEngine ? (
            <>
              <strong className="text-amber-300">Offline Browser Engine (≤4 Qubits · Not Qiskit Aer)</strong> ·{" "}
              {result.shots} seeded shots · {result.metadata.runtime_ms} ms
            </>
          ) : (
            <>
              <strong className="text-sky-300">Real Qiskit Aer Output</strong> · Qiskit{" "}
              {result.metadata.qiskit_version} / Aer {result.metadata.qiskit_aer_version} ·{" "}
              {result.shots} shots · {result.metadata.runtime_ms} ms
              {typeof result.metadata.queue_wait_ms === "number" && result.metadata.queue_wait_ms > 1
                ? ` (queue ${result.metadata.queue_wait_ms} ms)`
                : ""}
            </>
          )}
        </span>
        <span className="font-mono text-[11px] text-indigo-300">
          Statevector: |q0…q{result.qubits - 1}⟩ (q0-left) · Norm: {result.statevector_norm}
        </span>
      </div>

      {ketTerms && (
        <div className="quantum-card flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Current State
          </span>
          <span className="font-mono text-sm font-semibold text-white">
            |ψ⟩ = {ketTerms}
            {significantTerms.length > 6 ? " + …" : ""}
          </span>
        </div>
      )}

      {isNonDefaultMapping && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
          <strong>Custom Classical-Register Mapping:</strong> Statevector & ideal probabilities span all {result.qubits} qubits (<span className="font-mono">q0…q{result.qubits - 1}</span>), while measurement counts show classical bits (<span className="font-mono">{result.counts_bit_order || `c0…c${result.classical_bits - 1}`}</span>) — not ket qubit order.
        </div>
      )}

      {(fullCountData.length > 16 || fullProbData.length > 16) && (
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            Showing top {Math.min(maxBars, Math.max(fullCountData.length, fullProbData.length))} basis states for readability (out of {Math.max(fullCountData.length, fullProbData.length)} non-zero).
          </span>
          <button
            type="button"
            onClick={() => setShowAllStates(!showAllStates)}
            className="rounded border border-slate-700 px-2.5 py-1 text-sky-300 hover:border-sky-400"
          >
            {showAllStates ? "Show Top 16 Only" : "Show All Non-Zero States"}
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="quantum-card p-4">
          <h3 className="mb-1 text-sm font-semibold text-white">
            Measurement Counts (Measured · {result.shots} shots)
          </h3>
          <p className="mb-3 text-xs text-slate-400">
            {isOfflineEngine
              ? `Finite-shot offline JS sampling (${result.counts_bit_order || "q0_left"}).`
              : `Finite-shot stochastic Aer sampling (${result.counts_bit_order || "q0_left"}).`}
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countData} barCategoryGap="24%" margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="basis" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  cursor={{ fill: "rgba(16, 185, 129, 0.08)" }}
                  contentStyle={{
                    backgroundColor: "#0b1324",
                    borderColor: "#334155",
                    borderRadius: "0.5rem",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="counts" fill="#10b981" maxBarSize={64} radius={[6, 6, 0, 0]} />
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
              <BarChart data={probData} barCategoryGap="24%" margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="basis" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} unit="%" />
                <Tooltip
                  cursor={{ fill: "rgba(192, 132, 252, 0.08)" }}
                  contentStyle={{
                    backgroundColor: "#0b1324",
                    borderColor: "#334155",
                    borderRadius: "0.5rem",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="probability" fill="#c084fc" maxBarSize={64} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {result.noise_simulation && (
        <div className="quantum-card space-y-4 border-rose-500/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">
                {result.noise_simulation.model.includes("Offline Browser")
                  ? "Noise Lab Comparison (Offline Monte Carlo Kraus — Not Qiskit Aer)"
                  : "Real-Hardware Noise Lab Comparison (Qiskit Aer NoiseModel)"}
              </h3>
              <p className="text-xs text-slate-400">
                1q depolarizing {(result.noise_simulation.parameters.depolarizing_1q * 100).toFixed(1)}% · 2q depolarizing {(result.noise_simulation.parameters.depolarizing_2q * 100).toFixed(1)}% · readout error {(result.noise_simulation.parameters.readout_error * 100).toFixed(1)}%
                {typeof result.noise_simulation.noisy_shots === "number" && result.noise_simulation.noisy_shots < result.shots
                  ? ` · ${result.noise_simulation.noisy_shots} noisy trajectories (offline cap)`
                  : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-emerald-300">
                Bhattacharyya Fidelity: {(result.noise_simulation.distribution_fidelity * 100).toFixed(1)}%
              </span>
              <span className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-mono text-rose-300">
                TVD: {(result.noise_simulation.total_variation_distance * 100).toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={noiseCompareData} barCategoryGap="22%" margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="basis" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} unit="%" />
                <Tooltip
                  cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                  contentStyle={{
                    backgroundColor: "#0b1324",
                    borderColor: "#334155",
                    borderRadius: "0.5rem",
                    color: "#f8fafc",
                  }}
                />
                <Bar name="Ideal Shot %" dataKey="idealPct" fill="#10b981" maxBarSize={42} radius={[4, 4, 0, 0]} />
                <Bar
                  name={isOfflineEngine ? "Noisy Offline %" : "Noisy Aer %"}
                  dataKey="noisyPct"
                  fill="#f59e0b"
                  maxBarSize={42}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="quantum-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-white">
            Interactive 3D Reduced Bloch Spheres (Partial Trace)
          </h3>
          <span className="text-[11px] text-slate-400">Drag any sphere to rotate</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {result.bloch_vectors.map((vec) => (
            <BlochSphereMini key={vec.qubit} vec={vec} />
          ))}
        </div>
      </div>

      <div className="quantum-card overflow-x-auto p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-white">
            Pre-Measurement Statevector Amplitudes (Non-Zero Basis States)
          </h3>
          {allNonZeroStatevector.length > nonZeroStatevector.length && (
            <span className="text-[11px] text-slate-400">
              Showing top {nonZeroStatevector.length} of {allNonZeroStatevector.length} non-zero states
            </span>
          )}
        </div>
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
                <td className="py-2 pr-4 font-semibold text-sky-300">|{s.basis}⟩</td>
                <td className="py-2 pr-4">
                  {cleanNum(s.real, 4)} {s.imag >= -0.00005 ? "+" : "−"} {cleanNum(Math.abs(s.imag), 4)}i
                </td>
                <td className="py-2 pr-4">{cleanNum(s.magnitude, 4)}</td>
                <td className="py-2 pr-4">{cleanNum(s.phase_rad, 3)}</td>
                <td className="py-2 text-indigo-300">{(s.probability * 100).toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
