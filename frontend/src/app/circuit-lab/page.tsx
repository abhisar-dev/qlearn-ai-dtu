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

const SINGLE_GATE_NAMES = new Set<string>(GATES.filter((g) => g.kind === "single").map((g) => g.name));
const ROTATION_GATE_NAMES = new Set<string>(GATES.filter((g) => g.kind === "rotation").map((g) => g.name));
const CONTROLLED_GATE_NAMES = new Set<string>(GATES.filter((g) => g.kind === "controlled").map((g) => g.name));

function isIdentityFullMeasurement(qubits: number, measurements: MeasurementOperation[]): boolean {
  if (measurements.length !== qubits) return false;
  const byQubit = [...measurements].sort((a, b) => a.qubit - b.qubit);
  return byQubit.every((m, idx) => m.qubit === idx && m.classical_bit === idx);
}

function validateLoadedIR(raw: unknown): CircuitIR | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (obj.schema_version !== 1) return null;
  if (typeof obj.qubits !== "number" || !Number.isInteger(obj.qubits) || obj.qubits < 1 || obj.qubits > 8) {
    return null;
  }
  const nQubits = obj.qubits;
  if (!Array.isArray(obj.operations) || obj.operations.length > 128) return null;

  const cleanOps: GateOperation[] = [];
  for (const rawOp of obj.operations) {
    if (!rawOp || typeof rawOp !== "object" || Array.isArray(rawOp)) return null;
    const op = rawOp as Record<string, unknown>;
    if (typeof op.gate !== "string" || !VALID_GATE_NAMES.has(op.gate)) return null;
    if (!Array.isArray(op.targets) || !Array.isArray(op.controls) || !Array.isArray(op.parameters)) return null;
    if (op.targets.length > 2 || op.controls.length > 2 || op.parameters.length > 4) return null;

    const targets = op.targets as unknown[];
    const controls = op.controls as unknown[];
    const parameters = op.parameters as unknown[];
    if (
      [...targets, ...controls].some(
        (q) => typeof q !== "number" || !Number.isInteger(q) || q < 0 || q >= nQubits
      )
    ) {
      return null;
    }
    if (parameters.some((p) => typeof p !== "number" || !Number.isFinite(p) || Math.abs(p) > 1e6)) {
      return null;
    }

    if (SINGLE_GATE_NAMES.has(op.gate)) {
      if (targets.length !== 1 || controls.length !== 0 || parameters.length !== 0) return null;
    } else if (ROTATION_GATE_NAMES.has(op.gate)) {
      if (targets.length !== 1 || controls.length !== 0 || parameters.length !== 1) return null;
    } else if (CONTROLLED_GATE_NAMES.has(op.gate)) {
      if (controls.length !== 1 || targets.length !== 1 || parameters.length !== 0) return null;
      if (controls[0] === targets[0]) return null;
    } else if (op.gate === "swap") {
      if (targets.length !== 2 || controls.length !== 0 || parameters.length !== 0) return null;
      if (targets[0] === targets[1]) return null;
    }

    cleanOps.push({
      gate: op.gate as GateName,
      controls: controls.slice() as number[],
      targets: targets.slice() as number[],
      parameters: parameters.slice() as number[],
    });
  }

  let rawMeas: unknown[] = [];
  if (obj.measurements !== undefined) {
    if (!Array.isArray(obj.measurements) || obj.measurements.length > 8) return null;
    rawMeas = obj.measurements;
  }

  let classicalBits: number;
  if (obj.classical_bits === undefined) {
    classicalBits = rawMeas.length;
  } else if (
    typeof obj.classical_bits === "number" &&
    Number.isInteger(obj.classical_bits) &&
    obj.classical_bits >= 0 &&
    obj.classical_bits <= 8
  ) {
    classicalBits = obj.classical_bits;
  } else {
    return null;
  }

  const seenC = new Set<number>();
  const seenQ = new Set<number>();
  const measurements: MeasurementOperation[] = [];
  for (const rawM of rawMeas) {
    if (!rawM || typeof rawM !== "object" || Array.isArray(rawM)) return null;
    const m = rawM as Record<string, unknown>;
    if (
      typeof m.qubit !== "number" ||
      !Number.isInteger(m.qubit) ||
      typeof m.classical_bit !== "number" ||
      !Number.isInteger(m.classical_bit) ||
      m.qubit < 0 ||
      m.qubit >= nQubits ||
      classicalBits === 0 ||
      m.classical_bit < 0 ||
      m.classical_bit >= classicalBits ||
      seenC.has(m.classical_bit) ||
      seenQ.has(m.qubit)
    ) {
      return null;
    }
    seenC.add(m.classical_bit);
    seenQ.add(m.qubit);
    measurements.push({ qubit: m.qubit, classical_bit: m.classical_bit });
  }

  return {
    schema_version: 1,
    qubits: nQubits,
    classical_bits: classicalBits,
    operations: cleanOps,
    measurements,
  };
}

function CircuitLabContent() {
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const activeAbortRef = useRef<AbortController | null>(null);
  const simSeqRef = useRef(0);
  const inFlightRef = useRef(false);
  const circuitVersionRef = useRef(0);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [qubits, setQubits] = useState(2);
  const [operations, setOperations] = useState<GateOperation[]>(DEFAULT_BELL_IR.operations);
  const [customMeasurements, setCustomMeasurements] = useState<MeasurementOperation[] | null>(null);
  const [explicitClassicalBits, setExplicitClassicalBits] = useState<number | null>(null);
  const [measureAll, setMeasureAll] = useState(true);
  const [shots, setShots] = useState(1024);
  const [autoSimulate, setAutoSimulate] = useState(false);
  const [templateChoice, setTemplateChoice] = useState("");
  const [loadedCircuitId, setLoadedCircuitId] = useState<string | null>(null);

  // Real-Hardware Noise Lab controls
  const [noiseEnabled, setNoiseEnabled] = useState(false);
  const [depol1q, setDepol1q] = useState(0.02);
  const [depol2q, setDepol2q] = useState(0.05);
  const [readoutErr, setReadoutErr] = useState(0.02);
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
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ msg: string; isError: boolean } | null>(null);
  const [draggedGate, setDraggedGate] = useState<GateName | null>(null);
  const hasAutoMountedRef = useRef(false);

  const cancelActiveSimulation = () => {
    simSeqRef.current += 1;
    if (activeAbortRef.current) {
      activeAbortRef.current.abort();
      activeAbortRef.current = null;
    }
    inFlightRef.current = false;
    setRunning(false);
  };

  useEffect(() => {
    return () => {
      if (activeAbortRef.current) activeAbortRef.current.abort();
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, []);

  const markModified = () => {
    circuitVersionRef.current += 1;
    if (simResult) {
      setStaleCircuit(true);
    }
  };

  const clampQubitSelectors = (n: number) => {
    setTargetQubit((prev) => (prev >= n ? 0 : prev));
    setControlQubit((prev) => {
      if (prev >= n) return 0;
      return prev;
    });
    setSecondTarget((prev) => {
      if (n < 2) return 0;
      if (prev >= n) return n - 1;
      return prev;
    });
  };

  const resolveDistinctPair = (g: GateName, n: number, currentCtrl: number, currentTgt: number, currentTgt2: number) => {
    if (n < 2) return;
    if ((g === "cx" || g === "cz") && currentCtrl === currentTgt) {
      setTargetQubit(currentCtrl === 0 ? 1 : 0);
    } else if (g === "swap" && currentTgt === currentTgt2) {
      setSecondTarget(currentTgt === 0 ? 1 : 0);
    }
  };

  const loadCircuitIR = (ir: CircuitIR, opts?: { preserveId?: string | null; resetSaveName?: string }) => {
    cancelActiveSimulation();
    circuitVersionRef.current += 1;
    setQubits(ir.qubits);
    setOperations(ir.operations);
    if (ir.measurements.length === 0) {
      setCustomMeasurements(null);
      setExplicitClassicalBits(null);
      setMeasureAll(false);
    } else if (isIdentityFullMeasurement(ir.qubits, ir.measurements) && ir.classical_bits === ir.qubits) {
      setCustomMeasurements(null);
      setExplicitClassicalBits(null);
      setMeasureAll(true);
    } else {
      setCustomMeasurements(ir.measurements);
      setExplicitClassicalBits(ir.classical_bits);
      setMeasureAll(false);
    }
    clampQubitSelectors(ir.qubits);
    if (ir.qubits >= 2) {
      setControlQubit(0);
      setTargetQubit((prev) => (prev >= ir.qubits ? Math.min(1, ir.qubits - 1) : prev));
      setSecondTarget((prev) => (prev >= ir.qubits || prev === 0 ? 1 : prev));
    }
    setSimId(undefined);
    setSimResult(null);
    setStaleCircuit(false);
    setStepIdx(0);
    setError(null);
    setOfflineFallbackNotice(null);
    setLoadedCircuitId(opts?.preserveId ?? null);
    if (opts?.resetSaveName !== undefined) setSaveName(opts.resetSaveName);
  };

  useEffect(() => {
    const circuitId = searchParams.get("circuit_id");
    if (circuitId) {
      let cancelled = false;
      api
        .getCircuit(circuitId)
        .then((saved) => {
          if (cancelled) return;
          const validated = validateLoadedIR(saved.circuit_ir);
          if (validated) {
            loadCircuitIR(validated, { preserveId: saved.id, resetSaveName: saved.name });
          } else {
            setError("Saved circuit has an invalid Circuit IR v1 payload.");
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : "Could not load saved circuit.");
          }
        });
      return () => {
        cancelled = true;
      };
    }

    const raw = searchParams.get("load");
    if (raw) {
      if (raw.length > 32 * 1024) {
        setError("Circuit payload in ?load= parameter exceeds maximum size (32 KB).");
        return;
      }
      try {
        const validated = validateLoadedIR(JSON.parse(raw));
        if (validated) {
          loadCircuitIR(validated);
        } else {
          setError("Ignored invalid circuit JSON passed in ?load= parameter.");
        }
      } catch {
        setError("Could not parse circuit JSON passed in ?load= parameter.");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const activeMeasurements: MeasurementOperation[] = customMeasurements
    ? customMeasurements
    : measureAll
    ? Array.from({ length: qubits }, (_, i) => ({ qubit: i, classical_bit: i }))
    : [];

  const activeCbits = customMeasurements
    ? Math.max(
        explicitClassicalBits ?? 0,
        ...customMeasurements.map((m) => m.classical_bit + 1)
      )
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
    if (operations.length >= 128) {
      setError("Circuit reached maximum allowed operations (128). Remove a gate before adding more.");
      return;
    }
    if (tgt < 0 || tgt >= qubits) {
      setError(`Target qubit q${tgt} is out of range for a ${qubits}-qubit circuit.`);
      return;
    }
    const meta = GATES.find((g) => g.name === gateName) || GATES[0];
    let op: GateOperation;
    if (meta.kind === "single") {
      op = { gate: gateName, controls: [], targets: [tgt], parameters: [] };
    } else if (meta.kind === "rotation") {
      const trimmed = theta.trim();
      const val = Number(trimmed);
      if (trimmed === "" || !Number.isFinite(val) || Math.abs(val) > 1e6) {
        setError("Rotation angle θ must be a finite number within [-1e6, 1e6] radians.");
        return;
      }
      op = { gate: gateName, controls: [], targets: [tgt], parameters: [val] };
    } else if (meta.kind === "controlled") {
      const c =
        ctrl !== undefined
          ? ctrl
          : controlQubit >= qubits || controlQubit === tgt
          ? tgt === 0
            ? Math.min(1, qubits - 1)
            : 0
          : controlQubit;
      if (c === tgt || c < 0 || c >= qubits) {
        setError("Need at least 2 qubits with distinct control and target.");
        return;
      }
      op = { gate: gateName, controls: [c], targets: [tgt], parameters: [] };
    } else {
      const s2 =
        tgt2 !== undefined
          ? tgt2
          : secondTarget >= qubits || secondTarget === tgt
          ? tgt === 0
            ? Math.min(1, qubits - 1)
            : 0
          : secondTarget;
      if (tgt === s2 || s2 < 0 || s2 >= qubits) {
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
    const clamped = Math.max(1, Math.min(8, n));
    if (clamped === qubits) return;
    cancelActiveSimulation();
    circuitVersionRef.current += 1;
    setQubits(clamped);
    setCustomMeasurements((prev) => {
      if (!prev) return null;
      const kept = prev.filter((m) => m.qubit < clamped && m.classical_bit < clamped);
      return kept.length > 0 ? kept : null;
    });
    setExplicitClassicalBits((prev) => (prev !== null ? Math.min(prev, clamped) : null));
    setOperations((prev) => prev.filter((op) => [...op.controls, ...op.targets].every((q) => q < clamped)));
    const nextTgt = targetQubit >= clamped ? 0 : targetQubit;
    const nextCtrl = controlQubit >= clamped ? 0 : controlQubit;
    const nextTgt2 = clamped < 2 ? 0 : secondTarget >= clamped ? clamped - 1 : secondTarget;
    setTargetQubit(nextTgt);
    setControlQubit(nextCtrl);
    setSecondTarget(nextTgt2);
    if (clamped >= 2) {
      if ((selectedGate === "cx" || selectedGate === "cz") && nextCtrl === nextTgt) {
        setTargetQubit(nextCtrl === 0 ? 1 : 0);
      } else if (selectedGate === "swap" && nextTgt === nextTgt2) {
        setSecondTarget(nextTgt === 0 ? 1 : 0);
      }
    }
    setSimId(undefined);
    setSimResult(null);
    setStaleCircuit(false);
    setStepIdx(0);
    setError(null);
    setOfflineFallbackNotice(null);
  };

  const scheduleScrollToResults = () => {
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const runOfflineWithGuard = (
    irToRun: CircuitIR,
    noiseConfig: NoiseConfig | undefined,
    notice: string,
    seq: number,
    startedVersion: number,
    scrollToResults: boolean
  ) => {
    try {
      const offlineRes = runOfflineSimulation(irToRun, shots, 42, true, noiseConfig);
      if (seq !== simSeqRef.current) return;
      setSimId(undefined);
      setSimResult(offlineRes);
      setStaleCircuit(circuitVersionRef.current !== startedVersion);
      setStepIdx(offlineRes.steps ? offlineRes.steps.length - 1 : 0);
      setOfflineFallbackNotice(notice);
      if (scrollToResults) scheduleScrollToResults();
    } catch (offlineErr) {
      if (seq !== simSeqRef.current) return;
      setError(offlineErr instanceof Error ? offlineErr.message : "Offline simulation failed.");
    }
  };

  const handleRunSimulation = async (irOverride?: CircuitIR, scrollToResults = false) => {
    if (scrollToResults && inFlightRef.current) return;
    if (activeAbortRef.current) {
      activeAbortRef.current.abort();
      activeAbortRef.current = null;
    }
    const seq = ++simSeqRef.current;
    const startedVersion = circuitVersionRef.current;
    const controller = new AbortController();
    activeAbortRef.current = controller;
    inFlightRef.current = true;
    setRunning(true);
    setError(null);
    const irToRun = irOverride || currentIR;
    const noiseConfig: NoiseConfig | undefined = noiseEnabled
      ? { enabled: true, depolarizing_1q: depol1q, depolarizing_2q: depol2q, readout_error: readoutErr }
      : undefined;

    // Zero-internet fallback when browser is explicitly offline
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      if (irToRun.qubits <= OFFLINE_MAX_QUBITS) {
        runOfflineWithGuard(
          irToRun,
          noiseConfig,
          "You are offline. Executed locally with the Offline Browser Engine (≤4q TS, step snapshots & Aer-aligned Kraus noise — not Qiskit Aer).",
          seq,
          startedVersion,
          scrollToResults
        );
      } else {
        setError(`Offline browser engine supports up to ${OFFLINE_MAX_QUBITS} qubits. Reduce qubits or reconnect for Qiskit Aer.`);
      }
      if (seq === simSeqRef.current) {
        activeAbortRef.current = null;
        inFlightRef.current = false;
        setRunning(false);
      }
      return;
    }

    try {
      const res = await api.simulate(irToRun, shots, undefined, true, noiseConfig, controller.signal);
      if (seq !== simSeqRef.current) return;
      setSimId(res.simulation_id);
      setSimResult(res.result);
      setStaleCircuit(circuitVersionRef.current !== startedVersion);
      setOfflineFallbackNotice(null);
      const lastStep = res.result.steps ? res.result.steps.length - 1 : 0;
      setStepIdx(lastStep);
      if (scrollToResults) scheduleScrollToResults();
    } catch (err) {
      if (seq !== simSeqRef.current) return;
      if (err instanceof ApiError && err.errorCode === "USER_ABORTED") return;
      if (
        err instanceof ApiError &&
        (err.errorCode === "NETWORK_ERROR" || err.errorCode === "TIMEOUT")
      ) {
        if (irToRun.qubits <= OFFLINE_MAX_QUBITS) {
          runOfflineWithGuard(
            irToRun,
            noiseConfig,
            "Backend unreachable — executed locally with the Offline Browser Engine (≤4q TS, step snapshots & Aer-aligned Kraus noise — not Qiskit Aer).",
            seq,
            startedVersion,
            scrollToResults
          );
        } else {
          setError(
            `${err.message} (Offline browser engine only supports up to ${OFFLINE_MAX_QUBITS} qubits; reduce qubits to simulate offline.)`
          );
        }
      } else {
        setError(err instanceof Error ? err.message : "Simulation failed.");
      }
    } finally {
      if (seq === simSeqRef.current) {
        activeAbortRef.current = null;
        inFlightRef.current = false;
        setRunning(false);
      }
    }
  };

  // Optional auto-simulate on edit (off by default for low-bandwidth devices)
  useEffect(() => {
    if (!autoSimulate) {
      hasAutoMountedRef.current = false;
      return;
    }
    if (!hasAutoMountedRef.current) {
      hasAutoMountedRef.current = true;
    }
    const t = setTimeout(() => {
      handleRunSimulation(currentIR, false);
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSimulate, qubits, operations, measureAll, customMeasurements, shots, noiseEnabled, depol1q, depol2q, readoutErr]);

  const handleSaveCircuit = async () => {
    if (saving) return;
    if (!getStoredUser()) {
      setSaveStatus({ msg: "Please sign in first to save circuits to your account.", isError: true });
      return;
    }
    if (!saveName.trim()) {
      setSaveStatus({ msg: "Enter a circuit name before saving.", isError: true });
      return;
    }
    setSaving(true);
    setSaveStatus(null);
    try {
      const payload = {
        name: saveName.trim(),
        description: `${qubits}-qubit circuit with ${operations.length} gate(s)`,
        circuit_ir: currentIR,
        tags: ["circuit-lab"],
      };
      if (loadedCircuitId) {
        await api.updateCircuit(loadedCircuitId, payload);
        setSaveStatus({ msg: "Updated saved circuit!", isError: false });
      } else {
        const created = await api.saveCircuit(payload);
        setLoadedCircuitId(created.id);
        setSaveStatus({ msg: "Saved to your Dashboard!", isError: false });
      }
    } catch (err) {
      setSaveStatus({ msg: err instanceof Error ? err.message : "Save failed.", isError: true });
    } finally {
      setSaving(false);
    }
  };

  const handleExportIR = () => {
    const blob = new Blob([JSON.stringify(currentIR, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qlearn-circuit-${qubits}q.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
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
    reader.onerror = () => {
      setError("Could not read JSON file from disk.");
    };
    reader.onload = () => {
      try {
        const validated = validateLoadedIR(JSON.parse(String(reader.result)));
        if (!validated) {
          setError("Invalid Circuit IR v1 JSON file.");
          return;
        }
        loadCircuitIR(validated);
      } catch {
        setError("Could not parse JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const steps = simResult?.steps;
  const activeStep = steps && steps[stepIdx] ? steps[stepIdx] : null;
  const qubitLabel = qubits === 1 ? "1 qubit" : `${qubits} qubits`;
  const gateLabel = operations.length === 1 ? "1 gate" : `${operations.length} gates`;
  const showOfflineBanner =
    simResult && (simResult.metadata.sdk === "offline_ts" || offlineFallbackNotice)
      ? offlineFallbackNotice || "Displayed result was computed by the Offline Browser Engine (≤4q TS — not Qiskit Aer)."
      : null;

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
            onClick={() => loadCircuitIR(DEFAULT_BELL_IR)}
            className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-cyan-400/50"
          >
            Bell Preset
          </button>
          <button
            onClick={() => {
              loadCircuitIR({
                schema_version: 1,
                qubits,
                classical_bits: measureAll ? qubits : 0,
                operations: [],
                measurements: measureAll
                  ? Array.from({ length: qubits }, (_, i) => ({ qubit: i, classical_bit: i }))
                  : [],
              });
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
            value={templateChoice}
            onChange={(e) => {
              const key = e.target.value;
              const map: Record<string, { q: number; ops: GateOperation[] }> = {
                bell: { q: 2, ops: DEFAULT_BELL_IR.operations },
                super: { q: 1, ops: [{ gate: "h", controls: [], targets: [0], parameters: [] }] },
                phase: { q: 1, ops: [{ gate: "h", controls: [], targets: [0], parameters: [] }, { gate: "s", controls: [], targets: [0], parameters: [] }] },
                ghz: { q: 3, ops: [{ gate: "h", controls: [], targets: [0], parameters: [] }, { gate: "cx", controls: [0], targets: [1], parameters: [] }, { gate: "cx", controls: [1], targets: [2], parameters: [] }] },
              };
              const preset = map[key];
              if (preset) {
                loadCircuitIR({
                  schema_version: 1,
                  qubits: preset.q,
                  classical_bits: preset.q,
                  operations: preset.ops,
                  measurements: Array.from({ length: preset.q }, (_, i) => ({ qubit: i, classical_bit: i })),
                });
              }
              setTemplateChoice("");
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
          {qubitLabel} · {gateLabel} · IR v1
        </span>
      </div>

      {/* Draggable Gate Palette */}
      <div className="quantum-card p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            <strong className="text-slate-200">Drag & Drop Palette:</strong> Drag any gate chip directly onto a qubit wire below (or select & click Add Gate).
          </span>
          <label className="flex items-center gap-1.5 text-cyan-300">
            <input
              type="checkbox"
              checked={autoSimulate}
              onChange={(e) => setAutoSimulate(e.target.checked)}
              aria-label="Auto-simulate on edit"
            />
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
              onClick={() => {
                setSelectedGate(g.name);
                resolveDistinctPair(g.name, qubits, controlQubit, targetQubit, secondTarget);
              }}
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
            disabled={qubits <= 1}
            onClick={() => qubits > 1 && handleQubitCountChange(qubits - 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#080d19] text-sm font-bold text-slate-200 hover:border-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Remove qubit"
          >
            −
          </button>
          <span className="w-6 text-center font-mono text-sm font-bold text-white">{qubits}</span>
          <button
            type="button"
            disabled={qubits >= 8}
            onClick={() => qubits < 8 && handleQubitCountChange(qubits + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#080d19] text-sm font-bold text-slate-200 hover:border-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Add qubit"
          >
            +
          </button>
        </div>

        <div>
          <label htmlFor="cl-selected-gate" className="mb-1 block text-xs font-medium text-slate-300">Selected Gate</label>
          <select
            id="cl-selected-gate"
            aria-label="Selected gate"
            value={selectedGate}
            onChange={(e) => {
              const g = e.target.value as GateName;
              setSelectedGate(g);
              resolveDistinctPair(g, qubits, controlQubit, targetQubit, secondTarget);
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
              <label htmlFor="cl-control-qubit" className="mb-1 block text-xs font-medium text-slate-300">Control</label>
              <select
                id="cl-control-qubit"
                aria-label="Control qubit"
                value={controlQubit}
                onChange={(e) => {
                  const nextC = Number(e.target.value);
                  setControlQubit(nextC);
                  if (nextC === targetQubit && qubits >= 2) {
                    setTargetQubit(nextC === 0 ? 1 : 0);
                  }
                }}
                className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-2 py-2 text-xs text-white"
              >
                {Array.from({ length: qubits }, (_, i) => (
                  <option key={i} value={i}>q{i}</option>
                ))}
              </select>
            </div>
          )}
          <div className="flex-1">
            <label htmlFor="cl-target-qubit" className="mb-1 block text-xs font-medium text-slate-300">Target</label>
            <select
              id="cl-target-qubit"
              aria-label="Target qubit"
              value={targetQubit}
              onChange={(e) => {
                const nextT = Number(e.target.value);
                setTargetQubit(nextT);
                if ((gateMeta.kind === "controlled") && nextT === controlQubit && qubits >= 2) {
                  setControlQubit(nextT === 0 ? 1 : 0);
                } else if (gateMeta.kind === "swap" && nextT === secondTarget && qubits >= 2) {
                  setSecondTarget(nextT === 0 ? 1 : 0);
                }
              }}
              className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-2 py-2 text-xs text-white"
            >
              {Array.from({ length: qubits }, (_, i) => (
                <option key={i} value={i}>q{i}</option>
              ))}
            </select>
          </div>
          {gateMeta.kind === "swap" && (
            <div className="flex-1">
              <label htmlFor="cl-second-target" className="mb-1 block text-xs font-medium text-slate-300">With</label>
              <select
                id="cl-second-target"
                aria-label="Second SWAP qubit"
                value={secondTarget}
                onChange={(e) => {
                  const nextS = Number(e.target.value);
                  setSecondTarget(nextS);
                  if (nextS === targetQubit && qubits >= 2) {
                    setTargetQubit(nextS === 0 ? 1 : 0);
                  }
                }}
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
              <label htmlFor="cl-theta" className="mb-1 block text-xs font-medium text-slate-300">θ (rad)</label>
              <input
                id="cl-theta"
                aria-label="Rotation angle in radians"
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
            onChange={(e) => {
              setShots(Number(e.target.value));
              markModified();
            }}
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
              onChange={(e) => {
                setNoiseEnabled(e.target.checked);
                markModified();
              }}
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
                onChange={(e) => {
                  setDepol1q(Number(e.target.value));
                  markModified();
                }}
                aria-label="1-Qubit depolarizing error rate"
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
                onChange={(e) => {
                  setDepol2q(Number(e.target.value));
                  markModified();
                }}
                aria-label="2-Qubit depolarizing error rate"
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
                onChange={(e) => {
                  setReadoutErr(Number(e.target.value));
                  markModified();
                }}
                aria-label="Readout flip error rate"
                className="w-full accent-rose-400"
              />
            </label>
          </div>
        )}
      </div>

      {showOfflineBanner && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>{showOfflineBanner}</span>
        </div>
      )}
      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}
      {staleCircuit && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-200">
          Circuit or simulation settings modified since last run. Click <strong>Run Simulation</strong> so visual outputs and QT reflect your latest settings.
        </p>
      )}

      {/* Interactive Circuit Wire Diagram with Multi-Qubit Vertical Connectors & Drop Zones */}
      <div className="quantum-card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">
            Circuit Diagram ({qubitLabel} · {gateLabel})
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            {customMeasurements && (
              <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[11px] text-violet-200">
                Custom measurements: {customMeasurements.map((m) => `q${m.qubit}→c${m.classical_bit}`).join(", ")}
              </span>
            )}
            {!customMeasurements && !measureAll && (
              <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-200">
                Implicit measure_all() active on run
              </span>
            )}
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={measureAll}
                onChange={(e) => {
                  setCustomMeasurements(null);
                  setExplicitClassicalBits(null);
                  setMeasureAll(e.target.checked);
                  markModified();
                }}
                aria-label="Explicitly measure all qubits"
              />
              Explicit Measure All
            </label>
          </div>
        </div>

        <div className="overflow-x-auto">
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
                    const isHighlighted = !staleCircuit && activeStep && activeStep.step_index === idx + 1;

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
                  {(() => {
                    const meas = activeMeasurements.find((m) => m.qubit === q);
                    if (!meas) return null;
                    return (
                      <div
                        title={`Measured into classical bit c${meas.classical_bit}`}
                        className="relative z-10 ml-auto flex h-8 min-w-[2.5rem] shrink-0 items-center justify-center rounded-md border border-violet-400/50 bg-violet-600/30 px-1 font-mono text-[10px] font-bold text-violet-200"
                      >
                        {customMeasurements ? `M→c${meas.classical_bit}` : "M"}
                      </div>
                    );
                  })()}
                </div>
              </div>
            ))}
          </div>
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
            maxLength={150}
            onChange={(e) => setSaveName(e.target.value)}
            placeholder="Name this circuit to save..."
            aria-label="Circuit name to save"
            className="rounded-lg border border-slate-700 bg-[#080f24] px-3 py-1.5 text-xs text-white"
          />
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveCircuit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/50 bg-indigo-600/20 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-600/30 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : loadedCircuitId ? "Update Circuit" : "Save Circuit"}
          </button>
          {saveStatus && (
            <span className={`text-xs ${saveStatus.isError ? "text-rose-300" : "text-emerald-300"}`}>
              {saveStatus.msg}
            </span>
          )}
        </div>
      </div>

      {/* Step-by-Step Gate Playback Scrubber */}
      {steps && steps.length > 0 && activeStep && (
        <div className="quantum-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex flex-wrap items-center gap-2 text-sm font-bold text-white">
                <span>
                  Step-by-Step State Snapshot ({activeStep.step_index} / {steps.length - 1}: {activeStep.label})
                </span>
                {staleCircuit && (
                  <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-200">
                    Previous run
                  </span>
                )}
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
