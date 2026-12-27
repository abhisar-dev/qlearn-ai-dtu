"""Real Qiskit 2.x + Qiskit Aer quantum simulation engine with exact statevector & Bloch math."""

import time
from typing import Any, Dict, List, Optional
import numpy as np
import qiskit
import qiskit_aer
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector, partial_trace
from qiskit_aer import AerSimulator

from app.quantum.circuit_ir import CircuitIR


_PAULI_X = np.array([[0, 1], [1, 0]], dtype=complex)
_PAULI_Y = np.array([[0, -1j], [1j, 0]], dtype=complex)
_PAULI_Z = np.array([[1, 0], [0, -1]], dtype=complex)


def circuit_ir_to_qiskit(ir: CircuitIR, include_measurements: bool = True) -> QuantumCircuit:
    """Convert validated Circuit IR v1 into an authentic Qiskit QuantumCircuit."""
    c_bits = ir.classical_bits if include_measurements else 0
    qc = QuantumCircuit(ir.qubits, c_bits) if c_bits > 0 else QuantumCircuit(ir.qubits)

    for op in ir.operations:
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
        radius = float(np.sqrt(x * x + y * y + z * z))
        vectors.append(
            {
                "qubit": q,
                "x": round(x, 6),
                "y": round(y, 6),
                "z": round(z, 6),
                "radius": round(radius, 6),
                "purity": round(purity, 6),
                "entangled": radius < 0.999,
            }
        )
    return vectors


def run_simulation(
    ir: CircuitIR,
    shots: int = 1024,
    seed: Optional[int] = None,
) -> Dict[str, Any]:
    """Execute real Qiskit statevector + Aer shot-based measurement simulation."""
    t0 = time.perf_counter()

    # 1. Exact pre-measurement pure statevector
    unitary_qc = circuit_ir_to_qiskit(ir, include_measurements=False)
    sv = Statevector.from_instruction(unitary_qc)
    sv_data = sv.data
    norm = float(np.linalg.norm(sv_data))

    # Build canonical q0_left basis state list and exact probability distribution
    n = ir.qubits
    statevector_entries = []
    ideal_probabilities: Dict[str, float] = {}

    for idx_qiskit, amp in enumerate(sv_data):
        qiskit_bits = format(idx_qiskit, f"0{n}b")
        canonical_bits = _reverse_bitstring(qiskit_bits)
        prob = float(abs(amp) ** 2)
        ideal_probabilities[canonical_bits] = round(prob, 8)
        statevector_entries.append(
            {
                "basis": canonical_bits,
                "qiskit_basis": qiskit_bits,
                "real": round(float(np.real(amp)), 8),
                "imag": round(float(np.imag(amp)), 8),
                "magnitude": round(float(abs(amp)), 8),
                "phase_rad": round(float(np.angle(amp)), 6),
                "probability": round(prob, 8),
            }
        )

    # Sort canonically by basis string |00...0> -> |11...1>
    statevector_entries.sort(key=lambda item: item["basis"])
    ideal_probabilities = dict(sorted(ideal_probabilities.items()))

    # 2. Exact single-qubit Bloch vectors
    bloch_vectors = _compute_bloch_vectors(sv, n)

    # 3. Finite-shot measurement simulation via Qiskit Aer
    has_explicit_measurements = len(ir.measurements) > 0
    if has_explicit_measurements:
        meas_qc = circuit_ir_to_qiskit(ir, include_measurements=True)
    else:
        # Auto-measure all qubits for shot sampling while flagging implicit measurement
        meas_qc = unitary_qc.copy()
        meas_qc.measure_all()

    simulator = AerSimulator(method="statevector")
    run_kwargs: Dict[str, Any] = {"shots": shots}
    if seed is not None:
        run_kwargs["seed_simulator"] = seed
    job = simulator.run(meas_qc, **run_kwargs)
    raw_counts = {str(k): int(v) for k, v in job.result().get_counts().items()}

    # Convert Aer little-endian counts to canonical c0-left / q0-left display order
    canonical_counts: Dict[str, int] = {}
    for bits, count in raw_counts.items():
        clean_bits = bits.replace(" ", "")
        canonical_counts[_reverse_bitstring(clean_bits)] = count
    canonical_counts = dict(sorted(canonical_counts.items()))

    shot_probabilities = {
        bits: round(count / shots, 6) for bits, count in canonical_counts.items()
    }

    runtime_ms = round((time.perf_counter() - t0) * 1000.0, 2)

    return {
        "bit_order": "q0_left",
        "qiskit_bit_order": "little_endian_q0_right",
        "measurement_model": "terminal_only_v1",
        "explicit_measurements": has_explicit_measurements,
        "qubits": n,
        "classical_bits": ir.classical_bits if has_explicit_measurements else n,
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
            "qiskit_version": qiskit.__version__,
            "qiskit_aer_version": qiskit_aer.__version__,
            "simulator_backend": "AerSimulator(method='statevector')",
            "runtime_ms": runtime_ms,
            "gate_count": len(ir.operations),
            "circuit_depth": int(unitary_qc.depth()),
        },
    }
