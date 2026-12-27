"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GitBranch } from "lucide-react";
import { api } from "@/lib/api";
import type { AlgorithmDetail } from "@/lib/types";

export default function AlgorithmsPage() {
  const [algorithms, setAlgorithms] = useState<AlgorithmDetail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAlgorithms()
      .then((res) => setAlgorithms(res.algorithms))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Quantum Algorithm Explorer</h1>
        <p className="mt-1 text-sm text-slate-400">
          Walk through the landmark quantum algorithms — each backed by an executable, mathematically audited Qiskit Aer circuit.
        </p>
      </div>

      {loading && <p className="text-sm text-slate-400">Loading algorithms...</p>}

      <div className="grid gap-5 md:grid-cols-2">
        {algorithms.map((alg) => (
          <Link
            key={alg.slug}
            href={`/algorithms/${alg.slug}`}
            className="quantum-card flex flex-col justify-between p-6 transition hover:border-cyan-400/50"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="rounded bg-cyan-500/15 px-2.5 py-0.5 font-semibold text-cyan-300">
                  {alg.difficulty}
                </span>
                <span className="font-mono text-slate-400">{alg.qubits} qubits</span>
              </div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <GitBranch className="h-4 w-4 text-indigo-400" />
                {alg.title}
              </h2>
              <p className="text-xs leading-relaxed text-slate-300">{alg.summary}</p>
            </div>
            <span className="mt-5 text-xs font-semibold text-cyan-400">
              Inspect & Simulate Algorithm →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
