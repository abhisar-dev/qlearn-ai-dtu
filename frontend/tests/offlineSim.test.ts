import assert from "node:assert/strict";
import test from "node:test";
import { OFFLINE_MAX_QUBITS, runOfflineSimulation } from "../src/lib/offlineSim.ts";
import type { CircuitIR } from "../src/lib/types.ts";

test("all 12 canonical gates preserve normalization and produce exact physics", () => {
  const bell: CircuitIR = {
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
  const rBell = runOfflineSimulation(bell, 1024, 42, true);
  assert.equal(rBell.statevector_norm, 1);
  assert.equal(rBell.probabilities["00"], 0.5);
  assert.equal(rBell.probabilities["11"], 0.5);
  assert.equal(rBell.probabilities["01"], 0);
  assert.equal(rBell.probabilities["10"], 0);
  assert.equal(rBell.bloch_vectors[0].entangled, true);
  assert.equal(rBell.bloch_vectors[0].purity, 0.5);
  assert.equal(rBell.bloch_vectors[0].radius, 0);

  // Steps: initial + H(0) + CX(0->1)
  assert.equal(rBell.steps?.length, 3);
  assert.equal(rBell.steps?.[1].bloch_vectors[0].entangled, false);
  assert.equal(rBell.steps?.[1].bloch_vectors[0].x, 1);
  assert.equal(rBell.steps?.[2].bloch_vectors[0].entangled, true);

  // Exercise remaining gates (x, y, z, s, t, rx, ry, rz, cz, swap)
  const allGates: CircuitIR = {
    schema_version: 1,
    qubits: 3,
    classical_bits: 3,
    operations: [
      { gate: "x", controls: [], targets: [0], parameters: [] },
      { gate: "y", controls: [], targets: [1], parameters: [] },
      { gate: "z", controls: [], targets: [0], parameters: [] },
      { gate: "s", controls: [], targets: [1], parameters: [] },
      { gate: "t", controls: [], targets: [2], parameters: [] },
      { gate: "rx", controls: [], targets: [0], parameters: [Math.PI / 3] },
      { gate: "ry", controls: [], targets: [1], parameters: [Math.PI / 4] },
      { gate: "rz", controls: [], targets: [2], parameters: [Math.PI / 5] },
      { gate: "cz", controls: [0], targets: [1], parameters: [] },
      { gate: "swap", controls: [], targets: [1, 2], parameters: [] },
    ],
    measurements: [],
  };
  const rAll = runOfflineSimulation(allGates, 512, 99);
  assert.ok(Math.abs(rAll.statevector_norm - 1) < 1e-6);
  const totalCounts = Object.values(rAll.counts).reduce((a, b) => a + b, 0);
  assert.equal(totalCounts, 512);
});

test("q0_left ordering, explicit partial measurement mapping, and H·S=+Y pole", () => {
  const x0: CircuitIR = {
    schema_version: 1,
    qubits: 2,
    classical_bits: 1,
    operations: [{ gate: "x", controls: [], targets: [0], parameters: [] }],
    measurements: [{ qubit: 0, classical_bit: 0 }],
  };
  const rx0 = runOfflineSimulation(x0, 256, 7);
  assert.equal(rx0.probabilities["10"], 1);
  assert.equal(rx0.counts["1"], 256);
  assert.equal(rx0.partial_measurement, true);

  const hs: CircuitIR = {
    schema_version: 1,
    qubits: 1,
    classical_bits: 1,
    operations: [
      { gate: "h", controls: [], targets: [0], parameters: [] },
      { gate: "s", controls: [], targets: [0], parameters: [] },
    ],
    measurements: [],
  };
  const rhs = runOfflineSimulation(hs, 256, 7);
  assert.equal(rhs.bloch_vectors[0].y, 1);
  assert.equal(rhs.bloch_vectors[0].purity, 1);
});

test("seeded reproducibility and >4 qubit guard", () => {
  const h: CircuitIR = {
    schema_version: 1,
    qubits: 1,
    classical_bits: 1,
    operations: [{ gate: "h", controls: [], targets: [0], parameters: [] }],
    measurements: [],
  };
  const r1 = runOfflineSimulation(h, 512, 12345);
  const r2 = runOfflineSimulation(h, 512, 12345);
  assert.deepEqual(r1.counts, r2.counts);

  const tooBig: CircuitIR = {
    schema_version: 1,
    qubits: OFFLINE_MAX_QUBITS + 1,
    classical_bits: 0,
    operations: [],
    measurements: [],
  };
  assert.throws(() => runOfflineSimulation(tooBig), /1 to 4 qubits/);
});

test("offline Monte Carlo Kraus noise visibly degrades Bell fidelity and is honestly labelled", () => {
  const bell: CircuitIR = {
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
  const noisy = runOfflineSimulation(bell, 1024, 42, false, {
    enabled: true,
    depolarizing_1q: 0.05,
    depolarizing_2q: 0.25,
    readout_error: 0.1,
  });
  assert.ok(noisy.noise_simulation);
  assert.match(noisy.metadata.simulator_backend, /Offline Browser Engine/);
  assert.match(noisy.metadata.simulator_backend, /Not Qiskit Aer/);
  assert.ok(noisy.noise_simulation.distribution_fidelity < 0.96);
  assert.ok(noisy.noise_simulation.total_variation_distance > 0.04);
  const totalNoisy = Object.values(noisy.noise_simulation.noisy_counts).reduce((a, b) => a + b, 0);
  assert.equal(totalNoisy, 1024);
  assert.ok((noisy.noise_simulation.noisy_counts["01"] ?? 0) + (noisy.noise_simulation.noisy_counts["10"] ?? 0) > 20);
});
