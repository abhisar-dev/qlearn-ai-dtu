"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, GitBranch, Zap } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import type { AlgorithmSummary } from "@/lib/types";

const RACE_SIZES = [4, 16, 64, 256, 1024, 4096];

export default function AlgorithmsPage() {
  const [algorithms, setAlgorithms] = useState<AlgorithmSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [raceN, setRaceN] = useState(256);

  useEffect(() => {
    api
      .getAlgorithms()
      .then((res) => setAlgorithms(res.algorithms))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load algorithms."))
      .finally(() => setLoading(false));
  }, []);

  const nQubits = Math.round(Math.log2(raceN));
  const groverQueries = Math.max(1, Math.floor((Math.PI / 4) * Math.sqrt(raceN)));
  const classicalExpectedSearch = Math.round(raceN / 2);
  const djClassicalWorst = Math.round(raceN / 2) + 1;

  const raceData = [
    {
      task: "Unstructured Search",
      classical: classicalExpectedSearch,
      quantum: groverQueries,
    },
    {
      task: "Balanced vs Constant",
      classical: djClassicalWorst,
      quantum: 1,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Quantum Algorithm Explorer</h1>
        <p className="mt-1 text-sm text-slate-400">
          Explore all 5 proposal algorithms (Deutsch-Jozsa, Grover&apos;s Search, Quantum Teleportation, QAOA, VQE) plus Bernstein-Vazirani — simulated live on Qiskit Aer with graded checkpoints.
        </p>
      </div>

      {/* Classical vs. Quantum Race Arena */}
      <section className="quantum-card space-y-5 border-sky-500/30 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-3 py-1 text-[11px] font-semibold text-sky-300">
              <Zap className="h-3.5 w-3.5" /> Classical vs. Quantum Race Arena
            </span>
            <h2 className="mt-2 text-xl font-bold text-white">
              Oracle Query Scaling for N = {raceN.toLocaleString()} ({nQubits} qubits)
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Exact algorithmic query-complexity comparison (not physical wall-clock hardware runtime, which also depends on gate error rates and error correction overhead).
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RACE_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setRaceN(sz)}
                className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                  raceN === sz
                    ? "border-sky-400 bg-sky-500/20 font-bold text-sky-200"
                    : "border-slate-700 bg-[#080d19] text-slate-300 hover:border-slate-500"
                }`}
              >
                N={sz}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#080d19] p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Grover Search (Expected)</p>
            <p className="mt-1 font-mono text-lg font-bold text-sky-300">
              {groverQueries} quantum <span className="text-xs font-normal text-slate-400">vs {classicalExpectedSearch.toLocaleString()} classical</span>
            </p>
            <p className="mt-1 text-[11px] text-emerald-300">
              ~{(classicalExpectedSearch / groverQueries).toFixed(1)}× fewer oracle queries (⌊(π/4)√N⌋)
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#080d19] p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Deutsch–Jozsa (Deterministic)</p>
            <p className="mt-1 font-mono text-lg font-bold text-indigo-300">
              1 quantum <span className="text-xs font-normal text-slate-400">vs {djClassicalWorst.toLocaleString()} classical</span>
            </p>
            <p className="mt-1 text-[11px] text-emerald-300">
              {djClassicalWorst.toLocaleString()}× fewer worst-case deterministic queries (2ⁿ⁻¹+1)
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#080d19] p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Classical Bit Register</p>
            <p className="mt-1 font-mono text-lg font-bold text-amber-300">
              {raceN.toLocaleString()} states
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Encoded across just {nQubits} qubits in superposition
            </p>
          </div>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={raceData} layout="vertical" margin={{ left: 20, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" stroke="#94a3b8" fontSize={11} />
              <YAxis type="category" dataKey="task" stroke="#cbd5e1" fontSize={11} width={145} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0b1324",
                  borderColor: "#334155",
                  borderRadius: "0.5rem",
                  color: "#f8fafc",
                }}
              />
              <Bar name="Classical Queries" dataKey="classical" fill="#f59e0b" radius={[0, 4, 4, 0]} />
              <Bar name="Quantum Queries" dataKey="quantum" fill="#38bdf8" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-400">Loading verified algorithms...</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {algorithms.map((alg) => (
            <Link
              key={alg.slug}
              href={`/algorithms/${alg.slug}`}
              className="quantum-card group flex flex-col justify-between p-6 transition hover:border-cyan-400/50"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono text-cyan-300">
                    <GitBranch className="h-3.5 w-3.5" /> {alg.category}
                  </span>
                  <div className="flex gap-1.5">
                    {alg.supports_optimization && (
                      <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[10px] text-violet-300">
                        Live Optimizer
                      </span>
                    )}
                    {alg.supports_dynamic_feed_forward && (
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300">
                        Dynamic Aer Check
                      </span>
                    )}
                    <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[11px] text-indigo-300">
                      {alg.difficulty} · {alg.qubits}q
                    </span>
                  </div>
                </div>
                <h2 className="text-lg font-bold text-white">{alg.title}</h2>
                <p className="text-sm text-slate-400">{alg.summary}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 group-hover:underline">
                Explore & Simulate <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
