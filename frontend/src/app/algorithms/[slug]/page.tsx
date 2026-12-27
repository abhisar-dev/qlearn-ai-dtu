"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Cpu, Play } from "lucide-react";
import { api } from "@/lib/api";
import type { AlgorithmDetail, SimulationResult } from "@/lib/types";
import SimulationResults from "@/components/SimulationResults";
import MentorDrawer from "@/components/MentorDrawer";

export default function AlgorithmDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [alg, setAlg] = useState<AlgorithmDetail | null>(null);
  const [simId, setSimId] = useState<string | undefined>(undefined);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    api
      .getAlgorithm(slug)
      .then((res) => setAlg(res))
      .catch((err) => setError(err instanceof Error ? err.message : "Algorithm not found."));
  }, [slug]);

  const handleSimulate = async () => {
    if (!alg) return;
    setRunning(true);
    setError(null);
    try {
      const res = await api.simulate(alg.circuit_ir, 1024);
      setSimId(res.simulation_id);
      setSimResult(res.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Simulation failed.");
    } finally {
      setRunning(false);
    }
  };

  if (error) return <p className="text-sm text-rose-300">{error}</p>;
  if (!alg) return <p className="text-sm text-slate-400">Loading algorithm...</p>;

  return (
    <div className="space-y-6">
      <Link href="/algorithms" className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Algorithms
      </Link>

      <div className="quantum-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-xs text-cyan-400">
              {alg.category.toUpperCase()} · {alg.qubits} QUBITS
            </span>
            <h1 className="mt-1 text-2xl font-bold text-white">{alg.title}</h1>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/circuit-lab?load=${encodeURIComponent(JSON.stringify(alg.circuit_ir))}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
            >
              <Cpu className="h-3.5 w-3.5" /> Open in Circuit Lab
            </Link>
            <button
              onClick={handleSimulate}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              <Play className="h-3.5 w-3.5" />
              {running ? "Running Qiskit Aer..." : "Execute Algorithm"}
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-[#080f24] p-4 space-y-1.5">
            <h2 className="text-xs font-bold uppercase text-cyan-300">Problem Statement</h2>
            <p className="text-xs leading-relaxed text-slate-300">{alg.problem_statement}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#080f24] p-4 space-y-1.5">
            <h2 className="text-xs font-bold uppercase text-indigo-300">Expected Theoretical Output</h2>
            <p className="text-xs leading-relaxed text-slate-300">{alg.expected_output.interpretation}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-bold text-white">Beginner-Friendly Walkthrough</h2>
          <p className="text-sm leading-relaxed text-slate-300">{alg.beginner_explanation}</p>
        </div>

        <div className="rounded-xl border border-cyan-500/20 bg-[#080f24] p-4 space-y-2">
          <h2 className="text-xs font-bold uppercase text-cyan-300">Mathematical Intuition</h2>
          <p className="font-mono text-xs leading-relaxed text-slate-200">{alg.math_intuition}</p>
        </div>

        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase text-slate-400">Safe Qiskit DSL Representation</h2>
          <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#050914] p-4 font-mono text-xs text-cyan-200">
            {alg.code_snippet}
          </pre>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          {simResult ? (
            <SimulationResults result={simResult} />
          ) : (
            <div className="quantum-card p-8 text-center text-sm text-slate-400">
              Click <strong className="text-cyan-300">Execute Algorithm</strong> above to run this circuit live on Qiskit Aer and compare observed counts against theoretical expectations.
            </div>
          )}
        </div>
        <div className="xl:col-span-1">
          <MentorDrawer
            circuit={alg.circuit_ir}
            simulationId={simId}
            defaultQuestion={`Walk me through how ${alg.title} achieves its result.`}
          />
        </div>
      </div>
    </div>
  );
}
