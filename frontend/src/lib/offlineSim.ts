/**
 * Zero-Internet Client-Side Quantum Statevector Engine (<= 4 qubits).
 *
 * Used strictly as an offline/network-unreachable fallback inside Circuit Lab.
 * Supports:
 * - All 12 canonical gates (h, x, y, z, s, t, rx, ry, rz, cx, cz, swap)
 * - Exact q0_left bitstring ordering and reduced single-qubit Bloch vectors via partial trace
 * - Optional gate-by-gate intermediate state snapshots (`steps`) for step-locked playback
 * - Optional Monte Carlo Kraus depolarizing (1q/2q) + symmetric readout error Noise Lab
 *
 * Always labelled transparently as "Offline Browser Engine (<=4q TS — Not Qiskit Aer)".
 */

import type {
  BlochVector,
  CircuitIR,
  GateOperation,
  NoiseConfig,
  NoiseSimulationResult,
  SimulationResult,
  SimulationStep,
  StatevectorEntry,
} from "./types";

interface C {
  re: number;
  im: number;
}

const INV_SQRT2 = 1 / Math.SQRT2;
const Z: C = { re: 0, im: 0 };
const O: C = { re: 1, im: 0 };
const M: C = { re: -1, im: 0 };
const I: C = { re: 0, im: 1 };
const MI: C = { re: 0, im: -1 };

function cMul(a: C, b: C): C {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}

function cAdd(a: C, b: C): C {
  return { re: a.re + b.re, im: a.im + b.im };
}

function pauliMatrix(p: 0 | 1 | 2 | 3): [[C, C], [C, C]] {
  if (p === 1) return [[Z, O], [O, Z]]; // X
  if (p === 2) return [[Z, MI], [I, Z]]; // Y
  if (p === 3) return [[O, Z], [Z, M]]; // Z
  return [[O, Z], [Z, O]]; // I
}

function singleQubitMatrix(op: GateOperation): [[C, C], [C, C]] {
  const theta = op.parameters?.[0] ?? 0;

  switch (op.gate) {
    case "h":
      return [
        [{ re: INV_SQRT2, im: 0 }, { re: INV_SQRT2, im: 0 }],
        [{ re: INV_SQRT2, im: 0 }, { re: -INV_SQRT2, im: 0 }],
      ];
    case "x":
      return [[Z, O], [O, Z]];
    case "y":
      return [[Z, MI], [I, Z]];
    case "z":
      return [[O, Z], [Z, M]];
    case "s":
      return [[O, Z], [Z, I]];
    case "t":
      return [
        [O, Z],
        [Z, { re: Math.cos(Math.PI / 4), im: Math.sin(Math.PI / 4) }],
      ];
    case "rx": {
      const c = Math.cos(theta / 2);
      const s = Math.sin(theta / 2);
      return [
        [{ re: c, im: 0 }, { re: 0, im: -s }],
        [{ re: 0, im: -s }, { re: c, im: 0 }],
      ];
    }
    case "ry": {
      const c = Math.cos(theta / 2);
      const s = Math.sin(theta / 2);
      return [
        [{ re: c, im: 0 }, { re: -s, im: 0 }],
        [{ re: s, im: 0 }, { re: c, im: 0 }],
      ];
    }
    case "rz": {
      const c = Math.cos(theta / 2);
      const s = Math.sin(theta / 2);
      return [
        [{ re: c, im: -s }, Z],
        [Z, { re: c, im: s }],
      ];
    }
    default:
      throw new Error(`Unsupported single-qubit gate in offline engine: ${op.gate}`);
  }
}

function applySingleU(psi: C[], dim: number, tgt: number, u: [[C, C], [C, C]]): void {
  const mask = 1 << tgt;
  for (let i = 0; i < dim; i++) {
    if ((i & mask) === 0) {
      const j = i | mask;
      const a0 = psi[i];
      const a1 = psi[j];
      psi[i] = cAdd(cMul(u[0][0], a0), cMul(u[0][1], a1));
      psi[j] = cAdd(cMul(u[1][0], a0), cMul(u[1][1], a1));
    }
  }
}

function applyOp(psi: C[], dim: number, op: GateOperation): void {
  if (op.gate === "cx") {
    const ctrlMask = 1 << op.controls[0];
    const tgtMask = 1 << op.targets[0];
    for (let i = 0; i < dim; i++) {
      if ((i & ctrlMask) !== 0 && (i & tgtMask) === 0) {
        const j = i | tgtMask;
        const tmp = psi[i];
        psi[i] = psi[j];
        psi[j] = tmp;
      }
    }
  } else if (op.gate === "cz") {
    const ctrlMask = 1 << op.controls[0];
    const tgtMask = 1 << op.targets[0];
    for (let i = 0; i < dim; i++) {
      if ((i & ctrlMask) !== 0 && (i & tgtMask) !== 0) {
        psi[i] = { re: -psi[i].re, im: -psi[i].im };
      }
    }
  } else if (op.gate === "swap") {
    const m1 = 1 << op.targets[0];
    const m2 = 1 << op.targets[1];
    for (let i = 0; i < dim; i++) {
      if ((i & m1) !== 0 && (i & m2) === 0) {
        const j = (i ^ m1) | m2;
        const tmp = psi[i];
        psi[i] = psi[j];
        psi[j] = tmp;
      }
    }
  } else {
    applySingleU(psi, dim, op.targets[0], singleQubitMatrix(op));
  }
}

function computeBlochVectors(psi: C[], n: number, dim: number): BlochVector[] {
  const vectors: BlochVector[] = [];
  for (let q = 0; q < n; q++) {
    const mask = 1 << q;
    let r00 = 0;
    let r11 = 0;
    let r01Re = 0;
    let r01Im = 0;
    for (let i = 0; i < dim; i++) {
      if ((i & mask) === 0) {
        const j = i | mask;
        const a0 = psi[i];
        const a1 = psi[j];
        r00 += a0.re * a0.re + a0.im * a0.im;
        r11 += a1.re * a1.re + a1.im * a1.im;
        r01Re += a0.re * a1.re + a0.im * a1.im;
        r01Im += a0.im * a1.re - a0.re * a1.im;
      }
    }
    const x = 2 * r01Re;
    const y = -2 * r01Im;
    const z = r00 - r11;
    const radius = Math.sqrt(Math.max(0, x * x + y * y + z * z));
    const purity = r00 * r00 + r11 * r11 + 2 * (r01Re * r01Re + r01Im * r01Im);
    vectors.push({
      qubit: q,
      x: Number(x.toFixed(6)),
      y: Number(y.toFixed(6)),
      z: Number(z.toFixed(6)),
      radius: Number(radius.toFixed(6)),
      purity: Number(purity.toFixed(6)),
      entangled: radius < 1 - 1e-6,
    });
  }
  return vectors;
}

function probsFromPsi(psi: C[], n: number, dim: number): Record<string, number> {
  const raw: Record<string, number> = {};
  for (let idx = 0; idx < dim; idx++) {
    const a = psi[idx];
    const prob = a.re * a.re + a.im * a.im;
    const canonical = idx.toString(2).padStart(n, "0").split("").reverse().join("");
    raw[canonical] = Number(prob.toFixed(8));
  }
  const sorted: Record<string, number> = {};
  for (const k of Object.keys(raw).sort()) sorted[k] = raw[k];
  return sorted;
}

function describeStep(op: GateOperation | null, bloch: BlochVector[], probs: Record<string, number>): string {
  const topStr = Object.entries(probs)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .filter(([, v]) => v > 1e-4)
    .map(([k, v]) => `|${k}⟩=${(v * 100).toFixed(1)}%`)
    .join(", ");
  const entangled = bloch.filter((b) => b.entangled).map((b) => b.qubit);
  const entNote = entangled.length > 0 ? ` Entangled qubit(s): [${entangled.join(", ")}].` : " All qubits separable (purity 1.0).";
  if (!op) return `Initial state prepared: |0…0⟩ (${topStr}).`;
  const g = op.gate.toUpperCase();
  const label = op.controls.length
    ? `${g}(ctrl=q${op.controls[0]}, tgt=q${op.targets[0]})`
    : op.parameters.length
    ? `${g}(θ=${op.parameters[0].toFixed(3)} rad, q${op.targets[0]})`
    : op.targets.length === 2
    ? `${g}(q${op.targets[0]}, q${op.targets[1]})`
    : `${g}(q${op.targets[0]})`;
  return `After ${label}: top states ${topStr}.${entNote}`;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function formatOutcome(
  idx: number,
  n: number,
  hasExplicit: boolean,
  classicalBits: number,
  sortedMeas: { qubit: number; classical_bit: number }[]
): string {
  if (hasExplicit) {
    const bits = Array(classicalBits).fill("0");
    for (const m of sortedMeas) {
      bits[m.classical_bit] = ((idx >> m.qubit) & 1) === 1 ? "1" : "0";
    }
    return bits.join("");
  }
  return idx.toString(2).padStart(n, "0").split("").reverse().join("");
}

export const OFFLINE_MAX_QUBITS = 4;

export function runOfflineSimulation(
  ir: CircuitIR,
  shots = 1024,
  seed: number | null = null,
  includeSteps = false,
  noiseConfig?: NoiseConfig
): SimulationResult {
  if (ir.qubits < 1 || ir.qubits > OFFLINE_MAX_QUBITS) {
    throw new Error(
      `Offline browser fallback supports 1 to ${OFFLINE_MAX_QUBITS} qubits. Reconnect to use Qiskit Aer for up to 8 qubits.`
    );
  }
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const n = ir.qubits;
  const dim = 1 << n;
  const psi: C[] = Array.from({ length: dim }, () => ({ re: 0, im: 0 }));
  psi[0] = { re: 1, im: 0 };

  const captureSteps = includeSteps && ir.operations.length <= 32;
  const steps: SimulationStep[] = [];
  if (captureSteps) {
    const initProbs = probsFromPsi(psi, n, dim);
    const initBloch = computeBlochVectors(psi, n, dim);
    steps.push({
      step_index: 0,
      label: "Initial |0…0⟩",
      gate: null,
      controls: [],
      targets: [],
      parameters: [],
      probabilities: initProbs,
      bloch_vectors: initBloch,
      narration: describeStep(null, initBloch, initProbs),
    });
  }

  for (let sIdx = 0; sIdx < ir.operations.length; sIdx++) {
    const op = ir.operations[sIdx];
    applyOp(psi, dim, op);
    if (captureSteps) {
      const pStep = probsFromPsi(psi, n, dim);
      const bStep = computeBlochVectors(psi, n, dim);
      const label = op.controls.length
        ? `${op.gate.toUpperCase()}(${op.controls[0]}→${op.targets[0]})`
        : op.parameters.length
        ? `${op.gate.toUpperCase()}(${op.parameters[0].toFixed(2)}, q${op.targets[0]})`
        : op.targets.length === 2
        ? `${op.gate.toUpperCase()}(q${op.targets[0]},q${op.targets[1]})`
        : `${op.gate.toUpperCase()}(q${op.targets[0]})`;
      steps.push({
        step_index: sIdx + 1,
        label,
        gate: op.gate,
        controls: op.controls,
        targets: op.targets,
        parameters: op.parameters,
        probabilities: pStep,
        bloch_vectors: bStep,
        narration: describeStep(op, bStep, pStep),
      });
    }
  }

  let normSq = 0;
  const entries: StatevectorEntry[] = [];
  const idealProbsRaw: Record<string, number> = {};
  const cumulative: number[] = [];

  for (let idx = 0; idx < dim; idx++) {
    const a = psi[idx];
    const prob = a.re * a.re + a.im * a.im;
    const mag = Math.sqrt(prob);
    normSq += prob;
    cumulative.push(normSq);

    const qiskitBits = idx.toString(2).padStart(n, "0");
    const canonicalBits = qiskitBits.split("").reverse().join("");
    idealProbsRaw[canonicalBits] = Number(prob.toFixed(8));
    entries.push({
      basis: canonicalBits,
      qiskit_basis: qiskitBits,
      real: Number(a.re.toFixed(8)),
      imag: Number(a.im.toFixed(8)),
      magnitude: Number(mag.toFixed(8)),
      phase_rad: mag > 1e-10 ? Number(Math.atan2(a.im, a.re).toFixed(6)) : 0,
      probability: Number(prob.toFixed(8)),
    });
  }

  entries.sort((a, b) => a.basis.localeCompare(b.basis));
  const idealProbs: Record<string, number> = {};
  for (const k of Object.keys(idealProbsRaw).sort()) idealProbs[k] = idealProbsRaw[k];
  const blochVectors = computeBlochVectors(psi, n, dim);

  // Deterministic/seeded finite-shot sampling
  const safeShots = Math.max(1, Math.min(shots, 8192));
  const baseSeed = seed ?? ((Date.now() & 0xffffffff) >>> 0);
  const rng = mulberry32(baseSeed);
  const hasExplicit = ir.measurements.length > 0;
  const sortedMeas = [...ir.measurements].sort((a, b) => a.classical_bit - b.classical_bit);
  const countsMap: Record<string, number> = {};
  const totalNorm = normSq > 0 ? normSq : 1;

  for (let s = 0; s < safeShots; s++) {
    const r = rng() * totalNorm;
    let lo = 0;
    let hi = dim - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cumulative[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const key = formatOutcome(lo, n, hasExplicit, ir.classical_bits, sortedMeas);
    countsMap[key] = (countsMap[key] ?? 0) + 1;
  }

  const counts: Record<string, number> = {};
  const shotProbs: Record<string, number> = {};
  const rawCounts: Record<string, number> = {};
  for (const k of Object.keys(countsMap).sort()) {
    counts[k] = countsMap[k];
    shotProbs[k] = Number((countsMap[k] / safeShots).toFixed(6));
    rawCounts[k.split("").reverse().join("")] = countsMap[k];
  }

  // Optional Monte Carlo Kraus depolarizing + readout error simulation (<= 4q client fallback)
  let noiseResult: NoiseSimulationResult | undefined;
  if (noiseConfig?.enabled) {
    const p1 = Math.max(0, Math.min(0.2, noiseConfig.depolarizing_1q));
    const p2 = Math.max(0, Math.min(0.4, noiseConfig.depolarizing_2q));
    const pr = Math.max(0, Math.min(0.2, noiseConfig.readout_error));
    const nRng = mulberry32((baseSeed ^ 0x9e3779b9) >>> 0);
    const noisyShots = Math.min(safeShots, 2048);
    const noisyCountsMap: Record<string, number> = {};

    for (let s = 0; s < noisyShots; s++) {
      const traj: C[] = Array.from({ length: dim }, () => ({ re: 0, im: 0 }));
      traj[0] = { re: 1, im: 0 };
      for (const op of ir.operations) {
        applyOp(traj, dim, op);
        const is2q = op.gate === "cx" || op.gate === "cz" || op.gate === "swap";
        if (is2q && p2 > 0 && nRng() < p2) {
          // Sample uniformly among the 15 non-identity 2-qubit Pauli errors (exact depolarizing channel)
          const qA = op.controls.length ? op.controls[0] : op.targets[0];
          const qB = op.controls.length ? op.targets[0] : op.targets[1];
          const errIdx = 1 + Math.floor(nRng() * 15);
          const pA = (errIdx >> 2) as 0 | 1 | 2 | 3;
          const pB = (errIdx & 3) as 0 | 1 | 2 | 3;
          if (pA !== 0) applySingleU(traj, dim, qA, pauliMatrix(pA));
          if (pB !== 0) applySingleU(traj, dim, qB, pauliMatrix(pB));
        } else if (!is2q && p1 > 0 && nRng() < p1) {
          const pErr = (1 + Math.floor(nRng() * 3)) as 1 | 2 | 3;
          applySingleU(traj, dim, op.targets[0], pauliMatrix(pErr));
        }
      }
      // Sample projective outcome from trajectory
      let acc = 0;
      const targetR = nRng();
      let chosen = dim - 1;
      for (let i = 0; i < dim; i++) {
        acc += traj[i].re * traj[i].re + traj[i].im * traj[i].im;
        if (acc >= targetR) {
          chosen = i;
          break;
        }
      }
      let outBits = formatOutcome(chosen, n, hasExplicit, ir.classical_bits, sortedMeas);
      if (pr > 0) {
        outBits = outBits
          .split("")
          .map((ch) => (nRng() < pr ? (ch === "0" ? "1" : "0") : ch))
          .join("");
      }
      noisyCountsMap[outBits] = (noisyCountsMap[outBits] ?? 0) + 1;
    }

    const noisyCounts: Record<string, number> = {};
    const noisyProbs: Record<string, number> = {};
    for (const k of Object.keys(noisyCountsMap).sort()) {
      noisyCounts[k] = noisyCountsMap[k];
      noisyProbs[k] = Number((noisyCountsMap[k] / noisyShots).toFixed(6));
    }
    const allKeys = new Set([...Object.keys(shotProbs), ...Object.keys(noisyProbs)]);
    let bc = 0;
    let l1 = 0;
    allKeys.forEach((k) => {
      const pi = shotProbs[k] ?? 0;
      const pn = noisyProbs[k] ?? 0;
      bc += Math.sqrt(Math.max(0, pi) * Math.max(0, pn));
      l1 += Math.abs(pi - pn);
    });
    noiseResult = {
      enabled: true,
      model: "Offline Browser Monte Carlo Kraus Noise (Depolarizing + Readout — Not Qiskit Aer)",
      parameters: {
        depolarizing_1q: Number(p1.toFixed(4)),
        depolarizing_2q: Number(p2.toFixed(4)),
        readout_error: Number(pr.toFixed(4)),
      },
      noisy_counts: noisyCounts,
      noisy_shot_probabilities: noisyProbs,
      distribution_fidelity: Number(Math.min(1, bc * bc).toFixed(4)),
      total_variation_distance: Number((0.5 * l1).toFixed(4)),
    };
  }

  const elapsed = (typeof performance !== "undefined" ? performance.now() : Date.now()) - t0;

  return {
    bit_order: "q0_left",
    counts_bit_order: hasExplicit
      ? `c0_left (${sortedMeas.map((m) => `c${m.classical_bit}=q${m.qubit}`).join(", ")})`
      : "q0_left",
    qiskit_bit_order: "little_endian_q0_right",
    measured_qubits: hasExplicit ? sortedMeas.map((m) => m.qubit) : Array.from({ length: n }, (_, i) => i),
    partial_measurement: hasExplicit && sortedMeas.length < n,
    measurement_model: "terminal_only_offline_js",
    explicit_measurements: hasExplicit,
    qubits: n,
    classical_bits: hasExplicit ? ir.classical_bits : n,
    shots: safeShots,
    seed,
    statevector_norm: Number(Math.sqrt(normSq).toFixed(8)),
    statevector: entries,
    probabilities: idealProbs,
    counts,
    shot_probabilities: shotProbs,
    qiskit_raw_counts: rawCounts,
    bloch_vectors: blochVectors,
    steps: captureSteps ? steps : undefined,
    noise_simulation: noiseResult,
    metadata: {
      sdk: "offline_ts",
      qiskit_version: "offline",
      qiskit_aer_version: "offline",
      simulator_backend: noiseResult
        ? "Offline Browser Engine (≤4q TS · Kraus Noise — Not Qiskit Aer)"
        : "Offline Browser Engine (≤4q TS — Not Qiskit Aer)",
      runtime_ms: Number(elapsed.toFixed(2)),
      gate_count: ir.operations.length,
      circuit_depth: ir.operations.length,
      steps_included: captureSteps,
      steps_omitted_reason: captureSteps ? null : "Step snapshots are capped at 32 operations offline.",
    },
  };
}
