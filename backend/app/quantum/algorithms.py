"""Verified Quantum Algorithms catalog and real classical optimization loops for QAOA & VQE.

Includes all 5 algorithms from PDF Page 3 (Deutsch-Jozsa, Grover's Search,
Quantum Teleportation, QAOA, VQE) plus Bernstein-Vazirani.
"""

import math
from typing import Any, Dict, List, Optional
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from scipy.optimize import minimize

from app.quantum.circuit_ir import CircuitIR
from app.quantum.simulator import (
    acquire_simulation_slot,
    compute_statevector_fidelity,
    run_simulation,
    verify_teleportation_mid_circuit_aer,
)


ALGORITHMS_CATALOG: List[Dict[str, Any]] = [
    {
        "slug": "deutsch-jozsa",
        "title": "Deutsch-Jozsa Algorithm",
        "difficulty": "Beginner",
        "category": "Oracle & Interference",
        "qubits": 2,
        "summary": "Determines whether a hidden boolean function f(x) is constant or balanced in a single quantum query instead of multiple classical queries.",
        "problem_statement": (
            "Given a black-box oracle computing f: {0,1}^n -> {0,1} with the promise that f is either "
            "constant (same output for all inputs) or balanced (outputs 0 for half the inputs and 1 for the other half), "
            "determine which type f is using as few queries as possible."
        ),
        "beginner_explanation": (
            "Classically, you must check at least two inputs (and up to 2^(n-1)+1 for n bits) to be 100% sure. "
            "Deutsch-Jozsa places the input qubit into superposition with a Hadamard gate, uses phase kickback "
            "from an ancilla qubit prepared in |−⟩ = (|0⟩ − |1⟩)/√2, and then applies a final Hadamard gate. "
            "Constructive and destructive interference forces the input qubit to |0⟩ if constant, or |1⟩ if balanced!"
        ),
        "math_intuition": (
            "Start with |0⟩|1⟩ -> apply H⊗H to obtain |+⟩|−⟩. The balanced oracle U_f (CNOT from q0 to q1 for f(x)=x) "
            "kicks a (−1)^{f(x)} phase onto the input: (|0⟩ − |1⟩)/√2 ⊗ |−⟩ = |−⟩|−⟩. Applying H to q0 maps |−⟩ -> |1⟩ "
            "with probability 1.0 (whereas a constant oracle leaves q0 in |+⟩ -> H -> |0⟩ with probability 1.0)."
        ),
        "oracle_type": "Balanced oracle f(x) = x implemented via CNOT(q0 -> q1)",
        "circuit_ir": {
            "schema_version": 1,
            "qubits": 2,
            "classical_bits": 1,
            "operations": [
                {"gate": "x", "controls": [], "targets": [1], "parameters": []},
                {"gate": "h", "controls": [], "targets": [0], "parameters": []},
                {"gate": "h", "controls": [], "targets": [1], "parameters": []},
                {"gate": "cx", "controls": [0], "targets": [1], "parameters": []},
                {"gate": "h", "controls": [], "targets": [0], "parameters": []},
            ],
            "measurements": [{"qubit": 0, "classical_bit": 0}],
        },
        "expected_output": {
            "target_basis": "1",
            "expected_probability": 1.0,
            "interpretation": "Measuring q0 = 1 with 100% probability proves the oracle f(x)=x is BALANCED in 1 query.",
        },
        "checkpoint": {
            "description": "Verify that the balanced oracle yields outcome '1' on input qubit q0 with >= 95% probability in sampled shots and ~100% ideal probability.",
            "target_counts_keys": ["1"],
            "min_probability": 0.95,
            "check_ideal_counts_qubit_basis": {"1": 1.0},
            "tolerance": 0.02,
        },
        "code_snippet": (
            "from qiskit import QuantumCircuit\n"
            "qc = QuantumCircuit(2, 1)\n"
            "qc.x(1)          # Prepare ancilla in |1>\n"
            "qc.h(0)          # Superposition on input\n"
            "qc.h(1)          # Ancilla into |-> for phase kickback\n"
            "qc.cx(0, 1)      # Balanced oracle f(x) = x\n"
            "qc.h(0)          # Interference step\n"
            "qc.measure(0, 0)\n"
        ),
        "supports_optimization": False,
        "supports_dynamic_feed_forward": False,
        "quiz_slug": "algorithms-mastery",
    },
    {
        "slug": "bernstein-vazirani",
        "title": "Bernstein-Vazirani Algorithm",
        "difficulty": "Beginner",
        "category": "Oracle & Phase Kickback",
        "qubits": 4,
        "summary": "Recovers a secret n-bit string s from a linear oracle f(x) = s · x (mod 2) in exactly ONE quantum query.",
        "problem_statement": (
            "An oracle computes f(x) = s · x (mod 2) for a hidden bitstring s ∈ {0,1}^n. "
            "Classically, recovering all n bits requires n queries (testing one bit at a time). "
            "Bernstein-Vazirani recovers the entire secret string s in 1 query."
        ),
        "beginner_explanation": (
            "We prepare 3 input qubits (q0, q1, q2) in equal superposition and 1 ancilla qubit (q3) in |−⟩. "
            "Using the asymmetric secret string s = '110' (q0=1, q1=1, q2=0), the oracle applies CNOTs from q0 and q1 "
            "into the ancilla q3. Phase kickback flips those exact qubits, and a final layer of Hadamard gates "
            "decodes the hidden string directly into the measurement bits (c0 c1 c2) = '110'!"
        ),
        "math_intuition": (
            "H^{⊗n}|0⟩^{⊗n} ⊗ |−⟩ -> Oracle applies (-1)^{s·x} -> (1/√2^n) Σ_x (-1)^{s·x}|x⟩. "
            "Applying H^{⊗n} performs the inverse Hadamard transform, yielding |s⟩ = |110⟩ (q0-left) with probability 1.0."
        ),
        "oracle_type": "Hidden asymmetric bitstring s = '110' (CNOT from q0->q3 and q1->q3)",
        "circuit_ir": {
            "schema_version": 1,
            "qubits": 4,
            "classical_bits": 3,
            "operations": [
                {"gate": "x", "controls": [], "targets": [3], "parameters": []},
                {"gate": "h", "controls": [], "targets": [0], "parameters": []},
                {"gate": "h", "controls": [], "targets": [1], "parameters": []},
                {"gate": "h", "controls": [], "targets": [2], "parameters": []},
                {"gate": "h", "controls": [], "targets": [3], "parameters": []},
                {"gate": "cx", "controls": [0], "targets": [3], "parameters": []},
                {"gate": "cx", "controls": [1], "targets": [3], "parameters": []},
                {"gate": "h", "controls": [], "targets": [0], "parameters": []},
                {"gate": "h", "controls": [], "targets": [1], "parameters": []},
                {"gate": "h", "controls": [], "targets": [2], "parameters": []},
            ],
            "measurements": [
                {"qubit": 0, "classical_bit": 0},
                {"qubit": 1, "classical_bit": 1},
                {"qubit": 2, "classical_bit": 2},
            ],
        },
        "expected_output": {
            "target_basis": "110",
            "expected_probability": 1.0,
            "interpretation": "Measuring classical bits (c0 c1 c2) = '110' recovers the exact asymmetric hidden string s = 110 in 1 query (distinguishing it from reversed '011').",
        },
        "checkpoint": {
            "description": "Verify that measuring (c0 c1 c2) recovers exact asymmetric string '110' (not reversed '011') with >= 95% probability.",
            "target_counts_keys": ["110"],
            "min_probability": 0.95,
            "tolerance": 0.02,
        },
        "code_snippet": (
            "from qiskit import QuantumCircuit\n"
            "qc = QuantumCircuit(4, 3)\n"
            "qc.x(3)\n"
            "qc.h(0)\nqc.h(1)\nqc.h(2)\nqc.h(3)\n"
            "# Oracle for asymmetric secret string s = 110 (q0=1, q1=1, q2=0)\n"
            "qc.cx(0, 3)\n"
            "qc.cx(1, 3)\n"
            "qc.h(0)\nqc.h(1)\nqc.h(2)\n"
            "qc.measure([0, 1, 2], [0, 1, 2])\n"
        ),
        "supports_optimization": False,
        "supports_dynamic_feed_forward": False,
        "quiz_slug": "algorithms-mastery",
    },
    {
        "slug": "grover-search",
        "title": "Grover's Search Algorithm",
        "difficulty": "Intermediate",
        "category": "Amplitude Amplification",
        "qubits": 2,
        "summary": "Finds a marked item in an unstructured search space of size N in O(√N) queries — a quadratic speedup over classical search.",
        "problem_statement": (
            "Given an unsorted database of N = 2^n items where one target item w satisfies f(w)=1, "
            "find w. Classical search needs O(N) checks on average; Grover's algorithm succeeds in O(√N) iterations."
        ),
        "beginner_explanation": (
            "For N = 4 items (2 qubits: |00⟩, |01⟩, |10⟩, |11⟩), Grover starts with an equal 25% superposition. "
            "Step 1 (Oracle): CZ flips the sign (phase) of the marked state |11⟩ from +0.5 to -0.5. "
            "Step 2 (Diffusion / Inversion about the Mean): reflects all amplitudes around their average, "
            "boosting |11⟩ all the way to amplitude 1.0 (100% probability) in just ONE iteration!"
        ),
        "math_intuition": (
            "Initial state |s⟩ = H⊗H|00⟩ = 0.5(|00⟩+|01⟩+|10⟩+|11⟩). "
            "Oracle U_w = CZ gives 0.5(|00⟩+|01⟩+|10⟩-|11⟩), mean = 0.25. "
            "Diffusion D = H⊗H · X⊗X · CZ · X⊗X · H⊗H reflects each amplitude a_i -> 2·mean - a_i, "
            "mapping 0.5 -> 0 and -0.5 -> 1.0 on |11⟩ (up to global phase)."
        ),
        "oracle_type": "Phase-marking oracle for target state |11⟩ via CZ(0, 1)",
        "circuit_ir": {
            "schema_version": 1,
            "qubits": 2,
            "classical_bits": 2,
            "operations": [
                {"gate": "h", "controls": [], "targets": [0], "parameters": []},
                {"gate": "h", "controls": [], "targets": [1], "parameters": []},
                {"gate": "cz", "controls": [0], "targets": [1], "parameters": []},
                {"gate": "h", "controls": [], "targets": [0], "parameters": []},
                {"gate": "h", "controls": [], "targets": [1], "parameters": []},
                {"gate": "x", "controls": [], "targets": [0], "parameters": []},
                {"gate": "x", "controls": [], "targets": [1], "parameters": []},
                {"gate": "cz", "controls": [0], "targets": [1], "parameters": []},
                {"gate": "x", "controls": [], "targets": [0], "parameters": []},
                {"gate": "x", "controls": [], "targets": [1], "parameters": []},
                {"gate": "h", "controls": [], "targets": [0], "parameters": []},
                {"gate": "h", "controls": [], "targets": [1], "parameters": []},
            ],
            "measurements": [
                {"qubit": 0, "classical_bit": 0},
                {"qubit": 1, "classical_bit": 1},
            ],
        },
        "expected_output": {
            "target_basis": "11",
            "expected_probability": 1.0,
            "interpretation": "After 1 Grover iteration on 2 qubits, the marked state |11⟩ is amplified from 25% to 100%.",
        },
        "checkpoint": {
            "description": "Verify that 1 Grover iteration amplifies marked state |11⟩ to >= 95% probability.",
            "target_counts_keys": ["11"],
            "min_probability": 0.95,
            "tolerance": 0.02,
        },
        "code_snippet": (
            "from qiskit import QuantumCircuit\n"
            "qc = QuantumCircuit(2)\n"
            "# 1. Equal superposition\n"
            "qc.h(0)\nqc.h(1)\n"
            "# 2. Oracle marking |11>\n"
            "qc.cz(0, 1)\n"
            "# 3. Diffusion operator\n"
            "qc.h(0)\nqc.h(1)\n"
            "qc.x(0)\nqc.x(1)\n"
            "qc.cz(0, 1)\n"
            "qc.x(0)\nqc.x(1)\n"
            "qc.h(0)\nqc.h(1)\n"
            "qc.measure_all()\n"
        ),
        "supports_optimization": False,
        "supports_dynamic_feed_forward": False,
        "quiz_slug": "algorithms-mastery",
    },
    {
        "slug": "quantum-teleportation",
        "title": "Quantum Teleportation Protocol",
        "difficulty": "Intermediate",
        "category": "Quantum Communication & Entanglement",
        "qubits": 3,
        "summary": "Transfers an arbitrary unknown quantum state from Alice's qubit (q0) to Bob's distant qubit (q2) using a shared Bell pair and classical communication.",
        "problem_statement": (
            "Alice holds a qubit q0 in an unknown quantum state |ψ⟩ = α|0⟩ + β|1⟩ and wants to transmit |ψ⟩ to Bob (q2) "
            "without physically sending the particle or cloning it (which is impossible by the No-Cloning Theorem)."
        ),
        "beginner_explanation": (
            "Step 1: Prepare an example state |ψ⟩ = RY(π/3)|0⟩ on q0 (P(0) = cos²(π/6) = 75%, P(1) = sin²(π/6) = 25%). "
            "Step 2: Create a shared entangled Bell pair between q1 (Alice) and q2 (Bob) using H(1) and CX(1,2). "
            "Step 3: Alice entangles q0 with q1 via CX(0,1) and H(0). "
            "Step 4: By the Principle of Deferred Measurement, CX(1,2) and CZ(0,2) reconstruct the exact state |ψ⟩ on Bob's qubit q2 — "
            "and our checkpoint also cross-verifies dynamic mid-circuit measurement + classical `if_test` feed-forward directly on Qiskit Aer!"
        ),
        "math_intuition": (
            "With |ψ⟩ = cos(π/6)|0⟩ + sin(π/6)|1⟩ on q0, after H(1), CX(1,2), CX(0,1), H(0), CX(1,2), CZ(0,2), "
            "the 3-qubit state factors cleanly as |+⟩|+⟩ ⊗ |ψ⟩, so Bob's qubit q2 has exact reduced state |ψ⟩ "
            "with P(q2=0) = 0.75, P(q2=1) = 0.25, Bloch vector (sin(π/3) ≈ 0.866, 0, cos(π/3) = 0.5), and purity = 1.0."
        ),
        "oracle_type": "Deferred-measurement teleportation of |ψ⟩ = RY(π/3)|0⟩ from q0 to q2 (+ dynamic Aer feed-forward check)",
        "circuit_ir": {
            "schema_version": 1,
            "qubits": 3,
            "classical_bits": 1,
            "operations": [
                {"gate": "ry", "controls": [], "targets": [0], "parameters": [round(math.pi / 3, 6)]},
                {"gate": "h", "controls": [], "targets": [1], "parameters": []},
                {"gate": "cx", "controls": [1], "targets": [2], "parameters": []},
                {"gate": "cx", "controls": [0], "targets": [1], "parameters": []},
                {"gate": "h", "controls": [], "targets": [0], "parameters": []},
                {"gate": "cx", "controls": [1], "targets": [2], "parameters": []},
                {"gate": "cz", "controls": [0], "targets": [2], "parameters": []},
            ],
            "measurements": [{"qubit": 2, "classical_bit": 0}],
        },
        "expected_output": {
            "target_basis": "0",
            "expected_probability": 0.75,
            "interpretation": (
                "Bob's qubit q2 reproduces Alice's original state RY(π/3)|0⟩ with P(0) = 75% and P(1) = 25% "
                "(Bloch vector z = cos(π/3) = 0.5, x = sin(π/3) ≈ 0.866, purity = 1.0)."
            ),
        },
        "checkpoint": {
            "description": "Verify Bob's qubit q2 matches P(0) ≈ 0.75 (±0.06 finite-shot tolerance) and cross-check dynamic mid-circuit feed-forward via Qiskit Aer if_test.",
            "target_counts_keys": ["0"],
            "expected_p0": 0.75,
            "tolerance": 0.06,
        },
        "code_snippet": (
            "from qiskit import QuantumCircuit\n"
            "from math import pi\n"
            "qc = QuantumCircuit(3, 1)\n"
            "# Prepare state |psi> = RY(pi/3)|0> on Alice's q0\n"
            "qc.ry(pi/3, 0)\n"
            "# Create Bell pair between q1 and q2\n"
            "qc.h(1)\n"
            "qc.cx(1, 2)\n"
            "# Bell-basis entangling on Alice's side\n"
            "qc.cx(0, 1)\n"
            "qc.h(0)\n"
            "# Deferred conditional corrections on Bob's q2\n"
            "qc.cx(1, 2)\n"
            "qc.cz(0, 2)\n"
            "qc.measure(2, 0)\n"
        ),
        "supports_optimization": False,
        "supports_dynamic_feed_forward": True,
        "quiz_slug": "algorithms-mastery",
    },
    {
        "slug": "qaoa",
        "title": "QAOA (Quantum Approximate Optimization Algorithm)",
        "difficulty": "Advanced",
        "category": "Variational & Optimization",
        "qubits": 2,
        "summary": "Tunes a parameterized cost-and-mixer circuit with a classical optimizer to maximize the objective of combinatorial problems like MaxCut.",
        "problem_statement": (
            "Given a 2-node graph connected by a single edge (0, 1), partition the vertices into two groups "
            "to maximize the number of cut edges (MaxCut). The optimal bitstrings are |01⟩ and |10⟩ (cut value = 1.0)."
        ),
        "beginner_explanation": (
            "QAOA alternates a Problem/Cost unitary e^{-i γ H_C} (CNOT-RZ-CNOT) and a Mixer unitary e^{-i β H_B} (RX rotations), "
            "while a classical optimizer (SciPy COBYLA) tunes (γ, β) to maximize the expected cut value ⟨H_C⟩. "
            "At the optimal depth-1 angles (γ = π/2, β = π/8), destructive interference eliminates |00⟩ and |11⟩, "
            "concentrating 100% of probability onto the optimal MaxCut answers |01⟩ (50%) and |10⟩ (50%)!"
        ),
        "math_intuition": (
            "Cost Hamiltonian H_C = (I − Z₀Z₁)/2; cost unitary U_C(γ) = CX(0,1) · RZ(−γ, 1) · CX(0,1) (up to global phase) "
            "with γ = π/2 applies phase e^{+iπ/4} to |00⟩,|11⟩ and e^{−iπ/4} to |01⟩,|10⟩. "
            "Mixer U_B(β) = RX(2β)⊗RX(2β) at β = π/8 (RX(π/4)) yields ⟨H_C⟩ = 1.0 on (|01⟩ + |10⟩)/√2."
        ),
        "oracle_type": "Depth p=1 QAOA for 2-node MaxCut with live SciPy COBYLA optimization",
        "circuit_ir": {
            "schema_version": 1,
            "qubits": 2,
            "classical_bits": 2,
            "operations": [
                {"gate": "h", "controls": [], "targets": [0], "parameters": []},
                {"gate": "h", "controls": [], "targets": [1], "parameters": []},
                {"gate": "cx", "controls": [0], "targets": [1], "parameters": []},
                {"gate": "rz", "controls": [], "targets": [1], "parameters": [round(-math.pi / 2, 6)]},
                {"gate": "cx", "controls": [0], "targets": [1], "parameters": []},
                {"gate": "rx", "controls": [], "targets": [0], "parameters": [round(math.pi / 4, 6)]},
                {"gate": "rx", "controls": [], "targets": [1], "parameters": [round(math.pi / 4, 6)]},
            ],
            "measurements": [
                {"qubit": 0, "classical_bit": 0},
                {"qubit": 1, "classical_bit": 1},
            ],
        },
        "expected_output": {
            "target_basis": "01 / 10",
            "expected_probability": 1.0,
            "interpretation": "Combined probability of optimal MaxCut solutions |01⟩ (50%) + |10⟩ (50%) reaches 100%, with expected cut value ⟨H_C⟩ = 1.0.",
        },
        "checkpoint": {
            "description": "Verify that combined optimal MaxCut outcome probability P(01) + P(10) >= 0.95 (⟨H_C⟩ ≈ 1.0).",
            "target_counts_keys": ["01", "10"],
            "min_probability": 0.95,
            "tolerance": 0.02,
        },
        "code_snippet": (
            "from qiskit import QuantumCircuit\n"
            "from math import pi\n"
            "qc = QuantumCircuit(2)\n"
            "# 1. Equal superposition\n"
            "qc.h(0)\nqc.h(1)\n"
            "# 2. Cost layer U_C(gamma = pi/2) for edge (0,1)\n"
            "qc.cx(0, 1)\n"
            "qc.rz(-pi / 2, 1)\n"
            "qc.cx(0, 1)\n"
            "# 3. Mixer layer U_B(beta = pi/8) => RX(2*beta = pi/4)\n"
            "qc.rx(pi / 4, 0)\n"
            "qc.rx(pi / 4, 1)\n"
            "qc.measure_all()\n"
        ),
        "supports_optimization": True,
        "supports_dynamic_feed_forward": False,
        "quiz_slug": "algorithms-mastery",
    },
    {
        "slug": "vqe",
        "title": "VQE (Variational Quantum Eigensolver)",
        "difficulty": "Advanced",
        "category": "Variational & Eigenvalue Estimation",
        "qubits": 2,
        "summary": "Uses a parameterized quantum ansatz and classical optimizer to minimize the expectation value ⟨ψ(θ)|H|ψ(θ)⟩ of a didactic 2-qubit Hamiltonian.",
        "problem_statement": (
            "Find the lowest-energy (ground) state of the didactic 2-qubit Hamiltonian H = Z₀Z₁ − X₀X₁ "
            "(exact minimum eigenvalue E₀ = −2.0, corresponding to the entangled eigenstate (|01⟩ + |10⟩)/√2). "
            "Note: This is a minimal educational toy Hamiltonian rather than a full ab initio STO-3G molecular simulation."
        ),
        "beginner_explanation": (
            "VQE pairs a quantum circuit (ansatz) with a classical optimizer (SciPy COBYLA): the quantum circuit prepares "
            "|ψ(θ)⟩ = CX(0,1)·(RY(θ)⊗X)|00⟩ = cos(θ/2)|01⟩ + sin(θ/2)|10⟩ and evaluates ⟨Z₀Z₁⟩ − ⟨X₀X₁⟩, while the classical optimizer "
            "updates θ to minimize the energy. Near θ* = π/2, the energy converges from 0 or −1 down to the exact ground energy E₀ = −2.0!"
        ),
        "math_intuition": (
            "H = Z₀Z₁ − X₀X₁. For |ψ(θ)⟩ = cos(θ/2)|01⟩ + sin(θ/2)|10⟩: "
            "⟨Z₀Z₁⟩ = −1 for all θ, and ⟨X₀X₁⟩ = sin(θ), so E(θ) = −1 − sin(θ). "
            "The minimum occurs at θ = π/2 with E(π/2) = −2.0 and exact state (|01⟩ + |10⟩)/√2 (Bloch radius = 0.0)."
        ),
        "oracle_type": "Didactic 2-qubit Hamiltonian H = Z₀Z₁ − X₀X₁ with live SciPy optimization",
        "circuit_ir": {
            "schema_version": 1,
            "qubits": 2,
            "classical_bits": 2,
            "operations": [
                {"gate": "x", "controls": [], "targets": [1], "parameters": []},
                {"gate": "ry", "controls": [], "targets": [0], "parameters": [round(math.pi / 2, 6)]},
                {"gate": "cx", "controls": [0], "targets": [1], "parameters": []},
            ],
            "measurements": [
                {"qubit": 0, "classical_bit": 0},
                {"qubit": 1, "classical_bit": 1},
            ],
        },
        "expected_output": {
            "target_basis": "01 / 10",
            "expected_probability": 1.0,
            "interpretation": "Prepares the entangled ground state (|01⟩ + |10⟩)/√2 with exact energy ⟨H⟩ = −2.0 (⟨Z₀Z₁⟩ = −1.0, ⟨X₀X₁⟩ = +1.0, Bloch radius = 0.0).",
        },
        "checkpoint": {
            "description": "Verify both outcome probabilities P(01)+P(10) >= 0.95 AND phase-sensitive fidelity >= 0.99 with (|01⟩ + |10⟩)/√2 (so ⟨H⟩ = −2.0, not excited 0.0).",
            "target_counts_keys": ["01", "10"],
            "min_probability": 0.95,
            "target_statevector_q0_left": [0, 1 / math.sqrt(2), 1 / math.sqrt(2), 0],
            "min_fidelity": 0.99,
            "tolerance": 0.02,
        },
        "code_snippet": (
            "from qiskit import QuantumCircuit\n"
            "from math import pi\n"
            "qc = QuantumCircuit(2)\n"
            "# 1. Prepare reference state |01>\n"
            "qc.x(1)\n"
            "# 2. Variational rotation RY(theta = pi/2) + entangler\n"
            "qc.ry(pi / 2, 0)\n"
            "qc.cx(0, 1)\n"
            "qc.measure_all()\n"
        ),
        "supports_optimization": True,
        "supports_dynamic_feed_forward": False,
        "quiz_slug": "algorithms-mastery",
    },
]


def get_algorithm_by_slug(slug: str) -> Dict[str, Any] | None:
    for alg in ALGORITHMS_CATALOG:
        if alg["slug"] == slug:
            return alg
    return None


def optimize_qaoa_maxcut(
    initial_gamma: float = 0.35,
    initial_beta: float = 0.30,
    max_iter: int = 40,
) -> Dict[str, Any]:
    """Run a real SciPy COBYLA classical optimization loop over depth p=1 QAOA for 2-node MaxCut."""
    cost_op = SparsePauliOp.from_list([("II", 0.5), ("ZZ", -0.5)])
    history: List[Dict[str, float]] = []

    def _build_ir(gamma: float, beta: float) -> CircuitIR:
        return CircuitIR(
            schema_version=1,
            qubits=2,
            classical_bits=2,
            operations=[
                {"gate": "h", "controls": [], "targets": [0], "parameters": []},
                {"gate": "h", "controls": [], "targets": [1], "parameters": []},
                {"gate": "cx", "controls": [0], "targets": [1], "parameters": []},
                {"gate": "rz", "controls": [], "targets": [1], "parameters": [round(-float(gamma), 6)]},
                {"gate": "cx", "controls": [0], "targets": [1], "parameters": []},
                {"gate": "rx", "controls": [], "targets": [0], "parameters": [round(2.0 * float(beta), 6)]},
                {"gate": "rx", "controls": [], "targets": [1], "parameters": [round(2.0 * float(beta), 6)]},
            ],
            measurements=[
                {"qubit": 0, "classical_bit": 0},
                {"qubit": 1, "classical_bit": 1},
            ],
        )

    def _objective(params: np.ndarray) -> float:
        gamma, beta = float(params[0]), float(params[1])
        qc = QuantumCircuit(2)
        qc.h(0)
        qc.h(1)
        qc.cx(0, 1)
        qc.rz(-gamma, 1)
        qc.cx(0, 1)
        qc.rx(2.0 * beta, 0)
        qc.rx(2.0 * beta, 1)
        sv = Statevector.from_instruction(qc)
        expected_cut = float(np.real(sv.expectation_value(cost_op)))
        history.append(
            {
                "iteration": len(history) + 1,
                "gamma": round(gamma, 5),
                "beta": round(beta, 5),
                "value": round(expected_cut, 6),
            }
        )
        return -expected_cut  # Minimize negative cut value to maximize MaxCut

    with acquire_simulation_slot(timeout=2.0):
        res = minimize(
            _objective,
            x0=np.array([initial_gamma, initial_beta], dtype=float),
            method="COBYLA",
            options={"maxiter": max(5, min(max_iter, 100)), "rhobeg": 0.4},
        )
    opt_gamma, opt_beta = float(res.x[0]), float(res.x[1])
    opt_ir = _build_ir(opt_gamma, opt_beta)
    final_cut = float(-res.fun)
    return {
        "algorithm": "qaoa",
        "problem": "2-Node MaxCut (edge 0–1)",
        "hamiltonian": "H_C = 0.5·(I − Z₀Z₁)",
        "optimizer": "scipy.optimize.minimize (COBYLA)",
        "objective_name": "Expected Cut Value ⟨H_C⟩ (maximize to 1.0)",
        "initial_parameters": {"gamma": round(initial_gamma, 5), "beta": round(initial_beta, 5)},
        "optimal_parameters": {"gamma": round(opt_gamma, 5), "beta": round(opt_beta, 5)},
        "initial_value": history[0]["value"] if history else 0.0,
        "optimal_value": round(final_cut, 6),
        "exact_optimum": 1.0,
        "iterations": len(history),
        "converged": bool(res.success or final_cut > 0.98),
        "history": history,
        "optimized_circuit_ir": opt_ir.model_dump(),
    }


def optimize_vqe_didactic(
    initial_theta: float = 0.2,
    max_iter: int = 40,
) -> Dict[str, Any]:
    """Run a real SciPy COBYLA classical optimization loop for didactic VQE H = Z₀Z₁ − X₀X₁."""
    zz_op = SparsePauliOp.from_list([("ZZ", 1.0)])
    xx_op = SparsePauliOp.from_list([("XX", 1.0)])
    h_op = SparsePauliOp.from_list([("ZZ", 1.0), ("XX", -1.0)])
    history: List[Dict[str, float]] = []

    def _build_ir(theta: float) -> CircuitIR:
        return CircuitIR(
            schema_version=1,
            qubits=2,
            classical_bits=2,
            operations=[
                {"gate": "x", "controls": [], "targets": [1], "parameters": []},
                {"gate": "ry", "controls": [], "targets": [0], "parameters": [round(float(theta), 6)]},
                {"gate": "cx", "controls": [0], "targets": [1], "parameters": []},
            ],
            measurements=[
                {"qubit": 0, "classical_bit": 0},
                {"qubit": 1, "classical_bit": 1},
            ],
        )

    def _energy(params: np.ndarray) -> float:
        theta = float(params[0])
        qc = QuantumCircuit(2)
        qc.x(1)
        qc.ry(theta, 0)
        qc.cx(0, 1)
        sv = Statevector.from_instruction(qc)
        e = float(np.real(sv.expectation_value(h_op)))
        zz = float(np.real(sv.expectation_value(zz_op)))
        xx = float(np.real(sv.expectation_value(xx_op)))
        history.append(
            {
                "iteration": len(history) + 1,
                "theta": round(theta, 5),
                "zz": round(zz, 6),
                "xx": round(xx, 6),
                "value": round(e, 6),
            }
        )
        return e

    with acquire_simulation_slot(timeout=2.0):
        res = minimize(
            _energy,
            x0=np.array([initial_theta], dtype=float),
            method="COBYLA",
            options={"maxiter": max(5, min(max_iter, 100)), "rhobeg": 0.5},
        )
        opt_theta = float(res.x[0])
        qc_opt = QuantumCircuit(2)
        qc_opt.x(1)
        qc_opt.ry(opt_theta, 0)
        qc_opt.cx(0, 1)
        sv_opt = Statevector.from_instruction(qc_opt)
        opt_zz = float(np.real(sv_opt.expectation_value(zz_op)))
        opt_xx = float(np.real(sv_opt.expectation_value(xx_op)))
        opt_e = float(np.real(sv_opt.expectation_value(h_op)))
    opt_ir = _build_ir(opt_theta)
    target_sv = [0, 1 / math.sqrt(2), 1 / math.sqrt(2), 0]
    fidelity = compute_statevector_fidelity(opt_ir, target_sv)
    return {
        "algorithm": "vqe",
        "problem": "Didactic 2-Qubit Hamiltonian Ground State (switch to h2_sto3g for real STO-3G H₂)",
        "hamiltonian": "H = Z₀Z₁ − X₀X₁",
        "optimizer": "scipy.optimize.minimize (COBYLA)",
        "objective_name": "Energy Expectation Value ⟨H⟩ (minimize to −2.0)",
        "initial_parameters": {"theta": round(initial_theta, 5)},
        "optimal_parameters": {"theta": round(opt_theta, 5)},
        "initial_value": history[0]["value"] if history else 0.0,
        "optimal_value": round(opt_e, 6),
        "exact_optimum": -2.0,
        "ground_state_fidelity": round(fidelity, 6),
        "expectation_breakdown": {
            "zz": round(opt_zz, 6),
            "xx": round(opt_xx, 6),
        },
        "iterations": len(history),
        "converged": bool(res.success or float(res.fun) < -1.98),
        "history": history,
        "optimized_circuit_ir": opt_ir.model_dump(),
    }


def optimize_vqe_h2_sto3g(
    initial_theta: float = 0.2,
    max_iter: int = 60,
) -> Dict[str, Any]:
    """Run VQE with SciPy COBYLA on the published 2-qubit parity-reduced H₂ (STO-3G, R=0.735 Å) Hamiltonian.

    Coefficients from O'Malley et al., Phys. Rev. X 6, 031007 (2016), Eq. (1):
    H_el = -1.0523732 II + 0.39793742 IZ - 0.39793742 ZI - 0.01128010 ZZ + 0.18093119 XX
    Nuclear repulsion E_nuc = +0.719969 Ha -> E_total = E_el + E_nuc = -1.137306 Ha.
    """
    nuc_rep = 0.719969
    h_op = SparsePauliOp.from_list(
        [
            ("II", -1.0523732),
            ("IZ", 0.39793742),
            ("ZI", -0.39793742),
            ("ZZ", -0.01128010),
            ("XX", 0.18093119),
        ]
    )
    eigvals, eigvecs = np.linalg.eigh(h_op.to_matrix())
    exact_el = float(np.real(eigvals[0]))
    exact_vec_qiskit = eigvecs[:, 0]
    # Convert exact ground eigenvector from Qiskit little-endian to canonical q0_left
    exact_vec_q0_left = np.zeros(4, dtype=complex)
    for idx_q in range(4):
        idx_c = int(format(idx_q, "02b")[::-1], 2)
        exact_vec_q0_left[idx_c] = exact_vec_qiskit[idx_q]

    zz_op = SparsePauliOp.from_list([("ZZ", 1.0)])
    xx_op = SparsePauliOp.from_list([("XX", 1.0)])
    history: List[Dict[str, float]] = []

    def _build_ir(theta: float) -> CircuitIR:
        return CircuitIR(
            schema_version=1,
            qubits=2,
            classical_bits=2,
            operations=[
                {"gate": "x", "controls": [], "targets": [1], "parameters": []},
                {"gate": "ry", "controls": [], "targets": [0], "parameters": [round(float(theta), 6)]},
                {"gate": "cx", "controls": [0], "targets": [1], "parameters": []},
            ],
            measurements=[
                {"qubit": 0, "classical_bit": 0},
                {"qubit": 1, "classical_bit": 1},
            ],
        )

    def _energy(params: np.ndarray) -> float:
        theta = float(params[0])
        qc = QuantumCircuit(2)
        qc.x(1)
        qc.ry(theta, 0)
        qc.cx(0, 1)
        sv = Statevector.from_instruction(qc)
        e = float(np.real(sv.expectation_value(h_op)))
        history.append(
            {
                "iteration": len(history) + 1,
                "theta": round(theta, 5),
                "value": round(e, 6),
            }
        )
        return e

    with acquire_simulation_slot(timeout=2.0):
        # Start near Hartree-Fock / bonding region (theta=-2.5 or provided initial_theta)
        res = minimize(
            _energy,
            x0=np.array([initial_theta if abs(initial_theta - 0.2) > 1e-6 else -2.5], dtype=float),
            method="COBYLA",
            options={"maxiter": max(10, min(max_iter, 100)), "rhobeg": 0.45},
        )
        opt_theta = float(res.x[0])
        qc_opt = QuantumCircuit(2)
        qc_opt.x(1)
        qc_opt.ry(opt_theta, 0)
        qc_opt.cx(0, 1)
        sv_opt = Statevector.from_instruction(qc_opt)
        opt_e = float(np.real(sv_opt.expectation_value(h_op)))
        opt_zz = float(np.real(sv_opt.expectation_value(zz_op)))
        opt_xx = float(np.real(sv_opt.expectation_value(xx_op)))

    opt_ir = _build_ir(opt_theta)
    fidelity = compute_statevector_fidelity(opt_ir, exact_vec_q0_left.tolist())
    chem_err_ha = abs(opt_e - exact_el)
    return {
        "algorithm": "vqe",
        "hamiltonian_mode": "h2_sto3g",
        "problem": "H₂ Molecule Ground State (STO-3G, R=0.735 Å, O'Malley et al. PRX 2016)",
        "hamiltonian": "H_el = -1.05237·II + 0.39794·IZ - 0.39794·ZI - 0.01128·ZZ + 0.18093·XX (Ha)",
        "optimizer": "scipy.optimize.minimize (COBYLA)",
        "objective_name": "Electronic Energy ⟨H_el⟩ (Ha; +0.719969 Ha nuclear repulsion = total energy)",
        "initial_parameters": {"theta": round(float(history[0]["theta"]) if history else initial_theta, 5)},
        "optimal_parameters": {"theta": round(opt_theta, 5)},
        "initial_value": history[0]["value"] if history else 0.0,
        "optimal_value": round(opt_e, 6),
        "exact_optimum": round(exact_el, 6),
        "total_molecular_energy_ha": round(opt_e + nuc_rep, 6),
        "exact_total_energy_ha": round(exact_el + nuc_rep, 6),
        "chemical_accuracy_met": chem_err_ha < 0.0016,
        "ground_state_fidelity": round(fidelity, 6),
        "expectation_breakdown": {
            "zz": round(opt_zz, 6),
            "xx": round(opt_xx, 6),
        },
        "iterations": len(history),
        "converged": bool(res.success or chem_err_ha < 0.005),
        "history": history,
        "optimized_circuit_ir": opt_ir.model_dump(),
    }


def verify_algorithm_checkpoint(slug: str, shots: int = 1024, seed: int = 42) -> Dict[str, Any]:
    """Execute the algorithm circuit on Qiskit Aer and grade it against its checkpoint criteria."""
    alg = get_algorithm_by_slug(slug)
    if not alg:
        raise ValueError(f"Unknown algorithm: {slug}")
    ir = CircuitIR.model_validate(alg["circuit_ir"])
    sim = run_simulation(ir=ir, shots=shots, seed=seed, include_steps=False)
    cp = alg["checkpoint"]
    counts = sim["counts"]
    total_shots = sim["shots"]
    details: List[str] = []
    passed = True

    if "expected_p0" in cp:
        obs_p0 = counts.get("0", 0) / total_shots
        err = abs(obs_p0 - cp["expected_p0"])
        if err > cp["tolerance"]:
            passed = False
        details.append(f"Bob q2 P(0): observed {obs_p0:.3f} vs expected {cp['expected_p0']:.3f} (|err|={err:.3f})")
    else:
        matched_shots = sum(counts.get(k, 0) for k in cp["target_counts_keys"])
        matched_prob = matched_shots / total_shots
        if matched_prob < cp["min_probability"]:
            passed = False
        details.append(
            f"Target outcome(s) {cp['target_counts_keys']}: {matched_shots}/{total_shots} shots ({matched_prob*100:.1f}%, required >= {cp['min_probability']*100:.0f}%)"
        )

    fidelity: Optional[float] = None
    if "target_statevector_q0_left" in cp:
        fidelity = compute_statevector_fidelity(ir, cp["target_statevector_q0_left"])
        if fidelity < cp["min_fidelity"]:
            passed = False
        details.append(
            f"Phase-sensitive statevector fidelity: {fidelity:.4f} (required >= {cp['min_fidelity']:.2f})"
        )

    dynamic_check: Optional[Dict[str, Any]] = None
    if alg.get("supports_dynamic_feed_forward"):
        dynamic_check = verify_teleportation_mid_circuit_aer(theta=math.pi / 3, shots=shots, seed=seed)
        if dynamic_check["abs_error"] > 0.08 or dynamic_check["uncompute_p0"] < 0.99:
            passed = False
        details.append(
            f"Dynamic mid-circuit feed-forward (Aer if_test): Bob P(0)={dynamic_check['observed_p0']:.3f} vs expected {dynamic_check['expected_p0']:.3f}; uncompute P(0)={dynamic_check['uncompute_p0']:.3f} (verifies both X and Z corrections)"
        )

    return {
        "algorithm_slug": slug,
        "passed": passed,
        "checkpoint_description": cp["description"],
        "checks": details,
        "fidelity": round(fidelity, 6) if fidelity is not None else None,
        "dynamic_feed_forward_check": dynamic_check,
        "simulation": sim,
    }
