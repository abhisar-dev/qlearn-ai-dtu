"use client";

import { useState } from "react";
import { Bot, CheckCircle2, Code2, Play, RotateCcw, ShieldAlert, ShieldCheck } from "lucide-react";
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
    label: "Superposition",
    code: `from qiskit import QuantumCircuit

qc = QuantumCircuit(1)
qc.h(0)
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
    label: "Phase Kick (H-Z-H)",
    code: `from qiskit import QuantumCircuit

qc = QuantumCircuit(1, 1)
qc.h(0)
qc.z(0)
qc.h(0)
qc.measure(0, 0)`,
  },
  {
    label: "Custom Rotation",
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
  const [errorLine, setErrorLine] = useState<number | null>(null);
  const [qtExplanation, setQtExplanation] = useState<string | null>(null);
  const [mentorSeed, setMentorSeed] = useState("Explain what my Qiskit code does gate by gate.");

  const handleRun = async (runSim: boolean) => {
    setLoading(true);
    setError(null);
    setErrorLine(null);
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
        setErrorLine(err.line ?? null);
        setQtExplanation(err.qtExplanation || null);
      } else {
        setError(err instanceof Error ? err.message : "Failed to parse code.");
      }
    } finally {
      setLoading(false);
    }
  };

  const lines = code.split("\n");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">CODE LAB</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
            Write Qiskit, get a circuit
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Translated via a strict AST allowlist into Canonical Circuit IR v1 and executed on Qiskit Aer.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          Code is parsed, never executed
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {SAMPLES.map((s) => (
          <button
            key={s.label}
            onClick={() => {
              setCode(s.code);
              setError(null);
              setErrorLine(null);
              setQtExplanation(null);
            }}
            className="rounded-full border border-slate-700/80 bg-[#0b1324] px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50"
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="quantum-card flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 bg-[#080d19] px-4 py-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-300">
              <Code2 className="h-4 w-4" /> circuit.py
            </span>
            <select
              value={shots}
              onChange={(e) => setShots(Number(e.target.value))}
              className="rounded-lg border border-slate-700 bg-[#060a12] px-2 py-1 text-xs text-slate-200"
            >
              <option value={256}>256 shots</option>
              <option value={1024}>1024 shots</option>
              <option value={4096}>4096 shots</option>
            </select>
          </div>
          <div className="flex bg-[#050914] font-mono text-xs leading-6">
            <div className="select-none border-r border-slate-800/80 bg-[#070b16] px-3 py-4 text-right text-slate-600">
              {lines.map((_, i) => (
                <div
                  key={i}
                  className={errorLine === i + 1 ? "rounded bg-rose-500/25 px-1 font-bold text-rose-300" : ""}
                >
                  {i + 1}
                </div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={Math.max(10, lines.length + 2)}
              spellCheck={false}
              aria-label="Safe Qiskit DSL code editor"
              className="flex-1 bg-transparent p-4 font-mono text-xs leading-6 text-sky-100 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#080d19] p-3">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleRun(true)}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                {loading ? "Running..." : "Run code"}
              </button>
              <button
                onClick={() => handleRun(false)}
                disabled={loading}
                className="rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400/50"
              >
                Parse & Validate
              </button>
            </div>
            <button
              onClick={() => {
                setCode(SAMPLES[0].code);
                setError(null);
                setErrorLine(null);
                setQtExplanation(null);
              }}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="quantum-card space-y-3 p-4">
            <h2 className="text-sm font-bold text-white">Parser Output & Canonical Circuit IR</h2>
            {error && (
              <div className="space-y-2 rounded-xl border border-rose-500/40 bg-rose-950/30 p-3.5 text-xs text-rose-200">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <div className="space-y-1">
                    <strong>Refused by Safe Parser:</strong>
                    <p>{error}</p>
                  </div>
                </div>
                {qtExplanation && (
                  <div className="flex items-start gap-2 rounded-lg border border-sky-500/25 bg-[#070d1a] p-2.5 text-sky-100">
                    <Bot className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                    <div>
                      <strong className="text-sky-300">QT Explanation:</strong> {qtExplanation}
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setMentorSeed(`Why did Code Lab refuse my code with: "${error}"? How do I fix it?`)}
                  className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/20"
                >
                  Ask QT to explain this →
                </button>
              </div>
            )}
            {warnings.map((w, i) => (
              <p key={i} className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-xs text-amber-200">
                {w}
              </p>
            ))}
            {parsedIR ? (
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Valid Circuit IR v1 ({parsedIR.qubits} qubits · {parsedIR.operations.length} gates)
                </div>
                <pre className="max-h-56 overflow-auto rounded-xl border border-slate-800 bg-[#050914] p-3 font-mono text-[11px] text-slate-300">
                  {JSON.stringify(parsedIR, null, 2)}
                </pre>
              </div>
            ) : (
              !error && (
                <p className="text-xs text-slate-400">
                  Click <strong className="text-sky-300">Run code</strong> or <strong>Parse & Validate</strong> to inspect the Canonical Circuit IR v1 JSON.
                </p>
              )
            )}
          </div>

          <div className="quantum-card p-4 text-xs text-slate-400 space-y-1.5">
            <p className="font-semibold text-white">Supported syntax</p>
            <p className="font-mono text-[11px] text-slate-300">
              QuantumCircuit(n[, m]) (max 8) · h, x, y, z, s, t · rx, ry, rz · cx, cz, swap · measure · measure_all()
            </p>
          </div>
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
            defaultQuestion={mentorSeed}
          />
        </div>
      </div>
    </div>
  );
}
