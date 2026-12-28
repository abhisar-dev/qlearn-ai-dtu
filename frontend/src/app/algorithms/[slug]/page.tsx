"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Cpu, Play, SkipBack, SkipForward, Sliders, XCircle } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/lib/api";
import type {
  AlgorithmDetail,
  AlgorithmVerifyResult,
  OptimizationResult,
  SimulationResult,
} from "@/lib/types";
import SimulationResults, { BlochSphereMini } from "@/components/SimulationResults";
import MentorDrawer from "@/components/MentorDrawer";

export default function AlgorithmDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [alg, setAlg] = useState<AlgorithmDetail | null>(null);
  const [simId, setSimId] = useState<string | undefined>(undefined);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [verifyRes, setVerifyRes] = useState<AlgorithmVerifyResult | null>(null);
  const [optRes, setOptRes] = useState<OptimizationResult | null>(null);
  const [vqeMode, setVqeMode] = useState<"didactic" | "h2_sto3g">("h2_sto3g");
  const [running, setRunning] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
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
      const res = await api.simulate(alg.circuit_ir, 1024, undefined, true);
      setSimId(res.simulation_id);
      setSimResult(res.result);
      setStepIdx(res.result.steps ? res.result.steps.length - 1 : 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Simulation failed.");
    } finally {
      setRunning(false);
    }
  };

  const handleVerifyCheckpoint = async () => {
    if (!alg) return;
    setVerifying(true);
    setError(null);
    try {
      const res = await api.verifyAlgorithm(alg.slug, 1024, 42);
      setVerifyRes(res);
      setSimResult(res.simulation);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkpoint verification failed.");
    } finally {
      setVerifying(false);
    }
  };

  const handleOptimize = async () => {
    if (!alg) return;
    setOptimizing(true);
    setError(null);
    try {
      const res = await api.optimizeAlgorithm(alg.slug, {
        max_iter: alg.slug === "vqe" ? 60 : 40,
        hamiltonian_mode: alg.slug === "vqe" ? vqeMode : undefined,
      });
      setOptRes(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Optimization failed.");
    } finally {
      setOptimizing(false);
    }
  };

  if (error && !alg) return <p className="text-sm text-rose-300">{error}</p>;
  if (!alg) return <p className="text-sm text-slate-400">Loading algorithm...</p>;

  const steps = simResult?.steps;
  const activeStep = steps && steps[stepIdx] ? steps[stepIdx] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/algorithms" className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Algorithms
        </Link>
        <nav className="flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-400">
          <a href="#overview" className="rounded-lg border border-slate-800 bg-[#0b1324] px-2.5 py-1 hover:border-sky-400/50 hover:text-sky-200">Overview</a>
          {alg.supports_optimization && (
            <a href="#optimizer" className="rounded-lg border border-slate-800 bg-[#0b1324] px-2.5 py-1 hover:border-sky-400/50 hover:text-sky-200">Optimizer</a>
          )}
          <a href="#simulation" className="rounded-lg border border-slate-800 bg-[#0b1324] px-2.5 py-1 hover:border-sky-400/50 hover:text-sky-200">Simulation</a>
          <a href="#tutor" className="rounded-lg border border-slate-800 bg-[#0b1324] px-2.5 py-1 hover:border-sky-400/50 hover:text-sky-200">QT Tutor</a>
        </nav>
      </div>

      <div id="overview" className="quantum-card scroll-mt-20 space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-xs text-cyan-400">
              {alg.category.toUpperCase()} · {alg.qubits} QUBITS
            </span>
            <h1 className="mt-1 text-2xl font-bold text-white">{alg.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/circuit-lab?load=${encodeURIComponent(JSON.stringify(alg.circuit_ir))}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
            >
              <Cpu className="h-3.5 w-3.5" /> Open in Circuit Lab
            </Link>
            <button
              onClick={handleVerifyCheckpoint}
              disabled={verifying}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {verifying ? "Grading..." : "Run Graded Checkpoint"}
            </button>
            <button
              onClick={handleSimulate}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {running ? "Running Qiskit Aer..." : "Execute Algorithm"}
            </button>
          </div>
        </div>

        {error && <p className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}

        {verifyRes && (
          <div
            className={`rounded-xl border p-4 text-xs ${
              verifyRes.passed
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
                : "border-rose-500/40 bg-rose-500/10 text-rose-100"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold">
                {verifyRes.passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                Checkpoint {verifyRes.passed ? "PASSED" : "FAILED"}
              </span>
              <Link href="/quizzes" className="text-cyan-300 underline">
                Take Algorithms Mastery Quiz →
              </Link>
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              {verifyRes.checks.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5 rounded-xl border border-slate-800 bg-[#080f24] p-4">
            <h2 className="text-xs font-bold uppercase text-cyan-300">Problem Statement</h2>
            <p className="text-xs leading-relaxed text-slate-300">{alg.problem_statement}</p>
          </div>
          <div className="space-y-1.5 rounded-xl border border-slate-800 bg-[#080f24] p-4">
            <h2 className="text-xs font-bold uppercase text-indigo-300">Expected Theoretical Output</h2>
            <p className="text-xs leading-relaxed text-slate-300">{alg.expected_output.interpretation}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-bold text-white">Beginner-Friendly Walkthrough</h2>
          <p className="text-sm leading-relaxed text-slate-300">{alg.beginner_explanation}</p>
        </div>

        <div className="space-y-2 rounded-xl border border-cyan-500/20 bg-[#080f24] p-4">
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

      {/* Live Variational Classical Optimization Loop (QAOA & VQE) */}
      {alg.supports_optimization && (
        <div id="optimizer" className="quantum-card scroll-mt-20 space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="inline-flex items-center gap-2 text-base font-bold text-white">
                <Sliders className="h-4 w-4 text-cyan-300" />
                Live Hybrid Classical Optimization Loop (SciPy COBYLA)
              </h2>
              <p className="text-xs text-slate-400">
                Runs real variational statevector evaluations inside SciPy COBYLA to optimize circuit angles from a non-optimal starting point.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {alg.slug === "vqe" && (
                <select
                  value={vqeMode}
                  onChange={(e) => setVqeMode(e.target.value as "didactic" | "h2_sto3g")}
                  className="rounded-xl border border-slate-700 bg-[#080f24] px-3 py-2 text-xs text-cyan-200"
                  aria-label="VQE Hamiltonian selection"
                >
                  <option value="h2_sto3g">Real H₂ (STO-3G, R=0.735 Å)</option>
                  <option value="didactic">Didactic (Z₀Z₁ − X₀X₁)</option>
                </select>
              )}
              <button
                onClick={handleOptimize}
                disabled={optimizing}
                className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
              >
                {optimizing ? "Optimizing..." : "Run Live Optimization"}
              </button>
            </div>
          </div>
          {optRes && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-4 text-xs">
                <div className="rounded-lg bg-[#080f24] p-3">
                  <div className="text-slate-400">Hamiltonian</div>
                  <div className="mt-1 font-mono font-semibold text-cyan-300">{optRes.hamiltonian}</div>
                </div>
                <div className="rounded-lg bg-[#080f24] p-3">
                  <div className="text-slate-400">Initial → Optimal Value</div>
                  <div className="mt-1 font-mono font-semibold text-emerald-300">
                    {optRes.initial_value.toFixed(4)} → {optRes.optimal_value.toFixed(4)}
                  </div>
                </div>
                <div className="rounded-lg bg-[#080f24] p-3">
                  <div className="text-slate-400">Exact Optimum</div>
                  <div className="mt-1 font-mono font-semibold text-white">
                    {optRes.exact_optimum.toFixed(4)}
                    {optRes.total_molecular_energy_ha !== undefined && (
                      <span className="block text-[10px] text-emerald-300">
                        Total E: {optRes.total_molecular_energy_ha.toFixed(4)} Ha {optRes.chemical_accuracy_met ? "(chem. acc. ✓)" : ""}
                      </span>
                    )}
                  </div>
                </div>
                <div className="rounded-lg bg-[#080f24] p-3">
                  <div className="text-slate-400">Iterations / Converged</div>
                  <div className="mt-1 font-mono font-semibold text-indigo-300">
                    {optRes.iterations} · {optRes.converged ? "YES" : "NO"}
                  </div>
                </div>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={optRes.history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="iteration" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0d152c", borderColor: "#334155", color: "#f8fafc" }}
                    />
                    <Line type="monotone" dataKey="value" stroke="#22d3ee" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="font-mono text-[11px] text-slate-300">
                Optimal Parameters: {JSON.stringify(optRes.optimal_parameters)}
                {optRes.ground_state_fidelity !== undefined
                  ? ` · Ground-State Fidelity: ${optRes.ground_state_fidelity.toFixed(5)}`
                  : ""}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Step-by-Step Walkthrough */}
      {steps && steps.length > 0 && activeStep && (
        <div className="quantum-card space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">
                Gate-by-Gate Playback ({activeStep.step_index} / {steps.length - 1}: {activeStep.label})
              </h2>
              <p className="text-xs text-cyan-200">{activeStep.narration}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                disabled={stepIdx === 0}
                className="rounded-lg border border-slate-700 p-1.5 text-slate-200 disabled:opacity-40"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <input
                type="range"
                min={0}
                max={steps.length - 1}
                value={stepIdx}
                onChange={(e) => setStepIdx(Number(e.target.value))}
                className="w-32 accent-cyan-400"
              />
              <button
                onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                disabled={stepIdx === steps.length - 1}
                className="rounded-lg border border-slate-700 p-1.5 text-slate-200 disabled:opacity-40"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {activeStep.bloch_vectors.map((vec) => (
              <BlochSphereMini key={vec.qubit} vec={vec} />
            ))}
          </div>
        </div>
      )}

      <div id="simulation" className="grid scroll-mt-20 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          {simResult ? (
            <SimulationResults result={simResult} />
          ) : (
            <div className="quantum-card p-8 text-center text-sm text-slate-400">
              Click <strong className="text-cyan-300">Execute Algorithm</strong> or{" "}
              <strong className="text-emerald-300">Run Graded Checkpoint</strong> above to verify real Qiskit Aer outputs against theoretical predictions.
            </div>
          )}
        </div>
        <div id="tutor" className="scroll-mt-20 xl:col-span-1">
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
