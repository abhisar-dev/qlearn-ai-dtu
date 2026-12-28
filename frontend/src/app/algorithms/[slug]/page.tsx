"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Cpu, Play, SkipBack, SkipForward, Sliders, XCircle } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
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

  if (error && !alg) return <p className="rounded-md border border-err/25 bg-err-soft p-3 text-sm text-err">{error}</p>;
  if (!alg) return <p className="text-sm text-ink-muted">Loading algorithm…</p>;

  const steps = simResult?.steps;
  const activeStep = steps && steps[stepIdx] ? steps[stepIdx] : null;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <Link href="/algorithms" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to algorithms
        </Link>
        <nav className="flex flex-wrap gap-4 text-xs text-ink-muted">
          <a href="#overview" className="hover:text-accent">Overview</a>
          {alg.supports_optimization && <a href="#optimizer" className="hover:text-accent">Optimizer</a>}
          <a href="#simulation" className="hover:text-accent">Simulation</a>
          <a href="#tutor" className="hover:text-accent">QT Tutor</a>
        </nav>
      </div>

      {/* Technical documentation header & actions */}
      <section id="overview" className="scroll-mt-20 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
              {alg.category} · {alg.qubits} qubits · {alg.difficulty}
            </p>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {alg.title}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/circuit-lab?load=${encodeURIComponent(JSON.stringify(alg.circuit_ir))}`}
              className="sci-btn-secondary px-3 py-2 text-xs"
            >
              <Cpu className="h-3.5 w-3.5" /> Open in Lab
            </Link>
            <button
              type="button"
              onClick={handleVerifyCheckpoint}
              disabled={verifying}
              className="sci-btn-secondary px-3 py-2 text-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-ok" />
              {verifying ? "Grading…" : "Verify checkpoint"}
            </button>
            <button
              type="button"
              onClick={handleSimulate}
              disabled={running}
              className="sci-btn-primary px-4 py-2 text-xs"
            >
              <Play className="h-3.5 w-3.5" />
              {running ? "Running Aer…" : "Execute algorithm"}
            </button>
          </div>
        </div>

        {error && <p className="rounded-md border border-err/25 bg-err-soft p-3 text-xs text-err">{error}</p>}

        {verifyRes && (
          <div
            className={`rounded-md border p-4 text-xs ${
              verifyRes.passed
                ? "border-ok/30 bg-ok-soft text-ok"
                : "border-err/25 bg-err-soft text-err"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                {verifyRes.passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                Checkpoint {verifyRes.passed ? "passed" : "failed"}
              </span>
              <Link href="/quizzes" className="font-medium underline">
                Take algorithms quiz →
              </Link>
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              {verifyRes.checks.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Two-column editorial explanation + dark matte Qiskit snippet */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-5">
            <div className="grid gap-4 border-y border-line py-4 sm:grid-cols-2">
              <div className="space-y-1">
                <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
                  Problem statement
                </h2>
                <p className="text-sm leading-relaxed text-ink-muted">{alg.problem_statement}</p>
              </div>
              <div className="space-y-1">
                <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
                  Theoretical output
                </h2>
                <p className="text-sm leading-relaxed text-ink-muted">{alg.expected_output.interpretation}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-ink">Walkthrough</h2>
              <p className="text-[15px] leading-[1.7] text-ink-muted">{alg.beginner_explanation}</p>
            </div>

            <div className="space-y-1.5 border-l-2 border-accent pl-4">
              <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
                Mathematical intuition
              </h2>
              <p className="font-mono text-xs leading-relaxed text-ink">{alg.math_intuition}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
              Safe Qiskit DSL
            </h2>
            <pre className="overflow-x-auto rounded-md border border-line bg-code p-4 font-mono text-xs leading-relaxed text-code-fg">
              {alg.code_snippet}
            </pre>
          </div>
        </div>
      </section>

      {/* Variational Classical Optimization Loop (QAOA & VQE) */}
      {alg.supports_optimization && (
        <section id="optimizer" className="scroll-mt-20 space-y-4 rounded-md border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="inline-flex items-center gap-2 font-serif text-lg font-semibold text-ink">
                <Sliders className="h-4 w-4 text-accent" />
                Variational Optimization Loop (SciPy COBYLA)
              </h2>
              <p className="text-xs text-ink-muted">
                Executes real statevector expectation evaluations inside SciPy COBYLA from a non-optimal initial angle.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {alg.slug === "vqe" && (
                <select
                  value={vqeMode}
                  onChange={(e) => setVqeMode(e.target.value as "didactic" | "h2_sto3g")}
                  aria-label="VQE Hamiltonian selection"
                  className="sci-input px-2.5 py-1.5 text-xs"
                >
                  <option value="h2_sto3g">Real H₂ (STO-3G, R=0.735 Å)</option>
                  <option value="didactic">Didactic (Z₀Z₁ − X₀X₁)</option>
                </select>
              )}
              <button
                type="button"
                onClick={handleOptimize}
                disabled={optimizing}
                className="sci-btn-primary px-3.5 py-1.5 text-xs"
              >
                {optimizing ? "Optimizing…" : "Run optimization"}
              </button>
            </div>
          </div>

          {optRes && (
            <div className="space-y-4 border-t border-line pt-4">
              <div className="grid gap-4 text-xs sm:grid-cols-4">
                <div>
                  <div className="text-ink-subtle">Hamiltonian</div>
                  <div className="mt-0.5 font-mono font-semibold text-ink">{optRes.hamiltonian}</div>
                </div>
                <div>
                  <div className="text-ink-subtle">Initial → Optimal</div>
                  <div className="mt-0.5 font-mono font-semibold text-accent">
                    {optRes.initial_value.toFixed(4)} → {optRes.optimal_value.toFixed(4)}
                  </div>
                </div>
                <div>
                  <div className="text-ink-subtle">Exact optimum</div>
                  <div className="mt-0.5 font-mono font-semibold text-ink">
                    {optRes.exact_optimum.toFixed(4)}
                    {optRes.total_molecular_energy_ha !== undefined && (
                      <span className="block text-[10px] font-normal text-ok">
                        Total E: {optRes.total_molecular_energy_ha.toFixed(4)} Ha{" "}
                        {optRes.chemical_accuracy_met ? "(chem. accuracy)" : ""}
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-ink-subtle">Iterations / converged</div>
                  <div className="mt-0.5 font-mono font-semibold text-ink">
                    {optRes.iterations} · {optRes.converged ? "Yes" : "No"}
                  </div>
                </div>
              </div>

              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={optRes.history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis dataKey="iteration" stroke="var(--chart-axis)" fontSize={11} />
                    <YAxis stroke="var(--chart-axis)" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--line-strong)",
                        color: "var(--ink)",
                      }}
                    />
                    <Line type="monotone" dataKey="value" stroke="var(--accent)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="font-mono text-[11px] text-ink-muted">
                Optimal parameters: {JSON.stringify(optRes.optimal_parameters)}
                {optRes.ground_state_fidelity !== undefined
                  ? ` · Ground-state fidelity: ${optRes.ground_state_fidelity.toFixed(5)}`
                  : ""}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Gate-by-gate step playback */}
      {steps && steps.length > 0 && activeStep && (
        <section className="space-y-3 rounded-md border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold text-ink">
                Step {activeStep.step_index} / {steps.length - 1}: {activeStep.label}
              </h2>
              <p className="text-xs text-ink-muted">{activeStep.narration}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                disabled={stepIdx === 0}
                aria-label="Previous step"
                className="sci-btn-secondary p-1"
              >
                <SkipBack className="h-3.5 w-3.5" />
              </button>
              <input
                type="range"
                min={0}
                max={steps.length - 1}
                value={stepIdx}
                onChange={(e) => setStepIdx(Number(e.target.value))}
                aria-label="Algorithm step scrubber"
                className="w-28 accent-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                disabled={stepIdx === steps.length - 1}
                aria-label="Next step"
                className="sci-btn-secondary p-1"
              >
                <SkipForward className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {activeStep.bloch_vectors.map((vec) => (
              <BlochSphereMini key={vec.qubit} vec={vec} />
            ))}
          </div>
        </section>
      )}

      {/* Simulation output & QT Tutor */}
      <div id="simulation" className="grid scroll-mt-20 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          {simResult ? (
            <SimulationResults result={simResult} />
          ) : (
            <div className="rounded-md border border-dashed border-line-strong bg-surface p-8 text-center text-sm text-ink-muted">
              Click <strong>Execute algorithm</strong> or <strong>Verify checkpoint</strong> above to run on Qiskit Aer.
            </div>
          )}
        </div>
        <div id="tutor" className="scroll-mt-20 xl:col-span-1">
          <MentorDrawer
            circuit={alg.circuit_ir}
            simulationId={simId}
            compact
            defaultQuestion={`Walk me through how ${alg.title} achieves its result.`}
          />
        </div>
      </div>
    </div>
  );
}
