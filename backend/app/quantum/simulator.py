"""Real Qiskit 2.x + Qiskit Aer quantum simulation engine.

Provides:
- Exact pre-measurement statevector evolution and Born-rule probabilities.
- Reduced single-qubit Bloch vectors via partial trace (exact entanglement purity).
- Shot-based measurement counts via Qiskit Aer (with bounded concurrency slot control).
- Optional gate-by-gate intermediate state snapshots for step-locked playback & QT narration.
- Dynamic mid-circuit measurement + feed-forward verification helper for Quantum Teleportation.
"""

from contextlib import contextmanager
import threading
import time
from typing import Any, Dict, Iterator, List, Optional
import numpy as np
import qiskit
import qiskit_aer
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector, partial_trace
from qiskit_aer import AerSimulator

from app.core.config import get_settings
from app.quantum.circuit_ir import CircuitIR, GateOperation


_PAULI_X = np.array([[0, 1], [1, 0]], dtype=complex)
_PAULI_Y = np.array([[0, -1j], [1j, 0]], dtype=complex)
_PAULI_Z = np.array([[1, 0], [0, -1]], dtype=complex)

_SIM_LOCK = threading.Lock()
_ACTIVE_JOBS = 0
_SIM_SEMAPHORE: Optional[threading.BoundedSemaphore] = None
_SIM_SEMAPHORE_CAP: int = 0
_AER_SIMULATOR = AerSimulator(
    method="statevector",
    max_parallel_threads=1,
    max_parallel_experiments=1,
    max_parallel_shots=1,
    max_memory_mb=512,
)


def _clean_zero(val: float) -> float:
    return 0.0 if val == 0.0 else val


class SimulatorBusyError(RuntimeError):
    """Raised when simulation concurrency slots are saturated."""


def _get_semaphore() -> threading.BoundedSemaphore:
    global _SIM_SEMAPHORE, _SIM_SEMAPHORE_CAP
    cap = max(1, get_settings().max_simulation_concurrency)
    with _SIM_LOCK:
        if _SIM_SEMAPHORE is None or _SIM_SEMAPHORE_CAP != cap:
            _SIM_SEMAPHORE = threading.BoundedSemaphore(cap)
            _SIM_SEMAPHORE_CAP = cap
        return _SIM_SEMAPHORE


def get_active_simulation_count() -> int:
    with _SIM_LOCK:
        return _ACTIVE_JOBS


@contextmanager
def acquire_simulation_slot(timeout: float = 0.25) -> Iterator[float]:
    """Acquire a shared quantum compute slot without stalling the shared threadpool indefinitely."""
    global _ACTIVE_JOBS
    sem = _get_semaphore()
    q0 = time.perf_counter()
    acquired = sem.acquire(timeout=timeout)
    if not acquired:
        raise SimulatorBusyError("Simulator queue is currently busy. Please retry in a moment.")
    queue_wait_ms = round((time.perf_counter() - q0) * 1000.0, 2)
    with _SIM_LOCK:
        _ACTIVE_JOBS += 1
    try:
        yield queue_wait_ms
    finally:
        with _SIM_LOCK:
            _ACTIVE_JOBS = max(0, _ACTIVE_JOBS - 1)
        sem.release()


def _apply_gate_op(qc: QuantumCircuit, op: GateOperation) -> None:
    g = op.gate
    if g == "h":
        qc.h(op.targets[0])
    elif g == "x":
        qc.x(op.targets[0])
    elif g == "y":
        qc.y(op.targets[0])
    elif g == "z":
        qc.z(op.targets[0])
    elif g == "s":
        qc.s(op.targets[0])
    elif g == "t":
        qc.t(op.targets[0])
    elif g == "rx":
        qc.rx(op.parameters[0], op.targets[0])
    elif g == "ry":
        qc.ry(op.parameters[0], op.targets[0])
    elif g == "rz":
        qc.rz(op.parameters[0], op.targets[0])
    elif g == "cx":
        qc.cx(op.controls[0], op.targets[0])
    elif g == "cz":
        qc.cz(op.controls[0], op.targets[0])
    elif g == "swap":
        qc.swap(op.targets[0], op.targets[1])
    else:
        raise ValueError(f"Unsupported gate: {g}")


def circuit_ir_to_qiskit(ir: CircuitIR, include_measurements: bool = True) -> QuantumCircuit:
    """Convert validated Circuit IR v1 into an authentic Qiskit QuantumCircuit."""
    c_bits = ir.classical_bits if include_measurements else 0
    qc = QuantumCircuit(ir.qubits, c_bits) if c_bits > 0 else QuantumCircuit(ir.qubits)

    for op in ir.operations:
        _apply_gate_op(qc, op)

    if include_measurements and ir.measurements:
        for m in ir.measurements:
            qc.measure(m.qubit, m.classical_bit)

    return qc


def _reverse_bitstring(bits: str) -> str:
    """Convert Qiskit little-endian (q_{n-1}...q_0) to canonical q0-left (q_0...q_{n-1})."""
    return bits[::-1]


def _compute_bloch_vectors(sv: Statevector, num_qubits: int) -> List[Dict[str, Any]]:
    """Compute exact single-qubit reduced Bloch sphere coordinates via partial trace."""
    vectors = []
    for q in range(num_qubits):
        trace_out = [i for i in range(num_qubits) if i != q]
        if trace_out:
            rho = partial_trace(sv, trace_out).data
        else:
            rho = np.outer(sv.data, np.conj(sv.data))
        x = float(np.real(np.trace(rho @ _PAULI_X)))
        y = float(np.real(np.trace(rho @ _PAULI_Y)))
        z = float(np.real(np.trace(rho @ _PAULI_Z)))
        purity = float(np.real(np.trace(rho @ rho)))
        radius = float(np.sqrt(max(0.0, x * x + y * y + z * z)))
        vectors.append(
            {
                "qubit": q,
                "x": _clean_zero(round(x, 6)),
                "y": _clean_zero(round(y, 6)),
                "z": _clean_zero(round(z, 6)),
                "radius": _clean_zero(round(radius, 6)),
                "purity": _clean_zero(round(purity, 6)),
                "entangled": radius < (1.0 - 1e-6),
            }
        )
    return vectors


def _statevector_probabilities(sv: Statevector, num_qubits: int) -> Dict[str, float]:
    probs: Dict[str, float] = {}
    for idx_qiskit, amp in enumerate(sv.data):
        canonical_bits = _reverse_bitstring(format(idx_qiskit, f"0{num_qubits}b"))
        probs[canonical_bits] = round(float(abs(amp) ** 2), 8)
    return dict(sorted(probs.items()))


def _describe_step_narration(
    op: Optional[GateOperation], bloch_vectors: List[Dict[str, Any]], probs: Dict[str, float]
) -> str:
    top_probs = sorted(probs.items(), key=lambda kv: kv[1], reverse=True)[:3]
    top_str = ", ".join(f"|{k}⟩={v*100:.1f}%" for k, v in top_probs if v > 1e-4)
    entangled = [b["qubit"] for b in bloch_vectors if b["entangled"]]
    ent_note = f" Entangled qubit(s): {entangled}." if entangled else " All qubits remain separable (purity 1.0)."

    if op is None:
        return f"Initial state prepared: |0…0⟩ ({top_str})."

    g = op.gate.upper()
    if op.controls:
        label = f"{g}(ctrl=q{op.controls[0]}, tgt=q{op.targets[0]})"
    elif op.parameters:
        label = f"{g}(θ={op.parameters[0]:.3f} rad, q{op.targets[0]})"
    elif len(op.targets) == 2:
        label = f"{g}(q{op.targets[0]}, q{op.targets[1]})"
    else:
        label = f"{g}(q{op.targets[0]})"

    return f"After {label}: top states {top_str}.{ent_note}"


def _compute_step_snapshots(ir: CircuitIR) -> List[Dict[str, Any]]:
    """Compute gate-by-gate intermediate state snapshots (probabilities, Bloch, narration)."""
    n = ir.qubits
    qc = QuantumCircuit(n)
    snapshots: List[Dict[str, Any]] = []

    sv = Statevector.from_instruction(qc)
    probs = _statevector_probabilities(sv, n)
    bloch = _compute_bloch_vectors(sv, n)
    snapshots.append(
        {
            "step_index": 0,
            "label": "Initial |0…0⟩",
            "gate": None,
            "controls": [],
            "targets": [],
            "parameters": [],
            "probabilities": probs,
            "bloch_vectors": bloch,
            "narration": _describe_step_narration(None, bloch, probs),
        }
    )

    for idx, op in enumerate(ir.operations, start=1):
        step_qc = QuantumCircuit(n)
        _apply_gate_op(step_qc, op)
        sv = sv.evolve(step_qc)
        probs = _statevector_probabilities(sv, n)
        bloch = _compute_bloch_vectors(sv, n)
        if op.controls:
            label = f"{op.gate.upper()}({op.controls[0]}→{op.targets[0]})"
        elif op.parameters:
            label = f"{op.gate.upper()}({op.parameters[0]:.2f}, q{op.targets[0]})"
        elif len(op.targets) == 2:
            label = f"{op.gate.upper()}(q{op.targets[0]},q{op.targets[1]})"
        else:
            label = f"{op.gate.upper()}(q{op.targets[0]})"
        snapshots.append(
            {
                "step_index": idx,
                "label": label,
                "gate": op.gate,
                "controls": op.controls,
                "targets": op.targets,
                "parameters": op.parameters,
                "probabilities": probs,
                "bloch_vectors": bloch,
                "narration": _describe_step_narration(op, bloch, probs),
            }
        )

    return snapshots


def compute_statevector_fidelity(ir: CircuitIR, target_sv_q0_left: List[complex]) -> float:
    """Compute exact state fidelity |⟨ψ_target|ψ_actual⟩|² in canonical q0-left ordering."""
    n = ir.qubits
    target = np.asarray(target_sv_q0_left, dtype=complex)
    if target.shape != (2 ** n,):
        raise ValueError(f"Target statevector length must be 2^{n} = {2 ** n}, got {target.shape}.")
    norm_t = float(np.linalg.norm(target))
    if norm_t < 1e-12:
        raise ValueError("Target statevector cannot be zero.")
    target = target / norm_t

    with acquire_simulation_slot():
        unitary_qc = circuit_ir_to_qiskit(ir, include_measurements=False)
        sv = Statevector.from_instruction(unitary_qc)
    actual_q0_left = np.zeros(2 ** n, dtype=complex)
    for idx_qiskit, amp in enumerate(sv.data):
        canonical_idx = int(_reverse_bitstring(format(idx_qiskit, f"0{n}b")), 2)
        actual_q0_left[canonical_idx] = amp
    return float(abs(np.vdot(target, actual_q0_left)) ** 2)


def run_simulation(
    ir: CircuitIR,
    shots: int = 1024,
    seed: Optional[int] = None,
    include_steps: bool = False,
    noise_config: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """Execute real Qiskit statevector + Aer shot-based measurement simulation with slot control."""
    settings = get_settings()
    with acquire_simulation_slot(timeout=2.0) as queue_wait_ms:
        t0 = time.perf_counter()

        # 1. Exact pre-measurement pure statevector
        unitary_qc = circuit_ir_to_qiskit(ir, include_measurements=False)
        sv = Statevector.from_instruction(unitary_qc)
        sv_data = sv.data
        norm = float(np.linalg.norm(sv_data))

        n = ir.qubits
        statevector_entries = []
        ideal_probabilities: Dict[str, float] = {}

        for idx_qiskit, amp in enumerate(sv_data):
            qiskit_bits = format(idx_qiskit, f"0{n}b")
            canonical_bits = _reverse_bitstring(qiskit_bits)
            mag = float(abs(amp))
            prob = mag * mag
            ideal_probabilities[canonical_bits] = round(prob, 8)
            phase = float(np.angle(amp)) if mag > 1e-10 else 0.0
            statevector_entries.append(
                {
                    "basis": canonical_bits,
                    "qiskit_basis": qiskit_bits,
                    "real": _clean_zero(round(float(np.real(amp)), 8)),
                    "imag": _clean_zero(round(float(np.imag(amp)), 8)),
                    "magnitude": _clean_zero(round(mag, 8)),
                    "phase_rad": _clean_zero(round(phase, 6)),
                    "probability": _clean_zero(round(prob, 8)),
                }
            )

        statevector_entries.sort(key=lambda item: item["basis"])
        ideal_probabilities = dict(sorted(ideal_probabilities.items()))

        # 2. Exact single-qubit Bloch vectors
        bloch_vectors = _compute_bloch_vectors(sv, n)

        # 3. Finite-shot measurement simulation via Qiskit Aer
        has_explicit_measurements = len(ir.measurements) > 0
        if has_explicit_measurements:
            meas_qc = circuit_ir_to_qiskit(ir, include_measurements=True)
            sorted_meas = sorted(ir.measurements, key=lambda m: m.classical_bit)
            measured_qubits = [m.qubit for m in sorted_meas]
            counts_bit_order = (
                f"c0_left ({', '.join(f'c{m.classical_bit}=q{m.qubit}' for m in sorted_meas)}"
                + ("; unmeasured c-bits stay 0" if len(sorted_meas) < ir.classical_bits else "")
                + ")"
            )
            cbit_count = ir.classical_bits
        else:
            meas_qc = unitary_qc.copy()
            meas_qc.measure_all()
            measured_qubits = list(range(n))
            counts_bit_order = "q0_left"
            cbit_count = n

        run_kwargs: Dict[str, Any] = {"shots": shots}
        if seed is not None:
            run_kwargs["seed_simulator"] = seed
        job = _AER_SIMULATOR.run(meas_qc, **run_kwargs)
        raw_counts = {str(k): int(v) for k, v in job.result().get_counts().items()}

        canonical_counts: Dict[str, int] = {}
        for bits, count in raw_counts.items():
            clean_bits = bits.replace(" ", "")
            canonical_counts[_reverse_bitstring(clean_bits)] = count
        canonical_counts = dict(sorted(canonical_counts.items()))

        shot_probabilities = {
            bits: round(count / shots, 6) for bits, count in canonical_counts.items()
        }

        # 4. Optional Real-Hardware Noise Lab run (Qiskit Aer NoiseModel)
        noise_result: Optional[Dict[str, Any]] = None
        if noise_config and noise_config.get("enabled"):
            from qiskit_aer.noise import NoiseModel, ReadoutError, depolarizing_error

            p1 = max(0.0, min(0.2, float(noise_config.get("depolarizing_1q", 0.02))))
            p2 = max(0.0, min(0.4, float(noise_config.get("depolarizing_2q", 0.05))))
            pr = max(0.0, min(0.2, float(noise_config.get("readout_error", 0.02))))
            if p1 == 0.0 and p2 == 0.0 and pr == 0.0:
                noise_result = {
                    "enabled": True,
                    "model": "Qiskit Aer NoiseModel (Depolarizing + Symmetric Readout Error)",
                    "parameters": {
                        "depolarizing_1q": 0.0,
                        "depolarizing_2q": 0.0,
                        "readout_error": 0.0,
                    },
                    "noisy_counts": dict(canonical_counts),
                    "noisy_shot_probabilities": dict(shot_probabilities),
                    "distribution_fidelity": 1.0,
                    "total_variation_distance": 0.0,
                }
            else:
                nm = NoiseModel()
                if p1 > 0:
                    nm.add_all_qubit_quantum_error(
                        depolarizing_error(p1, 1), ["h", "x", "y", "z", "s", "t", "rx", "ry", "rz"]
                    )
                if p2 > 0:
                    nm.add_all_qubit_quantum_error(
                        depolarizing_error(p2, 2), ["cx", "cz", "swap"]
                    )
                if pr > 0:
                    nm.add_all_qubit_readout_error(
                        ReadoutError([[1.0 - pr, pr], [pr, 1.0 - pr]])
                    )
                noisy_sim = AerSimulator(
                    noise_model=nm,
                    max_parallel_threads=1,
                    max_parallel_experiments=1,
                    max_parallel_shots=1,
                    max_memory_mb=512,
                )
                noisy_job = noisy_sim.run(meas_qc, **run_kwargs)
                noisy_raw = {str(k): int(v) for k, v in noisy_job.result().get_counts().items()}
                noisy_counts: Dict[str, int] = {}
                for bits, count in noisy_raw.items():
                    noisy_counts[_reverse_bitstring(bits.replace(" ", ""))] = count
                noisy_counts = dict(sorted(noisy_counts.items()))
                noisy_probs = {b: round(c / shots, 6) for b, c in noisy_counts.items()}

                # Bhattacharyya classical fidelity (BC^2) between ideal shot freqs & noisy shot freqs
                all_keys = set(shot_probabilities.keys()) | set(noisy_probs.keys())
                bhattacharyya = sum(
                    float(np.sqrt(max(0.0, shot_probabilities.get(k, 0.0)) * max(0.0, noisy_probs.get(k, 0.0))))
                    for k in all_keys
                )
                tvd = 0.5 * sum(abs(shot_probabilities.get(k, 0.0) - noisy_probs.get(k, 0.0)) for k in all_keys)
                noise_result = {
                    "enabled": True,
                    "model": "Qiskit Aer NoiseModel (Depolarizing + Symmetric Readout Error)",
                    "parameters": {
                        "depolarizing_1q": round(p1, 4),
                        "depolarizing_2q": round(p2, 4),
                        "readout_error": round(pr, 4),
                    },
                    "noisy_counts": noisy_counts,
                    "noisy_shot_probabilities": noisy_probs,
                    "distribution_fidelity": round(min(1.0, bhattacharyya * bhattacharyya), 4),
                    "total_variation_distance": round(tvd, 4),
                }

        # 5. Optional gate-by-gate snapshots
        steps_included = False
        steps_omitted_reason: Optional[str] = None
        steps_payload: Optional[List[Dict[str, Any]]] = None
        if include_steps:
            if n <= settings.max_step_qubits and len(ir.operations) <= settings.max_step_operations:
                steps_payload = _compute_step_snapshots(ir)
                steps_included = True
            else:
                steps_omitted_reason = (
                    f"Step-by-step snapshots are capped at {settings.max_step_qubits} qubits and "
                    f"{settings.max_step_operations} operations to protect simulator responsiveness."
                )

        runtime_ms = round((time.perf_counter() - t0) * 1000.0, 2)

        result: Dict[str, Any] = {
            "bit_order": "q0_left",
            "counts_bit_order": counts_bit_order,
            "qiskit_bit_order": "little_endian_q0_right",
            "measured_qubits": measured_qubits,
            "partial_measurement": has_explicit_measurements and len(measured_qubits) < n,
            "measurement_model": "terminal_only_v1",
            "explicit_measurements": has_explicit_measurements,
            "qubits": n,
            "classical_bits": cbit_count,
            "shots": shots,
            "seed": seed,
            "statevector_norm": round(norm, 8),
            "statevector": statevector_entries,
            "probabilities": ideal_probabilities,
            "counts": canonical_counts,
            "shot_probabilities": shot_probabilities,
            "qiskit_raw_counts": raw_counts,
            "bloch_vectors": bloch_vectors,
            "metadata": {
                "sdk": "qiskit",
                "qiskit_version": qiskit.__version__,
                "qiskit_aer_version": qiskit_aer.__version__,
                "simulator_backend": "AerSimulator(method='statevector')",
                "runtime_ms": runtime_ms,
                "queue_wait_ms": queue_wait_ms,
                "gate_count": len(ir.operations),
                "circuit_depth": int(unitary_qc.depth()),
                "steps_included": steps_included,
                "steps_omitted_reason": steps_omitted_reason,
            },
        }
        if steps_payload is not None:
            result["steps"] = steps_payload
        if noise_result is not None:
            result["noise_simulation"] = noise_result
        return result


def verify_teleportation_mid_circuit_aer(theta: float = np.pi / 3, shots: int = 2048, seed: int = 42) -> Dict[str, Any]:
    """Run an authentic dynamic mid-circuit measurement + classical feed-forward teleportation circuit on Aer.

    Verifies BOTH:
    1. Direct Z-basis readout: Bob's qubit q2 matches P(0)=cos²(θ/2).
    2. Phase-sensitive uncompute check (`RY(-θ)` before measuring q2): returns 100% |0⟩,
       proving BOTH X (c1) AND Z (c0) conditional feed-forward corrections work correctly.
    """
    from qiskit import ClassicalRegister, QuantumRegister

    def _build_dynamic_qc(uncompute: bool) -> QuantumCircuit:
        q = QuantumRegister(3, "q")
        c0 = ClassicalRegister(1, "c0")
        c1 = ClassicalRegister(1, "c1")
        cbob = ClassicalRegister(1, "bob")
        qc = QuantumCircuit(q, c0, c1, cbob)
        qc.ry(theta, q[0])
        qc.h(q[1])
        qc.cx(q[1], q[2])
        qc.cx(q[0], q[1])
        qc.h(q[0])
        qc.measure(q[0], c0[0])
        qc.measure(q[1], c1[0])
        with qc.if_test((c1, 1)):
            qc.x(q[2])
        with qc.if_test((c0, 1)):
            qc.z(q[2])
        if uncompute:
            qc.ry(-theta, q[2])
        qc.measure(q[2], cbob[0])
        return qc

    with acquire_simulation_slot(timeout=2.0):
        job = _AER_SIMULATOR.run(_build_dynamic_qc(False), shots=shots, seed_simulator=seed)
        counts = {str(k): int(v) for k, v in job.result().get_counts().items()}
        uncomp_job = _AER_SIMULATOR.run(_build_dynamic_qc(True), shots=shots, seed_simulator=seed)
        uncomp_counts = {str(k): int(v) for k, v in uncomp_job.result().get_counts().items()}

    bob_0 = 0
    bob_1 = 0
    for key, val in counts.items():
        if key.split(" ")[0] == "0":
            bob_0 += val
        else:
            bob_1 += val
    uncomp_bob_0 = sum(val for key, val in uncomp_counts.items() if key.split(" ")[0] == "0")
    expected_p0 = float(np.cos(theta / 2) ** 2)
    observed_p0 = bob_0 / shots
    return {
        "theta_rad": round(float(theta), 6),
        "shots": shots,
        "seed": seed,
        "bob_counts": {"0": bob_0, "1": bob_1},
        "observed_p0": round(observed_p0, 4),
        "expected_p0": round(expected_p0, 4),
        "abs_error": round(abs(observed_p0 - expected_p0), 4),
        "uncompute_p0": round(uncomp_bob_0 / shots, 4),
        "dynamic_feed_forward": True,
    }
