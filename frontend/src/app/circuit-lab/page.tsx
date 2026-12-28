"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Activity, Download, Play, Plus, RotateCcw, Save, SkipBack, SkipForward, Trash2, Upload, WifiOff } from "lucide-react";
import { api, ApiError, getStoredUser } from "@/lib/api";
import { OFFLINE_MAX_QUBITS, runOfflineSimulation } from "@/lib/offlineSim";
import type { CircuitIR, GateName, GateOperation, MeasurementOperation, NoiseConfig, SimulationResult } from "@/lib/types";
import SimulationResults, { BlochSphereMini } from "@/components/SimulationResults";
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

const VALID_GATE_NAMES = new Set<string>(GATES.map((g) => g.name));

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

function validateLoadedIR(raw: unknown): CircuitIR | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Partial<CircuitIR>;
  if (obj.schema_version !== 1) return null;
  if (typeof obj.qubits !== "number" || !Number.isInteger(obj.qubits) || obj.qubits < 1 || obj.qubits > 8) {
    return null;
  }
  if (!Array.isArray(obj.operations) || obj.operations.length > 128) return null;
  for (const op of obj.operations) {
    if (!op || typeof op !== "object" || !VALID_GATE_NAMES.has(op.gate)) return null;
    if (!Array.isArray(op.targets) || !Array.isArray(op.controls) || !Array.isArray(op.parameters)) return null;
    if (op.targets.length > 2 || op.controls.length > 2 || op.parameters.length > 4) return null;
    if ([...op.targets, ...op.controls].some((q) => typeof q !== "number" || !Number.isInteger(q) || q < 0 || q >= obj.qubits!)) {
      return null;
    }
    if (op.controls.length === 1 && op.targets.length === 1 && op.controls[0] === op.targets[0]) return null;
    if (op.parameters.some((p) => typeof p !== "number" || !Number.isFinite(p) || Math.abs(p) > 1e6)) return null;
  }
  const seenC = new Set<number>();
  const seenQ = new Set<number>();
  const rawMeas = Array.isArray(obj.measurements) ? obj.measurements.slice(0, 8) : [];
  const measurements: MeasurementOperation[] = rawMeas.filter((m): m is MeasurementOperation => {
    if (
      !m ||
      typeof m.qubit !== "number" ||
      !Number.isInteger(m.qubit) ||
      typeof m.classical_bit !== "number" ||
      !Number.isInteger(m.classical_bit) ||
      m.qubit < 0 ||
      m.qubit >= obj.qubits! ||
      m.classical_bit < 0 ||
      m.classical_bit >= 8 ||
      seenC.has(m.classical_bit) ||
      seenQ.has(m.qubit)
    ) {
      return false;
    }
    seenC.add(m.classical_bit);
    seenQ.add(m.qubit);
    return true;
  });
  const classical_bits =
    typeof obj.classical_bits === "number" && Number.isInteger(obj.classical_bits) && obj.classical_bits >= 0
      ? obj.classical_bits
      : measurements.length;

  return {
    schema_version: 1,
    qubits: obj.qubits,
    classical_bits,
    operations: obj.operations as GateOperation[],
    measurements,
  };
}

function CircuitLabContent() {
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const [qubits, setQubits] = useState(2);
  const [operations, setOperations] = useState<GateOperation[]>(DEFAULT_BELL_IR.operations);
  const [customMeasurements, setCustomMeasurements] = useState<MeasurementOperation[] | null>(null);
  const [measureAll, setMeasureAll] = useState(true);
  const [shots, setShots] = useState(1024);
  const [autoSimulate, setAutoSimulate] = useState(false);

  // Real-Hardware Noise Lab controls
  const [noiseEnabled, setNoiseEnabled] = useState(false);
  const [depol1q, setDepol1q] = useState(0.02);
  const [depol2q, setDepol2q] = useState(0.06);
  const [readoutErr, setReadoutErr] = useState(0.03);
  const [offlineFallbackNotice, setOfflineFallbackNotice] = useState<string | null>(null);

  // Gate builder controls
  const [selectedGate, setSelectedGate] = useState<GateName>("h");
  const [targetQubit, setTargetQubit] = useState(0);
  const [controlQubit, setControlQubit] = useState(0);
  const [secondTarget, setSecondTarget] = useState(1);
  const [theta, setTheta] = useState("1.5708");

  // Simulation, step playback & save states
  const [running, setRunning] = useState(false);
  const [simId, setSimId] = useState<string | undefined>(undefined);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [staleCircuit, setStaleCircuit] = useState(false);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [saveName, setSaveName] = useState("");
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [draggedGate, setDraggedGate] = useState<GateName | null>(null);

  const markModified = () => {
    if (simResult) {
      setStaleCircuit(true);
    }
  };

  useEffect(() => {
    const raw = searchParams.get("load");
    if (raw) {
      try {
        const validated = validateLoadedIR(JSON.parse(raw));
        if (validated) {
          setQubits(validated.qubits);
          setOperations(validated.operations);
          if (validated.measurements.length > 0 && validated.measurements.length < validated.qubits) {
            setCustomMeasurements(validated.measurements);
            setMeasureAll(false);
          } else {
            setCustomMeasurements(null);
            setMeasureAll(validated.measurements.length > 0);
          }
          setSimId(undefined);
          setSimResult(null);
          setStaleCircuit(false);
        } else {
          setError("Ignored invalid circuit JSON passed in ?load= parameter.");
        }
      } catch {
        setError("Could not parse circuit JSON passed in ?load= parameter.");
      }
    }
  }, [searchParams]);

  const activeMeasurements: MeasurementOperation[] = customMeasurements
    ? customMeasurements
    : measureAll
    ? Array.from({ length: qubits }, (_, i) => ({ qubit: i, classical_bit: i }))
    : [];

  const activeCbits = customMeasurements
    ? Math.max(0, ...customMeasurements.map((m) => m.classical_bit + 1))
    : measureAll
    ? qubits
    : 0;

  const currentIR: CircuitIR = {
    schema_version: 1,
    qubits,
    classical_bits: activeCbits,
    operations,
    measurements: activeMeasurements,
  };

  const gateMeta = GATES.find((g) => g.name === selectedGate) || GATES[0];

  const appendGateOp = (gateName: GateName, tgt: number, ctrl?: number, tgt2?: number) => {
    setError(null);
    const meta = GATES.find((g) => g.name === gateName) || GATES[0];
    let op: GateOperation;
    if (meta.kind === "single") {
      op = { gate: gateName, controls: [], targets: [tgt], parameters: [] };
    } else if (meta.kind === "rotation") {
      const val = Number(theta);
      if (!Number.isFinite(val)) {
        setError("Rotation angle θ must be a valid finite number (in radians).");
        return;
      }
      op = { gate: gateName, controls: [], targets: [tgt], parameters: [val] };
    } else if (meta.kind === "controlled") {
      const c = ctrl !== undefined ? ctrl : controlQubit === tgt ? (tgt === 0 ? Math.min(1, qubits - 1) : 0) : controlQubit;
      if (c === tgt) {
        setError("Need at least 2 qubits with distinct control and target.");
        return;
      }
      op = { gate: gateName, controls: [c], targets: [tgt], parameters: [] };
    } else {
      const s2 = tgt2 !== undefined ? tgt2 : secondTarget === tgt ? (tgt === 0 ? Math.min(1, qubits - 1) : 0) : secondTarget;
      if (tgt === s2) {
        setError("SWAP requires two distinct qubits.");
        return;
      }
      op = { gate: "swap", controls: [], targets: [tgt, s2], parameters: [] };
    }
    setOperations((prev) => [...prev, op]);
    markModified();
  };

  const handleRemoveOp = (idx: number) => {
    setOperations((prev) => prev.filter((_, i) => i !== idx));
    markModified();
  };

  const handleQubitCountChange = (n: number) => {
    setQubits(n);
    setCustomMeasurements(null);
    setOperations((prev) => prev.filter((op) => [...op.controls, ...op.targets].every((q) => q < n)));
    if (targetQubit >= n) setTargetQubit(0);
    if (controlQubit >= n) setControlQubit(0);
    if (secondTarget >= n) setSecondTarget(Math.max(0, n - 1));
    setSimId(undefined);
    setSimResult(null);
    setStaleCircuit(false);
  };

  const handleRunSimulation = async (irOverride?: CircuitIR, scrollToResults = false) => {
    setRunning(true);
    setError(null);
    setOfflineFallbackNotice(null);
    const irToRun = irOverride || currentIR;
    const noiseConfig: NoiseConfig | undefined = noiseEnabled
      ? { enabled: true, depolarizing_1q: depol1q, depolarizing_2q: depol2q, readout_error: readoutErr }
      : undefined;

    // Zero-internet fallback when browser is explicitly offline
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      if (irToRun.qubits <= OFFLINE_MAX_QUBITS) {
        const offlineRes = runOfflineSimulation(irToRun, shots, 42, true, noiseConfig);
        setSimId(undefined);
        setSimResult(offlineRes);
        setStaleCircuit(false);
        setStepIdx(offlineRes.steps ? offlineRes.steps.length - 1 : 0);
        setOfflineFallbackNotice(
          "You are offline. Executed locally with the Offline Browser Engine (≤4q JS, step snapshots & Monte Carlo Kraus noise — not Qiskit Aer)."
        );
        if (scrollToResults) setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      } else {
        setError(`Offline browser engine supports up to ${OFFLINE_MAX_QUBITS} qubits. Reduce qubits or reconnect for Qiskit Aer.`);
      }
      setRunning(false);
      return;
    }

    try {
      const res = await api.simulate(irToRun, shots, undefined, true, noiseConfig);
      setSimId(res.simulation_id);
      setSimResult(res.result);
      setStaleCircuit(false);
      const lastStep = res.result.steps ? res.result.steps.length - 1 : 0;
      setStepIdx(lastStep);
      if (scrollToResults) setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.errorCode === "NETWORK_ERROR" || err.errorCode === "TIMEOUT") &&
        irToRun.qubits <= OFFLINE_MAX_QUBITS
      ) {
        const offlineRes = runOfflineSimulation(irToRun, shots, 42, true, noiseConfig);
        setSimId(undefined);
        setSimResult(offlineRes);
        setStaleCircuit(false);
        setStepIdx(offlineRes.steps ? offlineRes.steps.length - 1 : 0);
        setOfflineFallbackNotice(
          "Backend unreachable — executed locally with the Offline Browser Engine (≤4q JS, step snapshots & Monte Carlo Kraus noise — not Qiskit Aer)."
        );
        if (scrollToResults) setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      } else {
        setError(err instanceof Error ? err.message : "Simulation failed.");
      }
    } finally {
      setRunning(false);
    }
  };

  // Optional auto-simulate on edit (off by default for low-bandwidth devices)
  useEffect(() => {
    if (!autoSimulate) return;
    const t = setTimeout(() => {
      handleRunSimulation(currentIR);
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSimulate, qubits, operations, measureAll, customMeasurements, shots]);

  const handleSaveCircuit = async () => {
    if (!getStoredUser()) {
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

  const handleExportIR = () => {
    const blob = new Blob([JSON.stringify(currentIR, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qlearn-circuit-${qubits}q.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportIR = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 256 * 1024) {
      setError("Circuit JSON file exceeds maximum size (256 KB).");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const validated = validateLoadedIR(JSON.parse(String(reader.result)));
        if (!validated) {
          setError("Invalid Circuit IR v1 JSON file.");
          return;
        }
        setQubits(validated.qubits);
        setOperations(validated.operations);
        if (validated.measurements.length > 0 && validated.measurements.length < validated.qubits) {
          setCustomMeasurements(validated.measurements);
          setMeasureAll(false);
        } else {
          setCustomMeasurements(null);
          setMeasureAll(validated.measurements.length > 0);
        }
        setSimId(undefined);
        setSimResult(null);
        setStaleCircuit(false);
        setError(null);
      } catch {
        setError("Could not read JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const steps = simResult?.steps;
  const activeStep = steps && steps[stepIdx] ? steps[stepIdx] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Quantum Circuit Lab</h1>
          <p className="mt-1 text-sm text-slate-400">
            Drag gates onto qubit wires (or use controls below), build up to 8 qubits with 12 verified gates, step gate-by-gate, and execute live on Qiskit Aer.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setQubits(2);
              setOperations(DEFAULT_BELL_IR.operations);
              setCustomMeasurements(null);
              setMeasureAll(true);
              setSimId(undefined);
              setSimResult(null);
              setStaleCircuit(false);
            }}
            className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-cyan-400/50"
          >
            Bell Preset
          </button>
          <button
            onClick={() => {
              setOperations([]);
              setCustomMeasurements(null);
              setSimId(undefined);
              setSimResult(null);
              setStaleCircuit(false);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-rose-400/50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Clear
          </button>
          <button
            onClick={handleExportIR}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-cyan-400/50"
          >
            <Download className="h-3.5 w-3.5" /> Export IR
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-cyan-400/50"
          >
            <Upload className="h-3.5 w-3.5" /> Import IR
          </button>
          <input ref={fileInputRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImportIR} />
          <button
            onClick={() => handleRunSimulation(undefined, true)}
            disabled={running}
            className="cta-glow inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-300 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {running ? "Simulating..." : "Run Simulation"}
          </button>
          {simResult && !running && (
            <button
              type="button"
              onClick={() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 font-mono text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20"
            >
              ✓ {simResult.metadata.runtime_ms} ms · View results ↓
            </button>
          )}
        </div>
      </div>

      {/* Studio Quick Templates Dropdown Toolbar (replaces reference pill strip) */}
      <div className="quantum-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300">
            Load Template
          </span>
          <select
            defaultValue=""
            onChange={(e) => {
              const map: Record<string, { q: number; ops: GateOperation[] }> = {
                bell: { q: 2, ops: DEFAULT_BELL_IR.operations },
                super: { q: 1, ops: [{ gate: "h", controls: [], targets: [0], parameters: [] }] },
                phase: { q: 1, ops: [{ gate: "h", controls: [], targets: [0], parameters: [] }, { gate: "s", controls: [], targets: [0], parameters: [] }] },
                ghz: { q: 3, ops: [{ gate: "h", controls: [], targets: [0], parameters: [] }, { gate: "cx", controls: [0], targets: [1], parameters: [] }, { gate: "cx", controls: [1], targets: [2], parameters: [] }] },
              };
              const preset = map[e.target.value];
              if (preset) {
                setQubits(preset.q);
                setOperations(preset.ops);
                setCustomMeasurements(null);
                setMeasureAll(true);
                setSimId(undefined);
                setSimResult(null);
                setStaleCircuit(false);
              }
            }}
            className="rounded-xl border border-white/10 bg-[#0d0d13] px-3 py-1.5 text-xs text-zinc-100"
            aria-label="Load circuit template"
          >
            <option value="">Choose a starter circuit…</option>
            <option value="bell">Bell Pair |Φ+⟩ (2q Entanglement)</option>
            <option value="super">Equal Superposition |+⟩ (1q)</option>
            <option value="phase">Phase Rotation |+i⟩ (H + S)</option>
            <option value="ghz">GHZ Network (3q Entanglement)</option>
          </select>
        </div>
        <span className="font-mono text-[11px] text-zinc-400">
          {qubits} qubits · {operations.length} gates · IR v1
        </span>
      </div>

      {/* Draggable Gate Palette */}
      <div className="quantum-card p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            <strong className="text-slate-200">Drag & Drop Palette:</strong> Drag any gate chip directly onto a qubit wire below (or select & click Add Gate).
          </span>
          <label className="flex items-center gap-1.5 text-cyan-300">
            <input type="checkbox" checked={autoSimulate} onChange={(e) => setAutoSimulate(e.target.checked)} />
            Auto-simulate on edit
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          {GATES.map((g) => (
            <button
              key={g.name}
              type="button"
              draggable
              onDragStart={(e) => {
                setDraggedGate(g.name);
                e.dataTransfer.setData("text/plain", g.name);
              }}
              onDragEnd={() => setDraggedGate(null)}
              onClick={() => setSelectedGate(g.name)}
              className={`cursor-grab rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition active:cursor-grabbing ${
                selectedGate === g.name
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                  : g.kind === "controlled" || g.kind === "swap"
                  ? "border-teal-500/30 bg-[#0d0d13] text-teal-200 hover:border-teal-400"
                  : g.kind === "rotation"
                  ? "border-purple-500/30 bg-[#0d0d13] text-purple-200 hover:border-purple-400"
                  : "border-amber-500/25 bg-[#0d0d13] text-amber-100 hover:border-amber-400"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="quantum-card grid gap-4 p-5 md:grid-cols-4">
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-300">Qubits</label>
          <button
            type="button"
            onClick={() => qubits > 1 && handleQubitCountChange(qubits - 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#080d19] text-sm font-bold text-slate-200 hover:border-sky-400"
            aria-label="Remove qubit"
          >
            −
          </button>
          <span className="w-6 text-center font-mono text-sm font-bold text-white">{qubits}</span>
          <button
            type="button"
            onClick={() => qubits < 8 && handleQubitCountChange(qubits + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#080d19] text-sm font-bold text-slate-200 hover:border-sky-400"
            aria-label="Add qubit"
          >
            +
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-300">Selected Gate</label>
          <select
            value={selectedGate}
            onChange={(e) => {
              const g = e.target.value as GateName;
              setSelectedGate(g);
              if ((g === "cx" || g === "cz") && controlQubit === targetQubit && qubits >= 2) {
                setTargetQubit(controlQubit === 0 ? 1 : 0);
              }
            }}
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
            onClick={() => appendGateOp(selectedGate, targetQubit)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-300"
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

      {/* Real-Hardware Noise Lab Panel */}
      <div className="quantum-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-rose-400" />
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                Real-Hardware Noise Lab (Qiskit Aer NoiseModel)
              </h2>
              <p className="text-[11px] text-slate-400">
                Compare ideal simulation against depolarizing 1q/2q gate noise and symmetric readout errors.
              </p>
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-rose-200">
            <input
              type="checkbox"
              checked={noiseEnabled}
              onChange={(e) => setNoiseEnabled(e.target.checked)}
              aria-label="Enable hardware noise simulation"
            />
            Enable Noise Model
          </label>
        </div>
        {noiseEnabled && (
          <div className="mt-4 grid gap-4 border-t border-slate-800 pt-3 sm:grid-cols-3">
            <label className="text-xs text-slate-300">
              <div className="mb-1 flex justify-between">
                <span>1-Qubit Depolarizing</span>
                <span className="font-mono text-rose-300">{(depol1q * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.2}
                step={0.005}
                value={depol1q}
                onChange={(e) => setDepol1q(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>
            <label className="text-xs text-slate-300">
              <div className="mb-1 flex justify-between">
                <span>2-Qubit Depolarizing</span>
                <span className="font-mono text-rose-300">{(depol2q * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.4}
                step={0.01}
                value={depol2q}
                onChange={(e) => setDepol2q(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>
            <label className="text-xs text-slate-300">
              <div className="mb-1 flex justify-between">
                <span>Readout Flip Error</span>
                <span className="font-mono text-rose-300">{(readoutErr * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.2}
                step={0.005}
                value={readoutErr}
                onChange={(e) => setReadoutErr(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>
          </div>
        )}
      </div>

      {offlineFallbackNotice && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>{offlineFallbackNotice}</span>
        </div>
      )}
      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}
      {staleCircuit && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-200">
          Circuit modified since last run. Click <strong>Run Simulation</strong> so visual outputs and QT reflect your latest gates.
        </p>
      )}

      {/* Interactive Circuit Wire Diagram with Multi-Qubit Vertical Connectors & Drop Zones */}
      <div className="quantum-card overflow-x-auto p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">
            Circuit Diagram ({qubits} qubits · {operations.length} gates)
          </h2>
          <div className="flex items-center gap-3 text-xs text-slate-300">
            {customMeasurements && (
              <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[11px] text-violet-200">
                Custom measurements: {customMeasurements.map((m) => `q${m.qubit}→c${m.classical_bit}`).join(", ")}
              </span>
            )}
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={measureAll}
                onChange={(e) => {
                  setCustomMeasurements(null);
                  setMeasureAll(e.target.checked);
                  markModified();
                }}
              />
              Measure All Qubits
            </label>
          </div>
        </div>

        <div className="min-w-[560px] py-2">
          <div className="space-y-2">
            {Array.from({ length: qubits }, (_, q) => (
              <div
                key={q}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const g = (e.dataTransfer.getData("text/plain") || draggedGate) as GateName;
                  if (g && VALID_GATE_NAMES.has(g)) {
                    appendGateOp(g, q);
                  }
                  setDraggedGate(null);
                }}
                className="relative flex h-12 items-center gap-2 rounded-lg transition hover:bg-cyan-500/5"
              >
                <span className="w-14 shrink-0 font-mono text-xs font-semibold text-cyan-300">q{q} |0⟩</span>
                <div className="relative flex flex-1 items-center gap-2">
                  <div className="pointer-events-none absolute left-0 right-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-slate-700/90" />
                  {operations.map((op, idx) => {
                    const isTarget = op.targets.includes(q);
                    const isControl = op.controls.includes(q);
                    const allQs = [...op.controls, ...op.targets];
                    const minQ = Math.min(...allQs);
                    const maxQ = Math.max(...allQs);
                    const spansWire = allQs.length > 1 && q >= minQ && q <= maxQ;
                    const connectsDown = spansWire && q < maxQ;
                    const connectsUp = spansWire && q > minQ;
                    const isHighlighted = activeStep && activeStep.step_index === idx + 1;

                    return (
                      <div key={idx} className="relative z-10 flex h-12 w-16 shrink-0 items-center justify-center">
                        {connectsUp && (
                          <div className="pointer-events-none absolute left-1/2 top-0 h-1/2 w-[2px] -translate-x-1/2 bg-cyan-400/70" />
                        )}
                        {connectsDown && (
                          <div className="pointer-events-none absolute bottom-0 left-1/2 h-1/2 w-[2px] -translate-x-1/2 bg-cyan-400/70" />
                        )}
                        {isControl ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveOp(idx)}
                            title="Click to remove gate"
                            className={`relative z-10 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-400 text-[9px] font-bold text-slate-950 hover:bg-rose-400 ${
                              isHighlighted ? "ring-2 ring-amber-300" : ""
                            }`}
                          >
                            ●
                          </button>
                        ) : isTarget ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveOp(idx)}
                            title="Click to remove gate"
                            className={`relative z-10 flex h-9 min-w-[2.9rem] flex-col items-center justify-center rounded-lg border border-cyan-400/60 bg-indigo-600/90 px-1.5 font-mono text-[11px] font-bold text-white hover:bg-rose-600/90 ${
                              isHighlighted ? "ring-2 ring-amber-300" : ""
                            }`}
                          >
                            <span>{op.gate === "cx" ? "⊕" : op.gate.toUpperCase()}</span>
                            {op.parameters.length > 0 && (
                              <span className="text-[8px] font-normal text-cyan-200">{op.parameters[0].toFixed(2)}</span>
                            )}
                          </button>
                        ) : (
                          <span className="h-9 w-1" />
                        )}
                      </div>
                    );
                  })}
                  {activeMeasurements.some((m) => m.qubit === q) && (
                    <div className="relative z-10 ml-auto flex h-8 w-10 shrink-0 items-center justify-center rounded-md border border-violet-400/50 bg-violet-600/30 font-mono text-[11px] font-bold text-violet-200">
                      M
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {operations.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
            <span className="text-xs text-slate-400">Gate sequence (click to remove):</span>
            {operations.map((op, idx) => (
              <button
                key={idx}
                onClick={() => handleRemoveOp(idx)}
                className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-1 font-mono text-[11px] text-slate-200 hover:bg-rose-900/60"
              >
                {op.gate.toUpperCase()}({[...op.controls, ...op.targets].join(",")}
                {op.parameters.length > 0 ? `, θ=${op.parameters[0].toFixed(2)}` : ""})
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

      {/* Step-by-Step Gate Playback Scrubber */}
      {steps && steps.length > 0 && activeStep && (
        <div className="quantum-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">
                Step-by-Step State Snapshot ({activeStep.step_index} / {steps.length - 1}: {activeStep.label})
              </h2>
              <p className="mt-0.5 text-xs text-cyan-200">{activeStep.narration}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                disabled={stepIdx === 0}
                className="rounded-lg border border-slate-700 p-1.5 text-slate-200 hover:border-cyan-400 disabled:opacity-40"
                aria-label="Previous gate step"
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
                aria-label="Gate step scrubber"
              />
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                disabled={stepIdx === steps.length - 1}
                className="rounded-lg border border-slate-700 p-1.5 text-slate-200 hover:border-cyan-400 disabled:opacity-40"
                aria-label="Next gate step"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
            {activeStep.bloch_vectors.map((vec) => (
              <BlochSphereMini key={vec.qubit} vec={vec} />
            ))}
          </div>
        </div>
      )}

      {/* Results & QT Mentor */}
      <div ref={resultsRef} className="grid scroll-mt-20 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          {simResult ? (
            <SimulationResults result={simResult} />
          ) : (
            <div className="quantum-card p-8 text-center text-sm text-slate-400">
              Click <strong className="text-cyan-300">Run Simulation</strong> to execute your circuit on Qiskit Aer and inspect actual measurement histograms, statevector amplitudes, Bloch spheres, and step-by-step snapshots.
            </div>
          )}
        </div>
        <div className="xl:col-span-1">
          <MentorDrawer
            circuit={currentIR}
            simulationId={simId}
            staleCircuit={staleCircuit}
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
