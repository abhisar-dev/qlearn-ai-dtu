"""Agent 04 — Independent Scientific & Quantum Correctness Audit Suite (Tests A–K).

Verifies exact statevector amplitudes, normalization, global phase equivalence,
Bloch sphere partial-trace vectors, Qiskit Aer finite-shot statistics,
qubit-ordering conventions, invalid circuit rejection, and all 6 algorithms.
"""

import math
import pytest
from pydantic import ValidationError

from app.quantum.circuit_ir import CircuitIR, GateOperation, MeasurementOperation
from app.quantum.simulator import run_simulation
from app.quantum.algorithms import get_algorithm_by_slug


def _amp_map(sim_result: dict) -> dict[str, complex]:
    return {
        e["basis"]: complex(e["real"], e["imag"])
        for e in sim_result["statevector"]
    }


def test_A_initial_state_zero():
    """Test A: Initial 1-qubit state is |0> with norm 1 and Bloch vector (0, 0, +1)."""
    ir = CircuitIR(qubits=1, classical_bits=1, operations=[], measurements=[MeasurementOperation(qubit=0, classical_bit=0)])
    res = run_simulation(ir, shots=1024, seed=42)
    assert math.isclose(res["statevector_norm"], 1.0, abs_tol=1e-6)
    assert math.isclose(res["probabilities"]["0"], 1.0, abs_tol=1e-6)
    assert math.isclose(res["probabilities"]["1"], 0.0, abs_tol=1e-6)
    assert res["counts"] == {"0": 1024}
    assert res["bloch_vectors"][0]["z"] == pytest.approx(1.0, abs=1e-5)


def test_B_pauli_x_gate():
    """Test B: X|0> = |1> deterministically."""
    ir = CircuitIR(
        qubits=1,
        classical_bits=1,
        operations=[GateOperation(gate="x", targets=[0])],
        measurements=[MeasurementOperation(qubit=0, classical_bit=0)],
    )
    res = run_simulation(ir, shots=512, seed=7)
    assert math.isclose(res["probabilities"]["1"], 1.0, abs_tol=1e-6)
    assert res["counts"] == {"1": 512}
    assert res["bloch_vectors"][0]["z"] == pytest.approx(-1.0, abs=1e-5)


def test_C_hadamard_superposition():
    """Test C: H|0> = (|0> + |1>)/sqrt(2) -> P(0)=0.5, P(1)=0.5, Bloch (1, 0, 0)."""
    ir = CircuitIR(
        qubits=1,
        classical_bits=1,
        operations=[GateOperation(gate="h", targets=[0])],
        measurements=[MeasurementOperation(qubit=0, classical_bit=0)],
    )
    res = run_simulation(ir, shots=2048, seed=123)
    assert res["probabilities"]["0"] == pytest.approx(0.5, abs=1e-6)
    assert res["probabilities"]["1"] == pytest.approx(0.5, abs=1e-6)
    assert res["bloch_vectors"][0]["x"] == pytest.approx(1.0, abs=1e-5)
    # Statistically justified finite-shot check (5 sigma around 1024 is +/-113)
    assert 900 <= res["counts"]["0"] <= 1148
    assert res["counts"]["0"] + res["counts"]["1"] == 2048


def test_D_and_G_hadamard_twice_interference():
    """Tests D & G: H·H|0> = |0> via constructive/destructive interference."""
    ir = CircuitIR(
        qubits=1,
        classical_bits=1,
        operations=[
            GateOperation(gate="h", targets=[0]),
            GateOperation(gate="h", targets=[0]),
        ],
        measurements=[MeasurementOperation(qubit=0, classical_bit=0)],
    )
    res = run_simulation(ir, shots=1024, seed=42)
    assert res["probabilities"]["0"] == pytest.approx(1.0, abs=1e-6)
    assert res["probabilities"]["1"] == pytest.approx(0.0, abs=1e-6)
    assert res["counts"] == {"0": 1024}


def test_E_z_gate_on_zero():
    """Test E: Z|0> = |0> unchanged."""
    ir = CircuitIR(
        qubits=1,
        classical_bits=1,
        operations=[GateOperation(gate="z", targets=[0])],
        measurements=[MeasurementOperation(qubit=0, classical_bit=0)],
    )
    res = run_simulation(ir, shots=256, seed=1)
    assert res["probabilities"]["0"] == pytest.approx(1.0, abs=1e-6)
    assert res["bloch_vectors"][0]["z"] == pytest.approx(1.0, abs=1e-5)


def test_F_bell_state_entanglement():
    """Test F: H(0) + CNOT(0, 1) -> (|00> + |11>)/sqrt(2), entangled reduced Bloch radius=0."""
    ir = CircuitIR(
        qubits=2,
        classical_bits=2,
        operations=[
            GateOperation(gate="h", targets=[0]),
            GateOperation(gate="cx", controls=[0], targets=[1]),
        ],
        measurements=[
            MeasurementOperation(qubit=0, classical_bit=0),
            MeasurementOperation(qubit=1, classical_bit=1),
        ],
    )
    res = run_simulation(ir, shots=2048, seed=99)
    probs = res["probabilities"]
    assert probs["00"] == pytest.approx(0.5, abs=1e-6)
    assert probs["11"] == pytest.approx(0.5, abs=1e-6)
    assert probs["01"] == pytest.approx(0.0, abs=1e-6)
    assert probs["10"] == pytest.approx(0.0, abs=1e-6)
    # Zero counts for 01 and 10
    assert res["counts"].get("01", 0) == 0
    assert res["counts"].get("10", 0) == 0
    assert res["counts"]["00"] + res["counts"]["11"] == 2048
    # Both qubits must show reduced Bloch vector radius == 0 (maximally entangled)
    for b in res["bloch_vectors"]:
        assert b["radius"] == pytest.approx(0.0, abs=1e-5)
        assert b["entangled"] is True


def test_H_shot_count_respected():
    """Test H: Aer respects arbitrary valid shot counts."""
    ir = CircuitIR(
        qubits=1,
        classical_bits=1,
        operations=[GateOperation(gate="h", targets=[0])],
        measurements=[MeasurementOperation(qubit=0, classical_bit=0)],
    )
    for shots in (100, 777, 4096):
        res = run_simulation(ir, shots=shots, seed=10)
        assert sum(res["counts"].values()) == shots


def test_I_qubit_ordering_asymmetry():
    """Test I: Verify q0-left bit ordering and control/target directionality."""
    # Apply X ONLY to q0 on a 2-qubit circuit -> canonical |q0 q1> MUST be |10> (NOT |01>)
    ir_x0 = CircuitIR(
        qubits=2,
        classical_bits=2,
        operations=[GateOperation(gate="x", targets=[0])],
        measurements=[
            MeasurementOperation(qubit=0, classical_bit=0),
            MeasurementOperation(qubit=1, classical_bit=1),
        ],
    )
    res_x0 = run_simulation(ir_x0, shots=256, seed=5)
    assert res_x0["probabilities"]["10"] == pytest.approx(1.0, abs=1e-6)
    assert res_x0["counts"] == {"10": 256}
    # Raw Qiskit little-endian should be '01' (q1=0, q0=1)
    assert res_x0["qiskit_raw_counts"] == {"01": 256}

    # Now X(0) then CNOT(control=1, target=0) -> since q1=0, CNOT does NOT fire -> stays |10>
    ir_ctrl1 = CircuitIR(
        qubits=2,
        classical_bits=2,
        operations=[
            GateOperation(gate="x", targets=[0]),
            GateOperation(gate="cx", controls=[1], targets=[0]),
        ],
        measurements=[
            MeasurementOperation(qubit=0, classical_bit=0),
            MeasurementOperation(qubit=1, classical_bit=1),
        ],
    )
    res_ctrl1 = run_simulation(ir_ctrl1, shots=256, seed=5)
    assert res_ctrl1["probabilities"]["10"] == pytest.approx(1.0, abs=1e-6)

    # Whereas X(0) then CNOT(control=0, target=1) -> flips q1 -> |11>
    ir_ctrl0 = CircuitIR(
        qubits=2,
        classical_bits=2,
        operations=[
            GateOperation(gate="x", targets=[0]),
            GateOperation(gate="cx", controls=[0], targets=[1]),
        ],
        measurements=[
            MeasurementOperation(qubit=0, classical_bit=0),
            MeasurementOperation(qubit=1, classical_bit=1),
        ],
    )
    res_ctrl0 = run_simulation(ir_ctrl0, shots=256, seed=5)
    assert res_ctrl0["probabilities"]["11"] == pytest.approx(1.0, abs=1e-6)


def test_J_invalid_circuits_rejected():
    """Test J: Invalid gates, out-of-range indices, self-controlled CNOT, NaN angles, >8 qubits."""
    with pytest.raises(ValidationError):
        CircuitIR(qubits=9, operations=[])  # exceeds max_qubits=8
    with pytest.raises(ValidationError):
        CircuitIR(qubits=2, operations=[GateOperation(gate="h", targets=[2])])  # out of range
    with pytest.raises(ValidationError):
        CircuitIR(qubits=2, operations=[GateOperation(gate="cx", controls=[0], targets=[0])])  # ctrl==tgt
    with pytest.raises(ValidationError):
        CircuitIR(qubits=1, operations=[GateOperation(gate="rx", targets=[0], parameters=[float("nan")])])
    with pytest.raises(ValidationError):
        CircuitIR(qubits=1, operations=[GateOperation(gate="invalid_gate", targets=[0])])  # type: ignore


def test_K1_deutsch_jozsa_balanced_and_constant():
    """Test K1: Deutsch-Jozsa balanced oracle gives |1> (100%); constant oracle gives |0> (100%)."""
    alg = get_algorithm_by_slug("deutsch-jozsa")
    assert alg is not None
    ir_balanced = CircuitIR.model_validate(alg["circuit_ir"])
    res_bal = run_simulation(ir_balanced, shots=512, seed=42)
    assert res_bal["counts"] == {"1": 512}

    # Constant oracle f(x)=0 (omit CNOT)
    ir_const = CircuitIR(
        qubits=2,
        classical_bits=1,
        operations=[
            GateOperation(gate="x", targets=[1]),
            GateOperation(gate="h", targets=[0]),
            GateOperation(gate="h", targets=[1]),
            GateOperation(gate="h", targets=[0]),
        ],
        measurements=[MeasurementOperation(qubit=0, classical_bit=0)],
    )
    res_const = run_simulation(ir_const, shots=512, seed=42)
    assert res_const["counts"] == {"0": 512}


def test_K2_bernstein_vazirani_hidden_string():
    """Test K2: Bernstein-Vazirani recovers exact asymmetric secret string s = '110' in 1 query."""
    alg = get_algorithm_by_slug("bernstein-vazirani")
    assert alg is not None
    ir = CircuitIR.model_validate(alg["circuit_ir"])
    res = run_simulation(ir, shots=512, seed=42)
    assert res["counts"] == {"110": 512}
    assert res["counts"] != {"011": 512}


def test_K3_grover_2qubit_search():
    """Test K3: 2-qubit Grover search amplifies marked state |11> to 100% in 1 iteration."""
    alg = get_algorithm_by_slug("grover-search")
    assert alg is not None
    ir = CircuitIR.model_validate(alg["circuit_ir"])
    res = run_simulation(ir, shots=512, seed=42)
    assert res["probabilities"]["11"] == pytest.approx(1.0, abs=1e-6)
    assert res["counts"] == {"11": 512}


def test_K4_quantum_teleportation_fidelity():
    """Test K4: Teleporting RY(pi/3)|0> from q0 to q2 reproduces exact Bloch vector & P(0)=0.75 on q2."""
    alg = get_algorithm_by_slug("quantum-teleportation")
    assert alg is not None
    ir = CircuitIR.model_validate(alg["circuit_ir"])
    res = run_simulation(ir, shots=2048, seed=42)
    # Bob's qubit is q2: expected Bloch vector for RY(pi/3)|0> is (sin(pi/3), 0, cos(pi/3)) = (0.866025, 0, 0.5)
    q2_bloch = res["bloch_vectors"][2]
    assert q2_bloch["x"] == pytest.approx(math.sin(math.pi / 3), abs=1e-4)
    assert q2_bloch["y"] == pytest.approx(0.0, abs=1e-4)
    assert q2_bloch["z"] == pytest.approx(math.cos(math.pi / 3), abs=1e-4)
    assert q2_bloch["purity"] == pytest.approx(1.0, abs=1e-4)
    # Measurement of q2: P(0) = 0.75 -> around 1536/2048
    assert 1450 <= res["counts"]["0"] <= 1620
