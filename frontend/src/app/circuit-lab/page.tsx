"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Play, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { api, getStoredToken } from "@/lib/api";
import type { CircuitIR, GateName, GateOperation, SimulationResult } from "@/lib/types";
import SimulationResults from "@/components/SimulationResults";
import MentorDrawer from "@/components/MentorDrawer";

const GATES: { name: GateName; label: string; kind: "single" | "rotation" | "controlled" | "swap" }[] = [
  { name: "h", label: "H", kind: "single" },
  { name: "x", label: "X", kind: "single" },
  { name: "y", label: "Y", kind: "single" },
  { name: "z", label: "Z", kind: "single" },
  { name: "s", label: "S", kind: "single" },
  { name: "t", label: "T", kind: "single" },
  { name: "rx", label: "RX(θ)", kind: "rotation" },
  { name: "ry", label: "RY(θ)", kind: "rotation" },
  { name: "rz", label: "RZ(θ)", kind: "rotation" },
  { name: "cx", label: "CNOT", kind: "controlled" },
  { name: "cz", label: "CZ", kind: "controlled" },
  { name: "swap", label: "SWAP", kind: "swap" },
];

const DEFAULT_BELL_IR: CircuitIR = {
  schema_version: 1,
  qubits: 2,
  classical_bits: 2,
  operations: [
    { gate: "h", controls: [], targets: [0], parameters: [] },
    { gate: "cx", controls: [0], targets: [1], parameters: [] },
  ],
  measurements: [
    { qubit: 0, classical_bit: 0 },
    { qubit: 1, classical_bit: 1 },
  ],
};

function CircuitLabContent() {
  const searchParams = useSearchParams();
  const [qubits, setQubits] = useState(2);
  const [operations, setOperations] = useState<GateOperation[]>(DEFAULT_BELL_IR.operations);
  const [measureAll, setMeasureAll] = useState(true);
  const [shots, setShots] = useState(1024);

  // Gate builder controls
  const [selectedGate, setSelectedGate] = useState<GateName>("h");
  const [targetQubit, setTargetQubit] = useState(0);
  const [controlQubit, setControlQubit] = useState(0);
  const [secondTarget, setSecondTarget] = useState(1);
  const [theta, setTheta] = useState("1.5708");

  // Simulation & Save states
  const [running, setRunning] = useState(false);
  const [simId, setSimId] = useState<string | undefined>(undefined);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveName, setSaveName] = useState("");
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useEffect(() => {
    const raw = searchParams.get("load");
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as CircuitIR;
        if (parsed && parsed.qubits >= 1 && parsed.qubits <= 8) {
          setQubits(parsed.qubits);
          setOperations(parsed.operations || []);
          setMeasureAll((parsed.measurements || []).length > 0);
        }
      } catch {
        // ignore invalid query param
      }
    }
  }, [searchParams]);

  const currentIR: CircuitIR = {
    schema_version: 1,
    qubits,
    classical_bits: measureAll ? qubits : 0,
    operations,
    measurements: measureAll
      ? Array.from({ length: qubits }, (_, i) => ({ qubit: i, classical_bit: i }))
      : [],
  };

  const gateMeta = GATES.find((g) => g.name === selectedGate) || GATES[0];

  const handleAddGate = () => {
    setError(null);
    let op: GateOperation;
    if (gateMeta.kind === "single") {
      op = { gate: selectedGate, controls: [], targets: [targetQubit], parameters: [] };
    } else if (gateMeta.kind === "rotation") {
      const val = Number(theta);
      if (!Number.isFinite(val)) {
        setError("Rotation angle θ must be a valid finite number (in radians).");
        return;
      }
      op = { gate: selectedGate, controls: [], targets: [targetQubit], parameters: [val] };
    } else if (gateMeta.kind === "controlled") {
      if (controlQubit === targetQubit) {
        setError("Control and target qubits must be different.");
        return;
      }
      op = { gate: selectedGate, controls: [controlQubit], targets: [targetQubit], parameters: [] };
    } else {
      if (targetQubit === secondTarget) {
        setError("SWAP requires two distinct qubits.");
        return;
      }
      op = { gate: "swap", controls: [], targets: [targetQubit, secondTarget], parameters: [] };
    }
    setOperations((prev) => [...prev, op]);
  };

  const handleQubitCountChange = (n: number) => {
    setQubits(n);
    setOperations((prev) =>
      prev.filter((op) => [...op.controls, ...op.targets].every((q) => q < n))
    );
    if (targetQubit >= n) setTargetQubit(0);
    if (controlQubit >= n) setControlQubit(0);
    if (secondTarget >= n) setSecondTarget(Math.max(0, n - 1));
  };

  const handleRunSimulation = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await api.simulate(currentIR, shots);
      setSimId(res.simulation_id);
      setSimResult(res.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Simulation failed.");
    } finally {
      setRunning(false);
    }
  };

  const handleSaveCircuit = async () => {
    if (!getStoredToken()) {
      setSaveStatus("Please sign in first to save circuits to your account.");
      return;
    }
    if (!saveName.trim()) {
      setSaveStatus("Enter a circuit name before saving.");
      return;
    }
    try {
      await api.saveCircuit({
        name: saveName.trim(),
        description: `${qubits}-qubit circuit with ${operations.length} gate(s)`,
        circuit_ir: currentIR,
        tags: ["circuit-lab"],
      });
      setSaveStatus("Saved to your Dashboard!");
      setSaveName("");
    } catch (err) {
      setSaveStatus(err instanceof Error ? err.message : "Save failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Quantum Circuit Lab</h1>
          <p className="mt-1 text-sm text-slate-400">
            Build circuits up to 8 qubits with 12 verified gates and execute them live on Qiskit Aer.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setQubits(2);
              setOperations(DEFAULT_BELL_IR.operations);
              setMeasureAll(true);
            }}
            className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-cyan-400/50"
          >
            Load Bell Preset
          </button>
          <button
            onClick={() => {
              setOperations([]);
              setSimResult(null);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-rose-400/50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Clear
          </button>
          <button
            onClick={handleRunSimulation}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {running ? "Simulating on Qiskit Aer..." : "Run Simulation"}
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="quantum-card grid gap-4 p-5 md:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-300">Qubits (1–8)</label>
          <select
            value={qubits}
            onChange={(e) => handleQubitCountChange(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-3 py-2 text-xs text-white"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>{n} Qubit{n > 1 ? "s" : ""}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-300">Select Gate</label>
          <select
            value={selectedGate}
            onChange={(e) => setSelectedGate(e.target.value as GateName)}
            className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-3 py-2 text-xs text-white"
          >
            {GATES.map((g) => (
              <option key={g.name} value={g.name}>{g.label}</option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          {gateMeta.kind === "controlled" && (
            <div className="flex-1">
              <label className="mb-1 block text-xs font-medium text-slate-300">Control</label>
              <select
                value={controlQubit}
                onChange={(e) => setControlQubit(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-2 py-2 text-xs text-white"
              >
                {Array.from({ length: qubits }, (_, i) => (
                  <option key={i} value={i}>q{i}</option>
                ))}
              </select>
            </div>
          )}
          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium text-slate-300">Target</label>
            <select
              value={targetQubit}
              onChange={(e) => setTargetQubit(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-2 py-2 text-xs text-white"
            >
              {Array.from({ length: qubits }, (_, i) => (
                <option key={i} value={i}>q{i}</option>
              ))}
            </select>
          </div>
          {gateMeta.kind === "swap" && (
            <div className="flex-1">
              <label className="mb-1 block text-xs font-medium text-slate-300">With</label>
              <select
                value={secondTarget}
                onChange={(e) => setSecondTarget(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-2 py-2 text-xs text-white"
              >
                {Array.from({ length: qubits }, (_, i) => (
                  <option key={i} value={i}>q{i}</option>
                ))}
              </select>
            </div>
          )}
          {gateMeta.kind === "rotation" && (
            <div className="flex-1">
              <label className="mb-1 block text-xs font-medium text-slate-300">θ (rad)</label>
              <input
                type="number"
                step="0.1"
                value={theta}
                onChange={(e) => setTheta(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-2 py-2 text-xs text-white"
              />
            </div>
          )}
        </div>

        <div className="flex items-end gap-2">
          <button
            onClick={handleAddGate}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            <Plus className="h-3.5 w-3.5" /> Add Gate
          </button>
          <select
            value={shots}
            onChange={(e) => setShots(Number(e.target.value))}
            className="rounded-lg border border-slate-700 bg-[#080f24] px-2 py-2 text-xs text-slate-200"
            aria-label="Shots"
          >
            <option value={256}>256 shots</option>
            <option value={1024}>1024 shots</option>
            <option value={4096}>4096 shots</option>
          </select>
        </div>
      </div>

      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}

      {/* Interactive Circuit Wire Diagram */}
      <div className="quantum-card overflow-x-auto p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">
            Circuit Diagram ({qubits} qubits · {operations.length} gates)
          </h2>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={measureAll}
              onChange={(e) => setMeasureAll(e.target.checked)}
            />
            Terminal Measurement on All Qubits
          </label>
        </div>

        <div className="min-w-[520px] space-y-3 py-2">
          {Array.from({ length: qubits }, (_, q) => (
            <div key={q} className="relative flex items-center gap-2">
              <span className="w-12 font-mono text-xs font-semibold text-cyan-300">q{q} |0⟩</span>
              <div className="relative flex flex-1 items-center gap-2 border-b border-slate-700/80 py-2">
                {operations.map((op, idx) => {
                  const isTarget = op.targets.includes(q);
                  const isControl = op.controls.includes(q);
                  return (
                    <div key={idx} className="flex w-14 justify-center">
                      {isControl ? (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-400 text-[10px] font-bold text-slate-950">
                          ●
                        </span>
                      ) : isTarget ? (
                        <button
                          onClick={() => setOperations((prev) => prev.filter((_, i) => i !== idx))}
                          title="Click to remove gate"
                          className="flex h-9 min-w-[2.5rem] items-center justify-center rounded-lg border border-cyan-400/50 bg-indigo-600/80 px-2 font-mono text-xs font-bold text-white hover:bg-rose-600/80"
                        >
                          {op.gate.toUpperCase()}
                        </button>
                      ) : (
                        <span className="h-9 w-1" />
                      )}
                    </div>
                  );
                })}
                {measureAll && (
                  <div className="ml-auto flex h-8 w-10 items-center justify-center rounded-md border border-violet-400/50 bg-violet-600/30 font-mono text-[11px] font-bold text-violet-200">
                    M
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {operations.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
            <span className="text-xs text-slate-400">Gate sequence (click to remove):</span>
            {operations.map((op, idx) => (
              <button
                key={idx}
                onClick={() => setOperations((prev) => prev.filter((_, i) => i !== idx))}
                className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-1 font-mono text-[11px] text-slate-200 hover:bg-rose-900/60"
              >
                {op.gate.toUpperCase()}({[...op.controls, ...op.targets].join(",")})
                <Trash2 className="h-3 w-3 text-slate-400" />
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4">
          <input
            type="text"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            placeholder="Name this circuit to save..."
            className="rounded-lg border border-slate-700 bg-[#080f24] px-3 py-1.5 text-xs text-white"
          />
          <button
            onClick={handleSaveCircuit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/50 bg-indigo-600/20 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-600/30"
          >
            <Save className="h-3.5 w-3.5" /> Save Circuit
          </button>
          {saveStatus && <span className="text-xs text-cyan-300">{saveStatus}</span>}
        </div>
      </div>

      {/* Results & QT Mentor */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          {simResult ? (
            <SimulationResults result={simResult} />
          ) : (
            <div className="quantum-card p-8 text-center text-sm text-slate-400">
              Click <strong className="text-cyan-300">Run Simulation</strong> to execute your circuit on Qiskit Aer and inspect actual measurement histograms, statevector amplitudes, and Bloch spheres.
            </div>
          )}
        </div>
        <div className="xl:col-span-1">
          <MentorDrawer
            circuit={currentIR}
            simulationId={simId}
            defaultQuestion="Explain what my current circuit does and why the simulation produced these probabilities."
          />
        </div>
      </div>
    </div>
  );
}

export default function CircuitLabPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-400">Loading Circuit Lab...</p>}>
      <CircuitLabContent />
    </Suspense>
  );
}
