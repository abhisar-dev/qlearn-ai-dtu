"""Verified Quantum Algorithms catalog for the QLearn AI Algorithm Explorer.

Includes all 5 algorithms from PDF Page 3 (Deutsch-Jozsa, Grover's Search,
Quantum Teleportation, QAOA, VQE) plus Bernstein-Vazirani.
"""

import math
from typing import Dict, List, Any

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
            "For every bit equal to 1 in the secret string s = '101' (bits q0 and q2), the oracle applies a CNOT "
            "into the ancilla q3. Phase kickback flips the phase of those exact qubits, and a final layer of "
            "Hadamard gates decodes the hidden string directly into the measurement bits!"
        ),
        "math_intuition": (
            "H^{⊗n}|0⟩^{⊗n} ⊗ |−⟩ -> Oracle applies (-1)^{s·x} -> (1/√2^n) Σ_x (-1)^{s·x}|x⟩. "
            "Applying H^{⊗n} performs the inverse Hadamard transform, yielding |s⟩ = |101⟩ with probability 1.0."
        ),
        "oracle_type": "Hidden bitstring s = '101' (CNOT from q0->q3 and q2->q3)",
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
                {"gate": "cx", "controls": [2], "targets": [3], "parameters": []},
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
            "target_basis": "101",
            "expected_probability": 1.0,
            "interpretation": "Measuring classical bits (c0 c1 c2) = '101' recovers the exact hidden string s = 101 in 1 query.",
        },
        "code_snippet": (
            "from qiskit import QuantumCircuit\n"
            "qc = QuantumCircuit(4, 3)\n"
            "qc.x(3)\n"
            "qc.h(0)\nqc.h(1)\nqc.h(2)\nqc.h(3)\n"
            "# Oracle for secret string s = 101\n"
            "qc.cx(0, 3)\n"
            "qc.cx(2, 3)\n"
            "qc.h(0)\nqc.h(1)\nqc.h(2)\n"
            "qc.measure([0, 1, 2], [0, 1, 2])\n"
        ),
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
        "code_snippet": (
            "from qiskit import QuantumCircuit\n"
            "qc = QuantumCircuit(2, 2)\n"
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
            "Step 4: By the Principle of Deferred Measurement (mathematically identical to measuring q0, q1 and sending 2 classical bits), "
            "CX(1,2) and CZ(0,2) reconstruct the exact state |ψ⟩ on Bob's qubit q2!"
        ),
        "math_intuition": (
            "With |ψ⟩ = cos(π/6)|0⟩ + sin(π/6)|1⟩ on q0, after H(1), CX(1,2), CX(0,1), H(0), CX(1,2), CZ(0,2), "
            "the 3-qubit state factors cleanly as (|+⟩|+⟩) ⊗ |ψ⟩ (up to Bell basis pairing), so Bob's qubit q2 has "
            "exact reduced state |ψ⟩ with P(q2=0) = 0.75, P(q2=1) = 0.25, and purity = 1.0."
        ),
        "oracle_type": "Deferred-measurement teleportation of |ψ⟩ = RY(π/3)|0⟩ from q0 to q2",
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
        "quiz_slug": "algorithms-mastery",
    },
    {
        "slug": "qaoa",
        "title": "QAOA (Quantum Approximate Optimization Algorithm)",
        "difficulty": "Advanced",
        "category": "Variational & Optimization",
        "qubits": 2,
        "summary": "Tunes a parameterized cost-and-mixer circuit toward optimal solutions of combinatorial problems such as MaxCut.",
        "problem_statement": (
            "Given a 2-node graph connected by a single edge (0, 1), partition the vertices into two groups "
            "to maximize the number of cut edges (MaxCut). The optimal bitstrings are |01⟩ and |10⟩ (nodes in opposite partitions)."
        ),
        "beginner_explanation": (
            "QAOA alternates two layers: (1) a Problem/Cost unitary e^{-i γ H_C} that encodes the graph edges using CNOT-RZ-CNOT, "
            "and (2) a Mixer unitary e^{-i β H_B} using RX rotations that lets probability flow between candidate bitstrings. "
            "At the optimal depth-1 angles (γ = π/2, β = π/8), destructive interference eliminates the non-cut states |00⟩ and |11⟩, "
            "concentrating 100% of the probability onto the optimal MaxCut answers |01⟩ (50%) and |10⟩ (50%)!"
        ),
        "math_intuition": (
            "Cost Hamiltonian H_C = (I − Z₀Z₁)/2; cost unitary U_C(γ) = CX(0,1) · RZ(−γ, 1) · CX(0,1) (up to global phase) "
            "with γ = π/2 applies phase e^{+iπ/4} to |00⟩,|11⟩ and e^{−iπ/4} to |01⟩,|10⟩. "
            "Mixer U_B(β) = RX(2β)⊗RX(2β) at β = π/8 (RX(π/4)) interferes |00⟩,|11⟩ to 0 and maps the state to (|01⟩ + |10⟩)/√2, giving exact MaxCut probability 1.0."
        ),
        "oracle_type": "Depth p=1 QAOA for 2-node MaxCut at optimal parameters γ=π/2, β=π/8",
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
            "interpretation": "Combined probability of optimal MaxCut solutions |01⟩ (50%) + |10⟩ (50%) reaches 100%, with 0% on non-cut states |00⟩ and |11⟩.",
        },
        "code_snippet": (
            "from qiskit import QuantumCircuit\n"
            "from math import pi\n"
            "qc = QuantumCircuit(2, 2)\n"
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
        "quiz_slug": "algorithms-mastery",
    },
    {
        "slug": "vqe",
        "title": "VQE (Variational Quantum Eigensolver)",
        "difficulty": "Advanced",
        "category": "Quantum Chemistry & Variational",
        "qubits": 2,
        "summary": "Uses a parameterized quantum ansatz to prepare molecular ground states and estimate the lowest energy eigenvalue of a Hamiltonian.",
        "problem_statement": (
            "Find the lowest-energy (ground) state of a 2-qubit molecular Hamiltonian (such as the reduced H₂ molecule in the STO-3G basis), "
            "whose ground state is an entangled superposition of the Hartree-Fock state |01⟩ and the doubly excited state |10⟩."
        ),
        "beginner_explanation": (
            "VQE pairs a quantum circuit (ansatz) with a classical optimizer: the quantum computer prepares a trial state |ψ(θ)⟩ "
            "and measures its energy ⟨ψ(θ)|H|ψ(θ)⟩, while the classical loop adjusts θ to minimize energy. "
            "Here we execute the optimized 2-qubit singlet-like ansatz at θ = π/2: X(1) prepares |01⟩, RY(π/2) rotates q0, "
            "and CNOT(0,1) entangles the pair into (|01⟩ + |10⟩)/√2 — capturing electron correlation in the ground state!"
        ),
        "math_intuition": (
            "Ansatz |ψ(θ)⟩ = CX(0,1) · (RY(θ) ⊗ X)|00⟩ = cos(θ/2)|01⟩ + sin(θ/2)|10⟩. "
            "At θ = π/2, |ψ(π/2)⟩ = (|01⟩ + |10⟩)/√2 has ⟨Z₀Z₁⟩ = −1.0 and ⟨X₀X₁⟩ = +1.0, achieving the minimum eigenvalue of H = Z₀Z₁ − X₀X₁ (E_min = −2.0)."
        ),
        "oracle_type": "2-qubit VQE correlated ansatz at optimal angle θ = π/2",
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
            "interpretation": "Prepares the entangled variational ground state (|01⟩ + |10⟩)/√2 (50% |01⟩, 50% |10⟩, Bloch radius = 0.0) minimizing H = Z₀Z₁ − X₀X₁.",
        },
        "code_snippet": (
            "from qiskit import QuantumCircuit\n"
            "from math import pi\n"
            "qc = QuantumCircuit(2, 2)\n"
            "# 1. Prepare reference state |01>\n"
            "qc.x(1)\n"
            "# 2. Variational rotation RY(theta = pi/2) + entangler\n"
            "qc.ry(pi / 2, 0)\n"
            "qc.cx(0, 1)\n"
            "qc.measure_all()\n"
        ),
        "quiz_slug": "algorithms-mastery",
    },
]


def get_algorithm_by_slug(slug: str) -> Dict[str, Any] | None:
    for alg in ALGORITHMS_CATALOG:
        if alg["slug"] == slug:
            return alg
    return None
