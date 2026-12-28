"""Agent 09 & Agent 11 — Safe Code Lab Parser & Security Attack Test Suite."""

import math
import pytest
from app.quantum.code_parser import CodeParseError, parse_qiskit_dsl
from app.quantum.simulator import run_simulation


def test_valid_bell_state_code():
    code = """
from qiskit import QuantumCircuit
qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
"""
    ir, warnings = parse_qiskit_dsl(code)
    assert ir.qubits == 2
    assert len(ir.operations) == 2
    assert len(ir.measurements) == 2
    res = run_simulation(ir, shots=512, seed=42)
    assert res["probabilities"]["00"] == pytest.approx(0.5, abs=1e-6)
    assert res["probabilities"]["11"] == pytest.approx(0.5, abs=1e-6)


def test_valid_rotation_with_pi():
    code = """
from qiskit import QuantumCircuit
from math import pi
qc = QuantumCircuit(1, 1)
qc.ry(pi / 2, 0)
qc.measure(0, 0)
"""
    ir, _ = parse_qiskit_dsl(code)
    assert ir.operations[0].gate == "ry"
    assert ir.operations[0].parameters[0] == pytest.approx(math.pi / 2, abs=1e-6)


@pytest.mark.parametrize(
    "malicious_code",
    [
        "import os\nos.system('id')",
        "import subprocess\nsubprocess.Popen(['ls'])",
        "from os import environ\nqc = QuantumCircuit(1)",
        "__import__('os').system('whoami')",
        "eval('1+1')",
        "exec('import os')",
        "open('/etc/passwd').read()",
        "from qiskit import QuantumCircuit\nqc = QuantumCircuit(1)\nqc.__class__.__mro__",
        "from qiskit import QuantumCircuit\nqc = QuantumCircuit(1)\nfor i in range(10): qc.h(0)",
        "def hack(): return 1\n",
        "from qiskit import QuantumCircuit\nqc = QuantumCircuit(1)\nqc.measure_all()\nqc.h(0)",
    ],
)
def test_malicious_and_unsupported_payloads_rejected(malicious_code):
    with pytest.raises(CodeParseError):
        parse_qiskit_dsl(malicious_code)


def test_oversized_code_rejected():
    code = "from qiskit import QuantumCircuit\nqc = QuantumCircuit(1)\n" + ("qc.h(0)\n" * 2000)
    with pytest.raises(CodeParseError):
        parse_qiskit_dsl(code)


@pytest.mark.parametrize(
    "bad_code",
    [
        "qc = QuantumCircuit(2, 2)\nqc.measure(-1, 0)",
        "qc = QuantumCircuit(1)\nqc.rx(1e7, 0)",
        "qc = QuantumCircuit(2)\nqc.cx(0, 0)",
        "qc = QuantumCircuit(2)\nqc.swap(0, 0)",
        "qc = QuantumCircuit(2)\nqc.h(5)",
    ],
)
def test_inline_invalid_gate_and_measure_raise_code_parse_error(bad_code):
    """Ensure invalid arguments raise CodeParseError (HTTP 422), never raw Pydantic ValidationError (HTTP 500)."""
    with pytest.raises(CodeParseError):
        parse_qiskit_dsl(bad_code)
