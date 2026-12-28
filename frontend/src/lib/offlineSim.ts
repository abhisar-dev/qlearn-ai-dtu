/**
 * Zero-Internet Client-Side Quantum Statevector Engine (<= 4 qubits).
 *
 * Used strictly as an offline/network-unreachable fallback inside Circuit Lab.
 * Always labelled transparently as "Offline Browser Engine (<=4q TS — Not Qiskit Aer)".
 * Matches Qiskit's canonical q0_left bitstring ordering and reduced Bloch partial-trace math.
 */

import type { BlochVector, CircuitIR, GateOperation, SimulationResult, StatevectorEntry } from "./types";

interface C {
  re: number;
  im: number;
}

const INV_SQRT2 = 1 / Math.SQRT2;

function cMul(a: C, b: C): C {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}

function cAdd(a: C, b: C): C {
  return { re: a.re + b.re, im: a.im + b.im };
}

function singleQubitMatrix(op: GateOperation): [[C, C], [C, C]] {
  const Z: C = { re: 0, im: 0 };
  const O: C = { re: 1, im: 0 };
  const M: C = { re: -1, im: 0 };
  const I: C = { re: 0, im: 1 };
  const MI: C = { re: 0, im: -1 };
  const theta = op.parameters?.[0] ?? 0;

  switch (op.gate) {
    case "h":
      return [
        [{ re: INV_SQRT2, im: 0 }, { re: INV_SQRT2, im: 0 }],
        [{ re: INV_SQRT2, im: 0 }, { re: -INV_SQRT2, im: 0 }],
      ];
    case "x":
      return [
        [Z, O],
        [O, Z],
      ];
    case "y":
      return [
        [Z, MI],
        [I, Z],
      ];
    case "z":
      return [
        [O, Z],
        [Z, M],
      ];
    case "s":
      return [
        [O, Z],
        [Z, I],
      ];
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

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const OFFLINE_MAX_QUBITS = 4;

export function runOfflineSimulation(
  ir: CircuitIR,
  shots = 1024,
  seed: number | null = null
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

  // Apply gates using Qiskit's internal bit ordering (bit q at (idx >> q) & 1)
  for (const op of ir.operations) {
    if (op.gate === "cx") {
      const ctrl = op.controls[0];
      const tgt = op.targets[0];
      const ctrlMask = 1 << ctrl;
      const tgtMask = 1 << tgt;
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
      const tgt = op.targets[0];
      const mask = 1 << tgt;
      const u = singleQubitMatrix(op);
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
  for (const k of Object.keys(idealProbsRaw).sort()) {
    idealProbs[k] = idealProbsRaw[k];
  }

  // Exact reduced single-qubit Bloch vectors via partial trace
  const blochVectors: BlochVector[] = [];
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
        // a0 * conj(a1)
        r01Re += a0.re * a1.re + a0.im * a1.im;
        r01Im += a0.im * a1.re - a0.re * a1.im;
      }
    }
    const x = 2 * r01Re;
    const y = -2 * r01Im;
    const z = r00 - r11;
    const radius = Math.sqrt(Math.max(0, x * x + y * y + z * z));
    const purity = r00 * r00 + r11 * r11 + 2 * (r01Re * r01Re + r01Im * r01Im);
    blochVectors.push({
      qubit: q,
      x: Number(x.toFixed(6)),
      y: Number(y.toFixed(6)),
      z: Number(z.toFixed(6)),
      radius: Number(radius.toFixed(6)),
      purity: Number(purity.toFixed(6)),
      entangled: radius < 1 - 1e-6,
    });
  }

  // Deterministic/seeded finite-shot sampling
  const safeShots = Math.max(1, Math.min(shots, 8192));
  const rng = mulberry32(seed ?? ((Date.now() & 0xffffffff) >>> 0));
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
    let key: string;
    if (hasExplicit) {
      const bits = Array(ir.classical_bits).fill("0");
      for (const m of sortedMeas) {
        bits[m.classical_bit] = ((lo >> m.qubit) & 1) === 1 ? "1" : "0";
      }
      key = bits.join("");
    } else {
      key = lo.toString(2).padStart(n, "0").split("").reverse().join("");
    }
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
    metadata: {
      sdk: "offline_ts",
      qiskit_version: "offline",
      qiskit_aer_version: "offline",
      simulator_backend: "Offline Browser Engine (≤4q TS — Not Qiskit Aer)",
      runtime_ms: Number(elapsed.toFixed(2)),
      gate_count: ir.operations.length,
      circuit_depth: ir.operations.length,
      steps_included: false,
      steps_omitted_reason: "Step playback requires the backend Qiskit Aer engine.",
    },
  };
}
