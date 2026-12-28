"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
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
    { task: "Unstructured search", classical: classicalExpectedSearch, quantum: groverQueries },
    { task: "Balanced vs. constant", classical: djClassicalWorst, quantum: 1 },
  ];

  return (
    <div className="space-y-9">
      <header className="space-y-2 border-b border-line pb-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
          Algorithm Directory
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Executable Quantum Algorithms
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
          Core textbook and variational algorithms — Deutsch–Jozsa, Grover&apos;s Search, Quantum Teleportation, QAOA, VQE (H₂ STO-3G), and Bernstein–Vazirani — simulated live on Qiskit Aer with graded checkpoints.
        </p>
      </header>

      {error && (
        <p className="rounded-md border border-err/25 bg-err-soft p-3 text-sm text-err">{error}</p>
      )}

      {/* Structured scientific catalog */}
      {loading ? (
        <p className="text-sm text-ink-muted">Loading algorithms…</p>
      ) : (
        <section className="overflow-hidden rounded-md border border-line bg-surface">
          <div className="hidden grid-cols-[minmax(0,2fr)_140px_110px_80px_130px] gap-4 border-b border-line bg-subtle px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-ink-subtle md:grid">
            <span>Algorithm</span>
            <span>Category</span>
            <span>Level</span>
            <span>Qubits</span>
            <span className="text-right">Capability</span>
          </div>
          <div className="divide-y divide-line">
            {algorithms.map((alg) => (
              <Link
                key={alg.slug}
                href={`/algorithms/${alg.slug}`}
                className="group grid grid-cols-1 items-center gap-2 px-4 py-4 transition hover:bg-subtle/60 md:grid-cols-[minmax(0,2fr)_140px_110px_80px_130px] md:gap-4"
              >
                <div className="min-w-0">
                  <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink group-hover:text-accent">
                    {alg.title}
                    <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{alg.summary}</p>
                </div>
                <span className="text-xs text-ink-muted">{alg.category}</span>
                <span className="text-xs capitalize text-ink-muted">{alg.difficulty}</span>
                <span className="font-mono text-xs text-ink">{alg.qubits}q</span>
                <span className="font-mono text-[11px] text-ink-subtle md:text-right">
                  {alg.supports_optimization
                    ? "COBYLA loop"
                    : alg.supports_dynamic_feed_forward
                    ? "Dynamic if_test"
                    : "Exact check"}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Restrained query-complexity comparison */}
      <section className="space-y-5 rounded-md border border-line bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl space-y-1">
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
              Query Complexity Reference
            </p>
            <h2 className="font-serif text-xl font-semibold text-ink">
              Oracle scaling at N = {raceN.toLocaleString()} ({nQubits} qubits)
            </h2>
            <p className="text-xs leading-relaxed text-ink-muted">
              Asymptotic oracle-query count comparison (not physical wall-clock hardware runtime, which also depends on gate errors and error-correction overhead).
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {RACE_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setRaceN(sz)}
                className={`rounded border px-2.5 py-1 font-mono text-xs transition ${
                  raceN === sz
                    ? "border-accent bg-accent-soft font-medium text-accent"
                    : "border-line bg-canvas text-ink-muted hover:text-ink"
                }`}
              >
                N={sz}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 border-y border-line py-4 sm:grid-cols-3">
          <div>
            <p className="text-[11px] text-ink-subtle">Grover search (expected queries)</p>
            <p className="mt-1 font-mono text-lg font-semibold text-ink">
              {groverQueries} <span className="text-xs font-normal text-ink-subtle">vs {classicalExpectedSearch.toLocaleString()} classical</span>
            </p>
            <p className="mt-0.5 text-[11px] text-ok">
              ~{(classicalExpectedSearch / groverQueries).toFixed(1)}× fewer (⌊(π/4)√N⌋)
            </p>
          </div>
          <div>
            <p className="text-[11px] text-ink-subtle">Deutsch–Jozsa (deterministic)</p>
            <p className="mt-1 font-mono text-lg font-semibold text-ink">
              1 <span className="text-xs font-normal text-ink-subtle">vs {djClassicalWorst.toLocaleString()} classical</span>
            </p>
            <p className="mt-0.5 text-[11px] text-ok">
              {djClassicalWorst.toLocaleString()}× fewer worst-case queries (2ⁿ⁻¹+1)
            </p>
          </div>
          <div>
            <p className="text-[11px] text-ink-subtle">State space encoded</p>
            <p className="mt-1 font-mono text-lg font-semibold text-ink">
              {raceN.toLocaleString()} basis states
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">Represented across {nQubits} qubits</p>
          </div>
        </div>

        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={raceData} layout="vertical" margin={{ left: 20, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
              <XAxis type="number" stroke="var(--chart-axis)" fontSize={11} />
              <YAxis type="category" dataKey="task" stroke="var(--ink-muted)" fontSize={12} width={150} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--line-strong)",
                  borderRadius: "6px",
                  color: "var(--ink)",
                }}
              />
              <Bar name="Classical queries" dataKey="classical" fill="var(--chart-bar-secondary)" maxBarSize={20} radius={[0, 3, 3, 0]} />
              <Bar name="Quantum queries" dataKey="quantum" fill="var(--chart-bar-primary)" maxBarSize={20} radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
