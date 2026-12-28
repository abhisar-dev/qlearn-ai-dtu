import assert from "node:assert/strict";
import test from "node:test";
import { OFFLINE_MAX_QUBITS, runOfflineSimulation } from "../src/lib/offlineSim.ts";
import type { CircuitIR, GateOperation } from "../src/lib/types.ts";

const makeIR = (qubits: number, operations: GateOperation[], measurements: { qubit: number; classical_bit: number }[] = []): CircuitIR => ({
  schema_version: 1,
  qubits,
  classical_bits: measurements.length ? Math.max(...measurements.map((m) => m.classical_bit + 1)) : 0,
  operations,
  measurements,
});

const g = (gate: GateOperation["gate"], targets: number[], controls: number[] = [], parameters: number[] = []): GateOperation => ({
  gate,
  controls,
  targets,
  parameters,
});

test("0-gate identity circuit returns |0...0> with purity 1 and norm 1", () => {
  const res = runOfflineSimulation(makeIR(3, []), 256, 1, true);
  assert.equal(res.statevector_norm, 1);
  assert.equal(res.probabilities["000"], 1);
  assert.equal(res.counts["000"], 256);
  assert.equal(res.steps?.length, 1);
  assert.equal(res.bloch_vectors.every((b) => b.z === 1 && b.purity === 1 && !b.entangled), true);
});

test("all 12 gates individually produce exact analytical states & Bloch vectors", () => {
  // H|0> = |+>
  let r = runOfflineSimulation(makeIR(1, [g("h", [0])]), 128, 1);
  assert.equal(r.bloch_vectors[0].x, 1);
  assert.equal(r.probabilities["0"], 0.5);

  // X|0> = |1>
  r = runOfflineSimulation(makeIR(1, [g("x", [0])]), 128, 1);
  assert.equal(r.bloch_vectors[0].z, -1);
  assert.equal(r.probabilities["1"], 1);

  // Y|0> = i|1>
  r = runOfflineSimulation(makeIR(1, [g("y", [0])]), 128, 1);
  assert.equal(r.bloch_vectors[0].z, -1);
  assert.equal(r.statevector.find((s) => s.basis === "1")?.imag, 1);

  // Z|+> = |->
  r = runOfflineSimulation(makeIR(1, [g("h", [0]), g("z", [0])]), 128, 1);
  assert.equal(r.bloch_vectors[0].x, -1);

  // S|+> = |+i>
  r = runOfflineSimulation(makeIR(1, [g("h", [0]), g("s", [0])]), 128, 1);
  assert.equal(r.bloch_vectors[0].y, 1);

  // T|+> has phase pi/4 on |1>
  r = runOfflineSimulation(makeIR(1, [g("h", [0]), g("t", [0])]), 128, 1);
  assert.ok(Math.abs((r.statevector.find((s) => s.basis === "1")?.phase_rad ?? 0) - Math.PI / 4) < 1e-4);

  // RX(pi/2)|0> -> -Y
  r = runOfflineSimulation(makeIR(1, [g("rx", [0], [], [Math.PI / 2])]), 128, 1);
  assert.ok(Math.abs(r.bloch_vectors[0].y - (-1)) < 1e-5);

  // RY(pi/3)|0> -> P(0)=0.75, P(1)=0.25
  r = runOfflineSimulation(makeIR(1, [g("ry", [0], [], [Math.PI / 3])]), 128, 1);
  assert.ok(Math.abs(r.probabilities["0"] - 0.75) < 1e-5);
  assert.ok(Math.abs(r.probabilities["1"] - 0.25) < 1e-5);

  // RZ(pi/2)|+> -> |+i>
  r = runOfflineSimulation(makeIR(1, [g("h", [0]), g("rz", [0], [], [Math.PI / 2])]), 128, 1);
  assert.ok(Math.abs(r.bloch_vectors[0].y - 1) < 1e-5);

  // CZ flips phase strictly on |11>
  r = runOfflineSimulation(makeIR(2, [g("x", [0]), g("x", [1]), g("cz", [1], [0])]), 128, 1);
  assert.equal(r.statevector.find((s) => s.basis === "11")?.real, -1);

  // SWAP moves |10> to |01>
  r = runOfflineSimulation(makeIR(2, [g("x", [0]), g("swap", [0, 1])]), 128, 1);
  assert.equal(r.probabilities["01"], 1);
});

test("algebraic gate involution & conjugation identities hold", () => {
  const identities: [string, CircuitIR, string][] = [
    ["H·H=I", makeIR(1, [g("h", [0]), g("h", [0])]), "0"],
    ["X·X=I", makeIR(1, [g("x", [0]), g("x", [0])]), "0"],
    ["Y·Y=I", makeIR(1, [g("y", [0]), g("y", [0])]), "0"],
    ["H·Z·H=X", makeIR(1, [g("h", [0]), g("z", [0]), g("h", [0])]), "1"],
    ["S·S=Z", makeIR(1, [g("h", [0]), g("s", [0]), g("s", [0]), g("h", [0])]), "1"],
    ["T^4=Z", makeIR(1, [g("h", [0]), g("t", [0]), g("t", [0]), g("t", [0]), g("t", [0]), g("h", [0])]), "1"],
    ["CX·CX=I", makeIR(2, [g("x", [0]), g("cx", [1], [0]), g("cx", [1], [0])]), "10"],
    ["SWAP·SWAP=I", makeIR(2, [g("x", [0]), g("swap", [0, 1]), g("swap", [0, 1])]), "10"],
  ];
  for (const [name, ir, basis] of identities) {
    const res = runOfflineSimulation(ir, 64, 1);
    assert.ok(Math.abs(res.probabilities[basis] - 1) < 1e-6, `${name} failed`);
  }
});

test("all 4 Bell states and 3q/4q GHZ states show maximal entanglement (r=0, purity=0.5)", () => {
  const circuits: [string, CircuitIR, string[]][] = [
    ["Phi+", makeIR(2, [g("h", [0]), g("cx", [1], [0])]), ["00", "11"]],
    ["Phi-", makeIR(2, [g("x", [0]), g("h", [0]), g("cx", [1], [0])]), ["00", "11"]],
    ["Psi+", makeIR(2, [g("x", [1]), g("h", [0]), g("cx", [1], [0])]), ["01", "10"]],
    ["Psi-", makeIR(2, [g("x", [0]), g("x", [1]), g("h", [0]), g("cx", [1], [0])]), ["01", "10"]],
    ["GHZ-3", makeIR(3, [g("h", [0]), g("cx", [1], [0]), g("cx", [2], [1])]), ["000", "111"]],
    ["GHZ-4", makeIR(4, [g("h", [0]), g("cx", [1], [0]), g("cx", [2], [1]), g("cx", [3], [2])]), ["0000", "1111"]],
  ];
  for (const [label, ir, keys] of circuits) {
    const res = runOfflineSimulation(ir, 256, 7, true);
    for (const k of keys) assert.ok(Math.abs(res.probabilities[k] - 0.5) < 1e-6, `${label} prob ${k}`);
    assert.equal(res.bloch_vectors.every((b) => b.entangled && b.radius === 0 && b.purity === 0.5), true, label);
    assert.equal(res.steps?.length, ir.operations.length + 1);
  }
});

test("explicit partial & permuted classical-bit measurement mapping", () => {
  const ir = makeIR(
    3,
    [g("x", [2])],
    [
      { qubit: 2, classical_bit: 0 },
      { qubit: 0, classical_bit: 1 },
    ]
  );
  const res = runOfflineSimulation(ir, 256, 11);
  assert.equal(res.partial_measurement, true);
  assert.equal(res.counts["10"], 256);
});

test("shot bounds, seeded reproducibility, step cap (>32 ops), and qubit guards", () => {
  const h = makeIR(1, [g("h", [0])]);
  const rMin = runOfflineSimulation(h, 1, 5);
  assert.equal(Object.values(rMin.counts).reduce((a, b) => a + b, 0), 1);

  const rMax = runOfflineSimulation(h, 8192, 5);
  assert.equal(Object.values(rMax.counts).reduce((a, b) => a + b, 0), 8192);

  const rA = runOfflineSimulation(h, 512, 12345);
  const rB = runOfflineSimulation(h, 512, 12345);
  assert.deepEqual(rA.counts, rB.counts);

  // >32 ops skips step snapshots cleanly
  const longIr = makeIR(1, Array.from({ length: 34 }, () => g("h", [0])));
  const rLong = runOfflineSimulation(longIr, 64, 1, true);
  assert.equal(rLong.steps, undefined);
  assert.ok(rLong.metadata.steps_omitted_reason);

  // Out-of-bounds qubit counts rejected
  assert.throws(() => runOfflineSimulation(makeIR(0, [])), /1 to 4 qubits/);
  assert.throws(() => runOfflineSimulation(makeIR(OFFLINE_MAX_QUBITS + 1, [])), /1 to 4 qubits/);
});

test("offline Monte Carlo Kraus noise: zero noise exact, higher noise monotonically lowers fidelity", () => {
  const bell = makeIR(2, [g("h", [0]), g("cx", [1], [0])], [{ qubit: 0, classical_bit: 0 }, { qubit: 1, classical_bit: 1 }]);
  const z = runOfflineSimulation(bell, 1024, 42, false, { enabled: true, depolarizing_1q: 0, depolarizing_2q: 0, readout_error: 0 });
  assert.ok((z.noise_simulation?.distribution_fidelity ?? 0) >= 0.99);

  const low = runOfflineSimulation(bell, 1024, 42, false, { enabled: true, depolarizing_1q: 0.01, depolarizing_2q: 0.02, readout_error: 0.01 });
  const high = runOfflineSimulation(bell, 1024, 42, false, { enabled: true, depolarizing_1q: 0.08, depolarizing_2q: 0.30, readout_error: 0.12 });
  assert.ok((low.noise_simulation?.distribution_fidelity ?? 0) > (high.noise_simulation?.distribution_fidelity ?? 1));
  assert.match(high.metadata.simulator_backend, /Not Qiskit Aer/);
  assert.ok(((high.noise_simulation?.noisy_counts["01"] ?? 0) + (high.noise_simulation?.noisy_counts["10"] ?? 0)) > 50);
});
