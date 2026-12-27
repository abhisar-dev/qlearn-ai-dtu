"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, GitBranch } from "lucide-react";
import { api } from "@/lib/api";
import type { AlgorithmSummary } from "@/lib/types";

export default function AlgorithmsPage() {
  const [algorithms, setAlgorithms] = useState<AlgorithmSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getAlgorithms()
      .then((res) => setAlgorithms(res.algorithms))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load algorithms."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Quantum Algorithm Explorer</h1>
        <p className="mt-1 text-sm text-slate-400">
          Explore all 5 proposal algorithms (Deutsch-Jozsa, Grover&apos;s Search, Quantum Teleportation, QAOA, VQE) plus Bernstein-Vazirani — simulated live on Qiskit Aer with graded checkpoints.
        </p>
      </div>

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
