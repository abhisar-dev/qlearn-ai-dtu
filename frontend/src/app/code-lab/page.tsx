"use client";

import { useState } from "react";
import { Bot, CheckCircle2, Code2, Play, ShieldAlert } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { CircuitIR, SimulationResult } from "@/lib/types";
import SimulationResults from "@/components/SimulationResults";
import MentorDrawer from "@/components/MentorDrawer";

const SAMPLES: { label: string; code: string }[] = [
  {
    label: "Bell State",
    code: `from qiskit import QuantumCircuit

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()`,
  },
  {
    label: "3-Qubit GHZ",
    code: `from qiskit import QuantumCircuit

qc = QuantumCircuit(3)
qc.h(0)
qc.cx(0, 1)
qc.cx(1, 2)
qc.measure_all()`,
  },
  {
    label: "Phase Interference (H-Z-H)",
    code: `from qiskit import QuantumCircuit

qc = QuantumCircuit(1, 1)
qc.h(0)
qc.z(0)
qc.h(0)
qc.measure(0, 0)`,
  },
  {
    label: "Rotation Gate (RY pi/3)",
    code: `from qiskit import QuantumCircuit
from math import pi

qc = QuantumCircuit(1, 1)
qc.ry(pi / 3, 0)
qc.measure(0, 0)`,
  },
];

export default function CodeLabPage() {
  const [code, setCode] = useState(SAMPLES[0].code);
  const [shots, setShots] = useState(1024);
  const [loading, setLoading] = useState(false);
  const [parsedIR, setParsedIR] = useState<CircuitIR | null>(null);
  const [simId, setSimId] = useState<string | undefined>(undefined);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [qtExplanation, setQtExplanation] = useState<string | null>(null);

  const handleRun = async (runSim: boolean) => {
    setLoading(true);
    setError(null);
    setQtExplanation(null);
    setWarnings([]);
    if (!runSim) {
      setSimResult(null);
      setSimId(undefined);
    }
    try {
      const res = await api.parseCode(code, runSim, shots, false);
      setParsedIR(res.circuit_ir);
      setWarnings(res.warnings || []);
      setSimId(res.simulation_id);
      setSimResult(res.simulation ?? null);
    } catch (err) {
      setParsedIR(null);
      setSimId(undefined);
      setSimResult(null);
      if (err instanceof ApiError) {
        setError(err.message);
        setQtExplanation(err.qtExplanation || null);
      } else {
        setError(err instanceof Error ? err.message : "Failed to parse code.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Safe Qiskit Code Lab</h1>
        <p className="mt-1 text-sm text-slate-400">
          Write Qiskit-like Python syntax parsed via a strict AST allowlist into Canonical Circuit IR and executed on Qiskit Aer.
          Arbitrary Python execution (<code className="text-cyan-300">eval</code>/<code className="text-cyan-300">exec</code>/OS imports) is strictly disabled.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400">Load sample:</span>
        {SAMPLES.map((s) => (
          <button
            key={s.label}
            onClick={() => {
              setCode(s.code);
              setError(null);
              setQtExplanation(null);
            }}
            className="rounded-lg border border-slate-700 bg-[#0d152c] px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400/50"
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="quantum-card flex flex-col space-y-3 p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-300">
              <Code2 className="h-4 w-4" /> circuit.py (Safe Qiskit DSL)
            </span>
            <select
              value={shots}
              onChange={(e) => setShots(Number(e.target.value))}
              className="rounded-lg border border-slate-700 bg-[#080f24] px-2 py-1 text-xs text-slate-200"
            >
              <option value={256}>256 shots</option>
              <option value={1024}>1024 shots</option>
              <option value={4096}>4096 shots</option>
            </select>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={12}
            spellCheck={false}
            aria-label="Safe Qiskit DSL code editor"
            className="w-full rounded-xl border border-slate-700 bg-[#050914] p-4 font-mono text-xs leading-relaxed text-cyan-100 focus:border-cyan-400 focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleRun(false)}
              disabled={loading}
              className="rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              Parse & Validate
            </button>
            <button
              onClick={() => handleRun(true)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-5 py-2 text-xs font-semibold text-white"
            >
              <Play className="h-3.5 w-3.5" />
              {loading ? "Running..." : "Parse & Run on Qiskit Aer"}
            </button>
          </div>
        </div>

        <div className="quantum-card space-y-3 p-4">
          <h2 className="text-sm font-bold text-white">AST Parser Output & Canonical Circuit IR</h2>
          {error && (
            <div className="space-y-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              <div className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div>
                  <strong>Rejected by Safe Parser:</strong> {error}
                </div>
              </div>
              {qtExplanation && (
                <div className="flex items-start gap-2 rounded-lg border border-cyan-500/25 bg-[#080f24] p-2.5 text-cyan-100">
                  <Bot className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                  <div>
                    <strong className="text-cyan-300">QT Explanation:</strong> {qtExplanation}
                  </div>
                </div>
              )}
            </div>
          )}
          {warnings.map((w, i) => (
            <p key={i} className="rounded-lg bg-amber-500/10 p-2 text-xs text-amber-200">
              {w}
            </p>
          ))}
          {parsedIR ? (
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Valid Circuit IR v1 ({parsedIR.qubits} qubits, {parsedIR.operations.length} gates)
              </div>
              <pre className="max-h-72 overflow-auto rounded-xl border border-slate-800 bg-[#050914] p-3 font-mono text-[11px] text-slate-300">
                {JSON.stringify(parsedIR, null, 2)}
              </pre>
            </div>
          ) : (
            !error && (
              <p className="text-xs text-slate-400">
                Click <strong>Parse & Validate</strong> to inspect the generated Canonical Circuit IR v1 JSON.
              </p>
            )
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          {simResult && <SimulationResults result={simResult} />}
        </div>
        <div className="xl:col-span-1">
          <MentorDrawer
            circuit={parsedIR ?? undefined}
            simulationId={simId}
            defaultQuestion="Explain what my Qiskit code does gate by gate."
          />
        </div>
      </div>
    </div>
  );
}
