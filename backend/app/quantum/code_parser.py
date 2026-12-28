"""Safe AST-based Qiskit-like DSL parser (ZERO eval/exec).

Translates an allowlisted subset of Qiskit Python syntax into Canonical Circuit IR v1.
Rejects arbitrary imports, dynamic execution, attribute traversal, file/network/shell ops,
loops/functions, null bytes, integer overflows, and deeply nested syntax trees with line-specific errors.
"""

import ast
import math
from typing import List, Optional, Tuple

from app.core.config import get_settings
from app.quantum.circuit_ir import (
    CircuitIR,
    GateOperation,
    MeasurementOperation,
    SINGLE_QUBIT_GATES,
    ROTATION_GATES,
    CONTROLLED_GATES,
    SWAP_GATES,
)


class CodeParseError(Exception):
    def __init__(self, message: str, line: Optional[int] = None, col: Optional[int] = None):
        super().__init__(message)
        self.message = message
        self.line = line
        self.col = col


_SAFE_CONSTANTS = {
    "pi": math.pi,
    "tau": math.tau,
}

_MAX_AST_DEPTH = 25


def _check_ast_depth(node: ast.AST, depth: int = 0) -> None:
    if depth > _MAX_AST_DEPTH:
        raise CodeParseError(
            "Expression nesting depth exceeds safety limit.",
            line=getattr(node, "lineno", None),
        )
    for child in ast.iter_child_nodes(node):
        _check_ast_depth(child, depth + 1)


def _eval_safe_number(node: ast.AST) -> float:
    """Safely evaluate numeric literals and simple arithmetic with pi/tau (no eval)."""
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)) and not isinstance(node.value, bool):
        try:
            val = float(node.value)
        except OverflowError:
            raise CodeParseError(
                "Numeric literal is too large to convert to a finite angle.",
                line=getattr(node, "lineno", None),
            )
        if not math.isfinite(val):
            raise CodeParseError(
                "Rotation parameter must be a finite number.",
                line=getattr(node, "lineno", None),
            )
        return val
    if isinstance(node, ast.Name) and node.id in _SAFE_CONSTANTS:
        return _SAFE_CONSTANTS[node.id]
    if (
        isinstance(node, ast.Attribute)
        and isinstance(node.value, ast.Name)
        and node.value.id in {"math", "np"}
        and node.attr in _SAFE_CONSTANTS
    ):
        return _SAFE_CONSTANTS[node.attr]
    if isinstance(node, ast.UnaryOp):
        val = _eval_safe_number(node.operand)
        if isinstance(node.op, ast.UAdd):
            return +val
        if isinstance(node.op, ast.USub):
            return -val
    if isinstance(node, ast.BinOp):
        left = _eval_safe_number(node.left)
        right = _eval_safe_number(node.right)
        try:
            if isinstance(node.op, ast.Add):
                result = left + right
            elif isinstance(node.op, ast.Sub):
                result = left - right
            elif isinstance(node.op, ast.Mult):
                result = left * right
            elif isinstance(node.op, ast.Div):
                if right == 0:
                    raise CodeParseError("Division by zero in gate parameter.", line=node.lineno)
                result = left / right
            else:
                raise CodeParseError(
                    "Only +, -, *, and / arithmetic is allowed in gate parameters.",
                    line=getattr(node, "lineno", None),
                )
        except OverflowError:
            raise CodeParseError("Arithmetic overflow in gate parameter.", line=node.lineno)
        if not math.isfinite(result):
            raise CodeParseError("Gate parameter expression evaluated to a non-finite value.", line=node.lineno)
        return result
    raise CodeParseError(
        "Only numeric literals and basic arithmetic with pi/tau (e.g., pi/2, math.pi/4) are allowed as parameters.",
        line=getattr(node, "lineno", None),
    )


def _eval_safe_int(node: ast.AST) -> int:
    if isinstance(node, ast.Constant) and isinstance(node.value, int) and not isinstance(node.value, bool):
        return int(node.value)
    raise CodeParseError(
        "Qubit and classical bit indices must be integer literals.",
        line=getattr(node, "lineno", None),
    )


def _eval_int_or_list(node: ast.AST) -> List[int]:
    if isinstance(node, ast.List):
        return [_eval_safe_int(elt) for elt in node.elts]
    return [_eval_safe_int(node)]


def parse_qiskit_dsl(source_code: str) -> Tuple[CircuitIR, List[str]]:
    """Parse allowlisted Qiskit-like code into a validated CircuitIR v1 and warnings list."""
    settings = get_settings()
    if not source_code or not source_code.strip():
        raise CodeParseError("Source code is empty.", line=1)
    if "\x00" in source_code:
        raise CodeParseError("Source code contains disallowed null bytes.", line=1)
    if len(source_code) > settings.max_code_length:
        raise CodeParseError(
            f"Source code exceeds maximum length ({settings.max_code_length} characters).",
            line=1,
        )

    try:
        tree = ast.parse(source_code, mode="exec")
    except SyntaxError as exc:
        raise CodeParseError(
            f"Python syntax error: {exc.msg}", line=exc.lineno, col=exc.offset
        )
    except (ValueError, RecursionError, MemoryError):
        raise CodeParseError(
            "Source code could not be safely parsed (invalid characters or excessive nesting).",
            line=1,
        )

    _check_ast_depth(tree)

    circuit_var: Optional[str] = None
    num_qubits: Optional[int] = None
    num_cbits: int = 0
    declared_cbits = False
    operations: List[GateOperation] = []
    measurements: List[MeasurementOperation] = []
    warnings: List[str] = []
    measurement_seen = False

    for stmt in tree.body:
        # 1. Allow exact safe top-level imports only (reject relative imports)
        if isinstance(stmt, ast.ImportFrom):
            if stmt.level != 0:
                raise CodeParseError(
                    "Relative imports are disallowed in QLearn Code Lab.",
                    line=stmt.lineno,
                )
            if stmt.module == "qiskit" and all(a.name == "QuantumCircuit" and a.asname is None for a in stmt.names):
                continue
            if stmt.module == "math" and all(a.name in {"pi", "tau"} and a.asname is None for a in stmt.names):
                continue
            if stmt.module == "numpy" and all(a.name in {"pi", "tau"} and a.asname is None for a in stmt.names):
                continue
            raise CodeParseError(
                f"Disallowed import from '{stmt.module}'. Only 'from qiskit import QuantumCircuit', 'from math import pi, tau', and 'from numpy import pi, tau' are permitted.",
                line=stmt.lineno,
            )

        if isinstance(stmt, ast.Import):
            if all(a.name == "math" and a.asname in (None, "math") for a in stmt.names):
                continue
            if all(a.name == "numpy" and a.asname in (None, "np") for a in stmt.names):
                continue
            raise CodeParseError(
                "Disallowed import statement. Only 'from qiskit import QuantumCircuit', 'import math', or 'import numpy as np' are permitted.",
                line=stmt.lineno,
            )

        # 2. Allow circuit instantiation: qc = QuantumCircuit(n) or QuantumCircuit(n, m)
        if isinstance(stmt, ast.Assign):
            if len(stmt.targets) != 1 or not isinstance(stmt.targets[0], ast.Name):
                raise CodeParseError(
                    "Only simple single-variable assignment (e.g., qc = QuantumCircuit(2)) is supported.",
                    line=stmt.lineno,
                )
            target_name = stmt.targets[0].id
            if target_name.startswith("_"):
                raise CodeParseError("Variable names starting with '_' are not allowed.", line=stmt.lineno)
            call = stmt.value
            if not (
                isinstance(call, ast.Call)
                and isinstance(call.func, ast.Name)
                and call.func.id == "QuantumCircuit"
            ):
                raise CodeParseError(
                    "Only QuantumCircuit(qubits[, classical_bits]) assignment is permitted in this safe DSL.",
                    line=stmt.lineno,
                )
            if circuit_var is not None:
                raise CodeParseError(
                    "Only one QuantumCircuit instance per program is supported.",
                    line=stmt.lineno,
                )
            if call.keywords:
                raise CodeParseError(
                    "Keyword arguments to QuantumCircuit() are not supported; use positional arguments like QuantumCircuit(2, 2).",
                    line=stmt.lineno,
                )
            if len(call.args) not in (1, 2):
                raise CodeParseError(
                    "QuantumCircuit requires 1 or 2 integer arguments: QuantumCircuit(qubits) or QuantumCircuit(qubits, classical_bits).",
                    line=stmt.lineno,
                )
            num_qubits = _eval_safe_int(call.args[0])
            if num_qubits < 1 or num_qubits > settings.max_qubits:
                raise CodeParseError(
                    f"QuantumCircuit qubit count must be between 1 and {settings.max_qubits}.",
                    line=stmt.lineno,
                )
            if len(call.args) == 2:
                num_cbits = _eval_safe_int(call.args[1])
                if num_cbits < 0 or num_cbits > settings.max_qubits:
                    raise CodeParseError(
                        f"Classical bit count must be between 0 and {settings.max_qubits}.",
                        line=stmt.lineno,
                    )
                declared_cbits = True
            else:
                num_cbits = 0
                declared_cbits = False
            circuit_var = target_name
            continue

        # 3. Allow method calls on the circuit variable
        if isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Call):
            call = stmt.value
            if not (
                isinstance(call.func, ast.Attribute)
                and isinstance(call.func.value, ast.Name)
            ):
                raise CodeParseError(
                    "Only method calls on your QuantumCircuit variable are permitted.",
                    line=stmt.lineno,
                )
            if circuit_var is None or num_qubits is None or call.func.value.id != circuit_var:
                raise CodeParseError(
                    f"Unknown object '{call.func.value.id}'. Define your circuit first (e.g., qc = QuantumCircuit(2)).",
                    line=stmt.lineno,
                )
            method = call.func.attr
            if method.startswith("_"):
                raise CodeParseError("Dunder/private attribute access is forbidden.", line=stmt.lineno)
            if call.keywords:
                raise CodeParseError(
                    f"Keyword arguments to '{method}()' are not supported in the safe DSL.",
                    line=stmt.lineno,
                )

            if method == "measure_all":
                if len(call.args) != 0:
                    raise CodeParseError("measure_all() takes no arguments.", line=stmt.lineno)
                if declared_cbits and num_cbits > 0:
                    raise CodeParseError(
                        "Cannot call measure_all() after declaring classical bits in QuantumCircuit(n, m), because real Qiskit appends a second classical register. "
                        "Use QuantumCircuit(n) with measure_all(), or explicit measure([0, ...], [0, ...]).",
                        line=stmt.lineno,
                    )
                if measurement_seen:
                    raise CodeParseError(
                        "measure_all() cannot be called after an existing measurement.",
                        line=stmt.lineno,
                    )
                num_cbits = num_qubits
                measurements = [
                    MeasurementOperation(qubit=q, classical_bit=q) for q in range(num_qubits)
                ]
                measurement_seen = True
                continue

            if method == "measure":
                if len(call.args) != 2:
                    raise CodeParseError(
                        "measure(qubit, classical_bit) requires exactly 2 arguments.",
                        line=stmt.lineno,
                    )
                qs = _eval_int_or_list(call.args[0])
                cs = _eval_int_or_list(call.args[1])
                if len(qs) != len(cs):
                    raise CodeParseError(
                        "measure() qubit list and classical bit list must have the same length.",
                        line=stmt.lineno,
                    )
                for q, c in zip(qs, cs):
                    if q < 0 or q >= num_qubits:
                        raise CodeParseError(
                            f"Qubit index {q} is out of range for a {num_qubits}-qubit circuit.",
                            line=stmt.lineno,
                        )
                    if c < 0 or c >= num_cbits:
                        raise CodeParseError(
                            f"Classical bit index {c} is out of range for {num_cbits} declared classical bit(s). "
                            "Declare classical bits explicitly, e.g. qc = QuantumCircuit(2, 2).",
                            line=stmt.lineno,
                        )
                    if len(measurements) >= settings.max_qubits:
                        raise CodeParseError(
                            f"Circuit exceeds maximum allowed measurements ({settings.max_qubits}).",
                            line=stmt.lineno,
                        )
                    try:
                        measurements.append(MeasurementOperation(qubit=q, classical_bit=c))
                    except Exception:
                        raise CodeParseError(
                            f"Invalid measurement mapping measure({q}, {c}).",
                            line=stmt.lineno,
                        )
                measurement_seen = True
                continue

            if measurement_seen:
                raise CodeParseError(
                    f"Operation '{method}' placed after measurement. Circuit IR v1 supports terminal measurements only.",
                    line=stmt.lineno,
                )

            if method == "barrier":
                for arg in call.args:
                    q_idx = _eval_safe_int(arg)
                    if q_idx < 0 or q_idx >= num_qubits:
                        raise CodeParseError(
                            f"barrier() qubit index {q_idx} is out of range for a {num_qubits}-qubit circuit.",
                            line=stmt.lineno,
                        )
                warnings.append(f"Line {stmt.lineno}: barrier() is visual-only and omitted from Circuit IR.")
                continue

            if len(operations) >= settings.max_operations and method not in {"measure", "measure_all", "barrier"}:
                raise CodeParseError(
                    f"Circuit exceeds maximum allowed operations ({settings.max_operations}).",
                    line=stmt.lineno,
                )
            if method in SINGLE_QUBIT_GATES:
                if len(call.args) != 1:
                    raise CodeParseError(f"Gate '{method}' takes 1 qubit index.", line=stmt.lineno)
                q = _eval_safe_int(call.args[0])
                try:
                    operations.append(GateOperation(gate=method, targets=[q]))  # type: ignore[arg-type]
                except Exception:
                    raise CodeParseError(
                        f"Invalid qubit argument ({q}) for gate '{method}'.",
                        line=stmt.lineno,
                    )
            elif method in ROTATION_GATES:
                if len(call.args) != 2:
                    raise CodeParseError(
                        f"Rotation gate '{method}(theta, qubit)' takes 2 arguments: angle in radians and qubit index.",
                        line=stmt.lineno,
                    )
                theta = _eval_safe_number(call.args[0])
                q = _eval_safe_int(call.args[1])
                try:
                    operations.append(GateOperation(gate=method, targets=[q], parameters=[theta]))  # type: ignore[arg-type]
                except Exception:
                    raise CodeParseError(
                        f"Invalid arguments for '{method}(theta, qubit)': angle must be finite within [-1e6, 1e6] and qubit index must be valid.",
                        line=stmt.lineno,
                    )
            elif method in CONTROLLED_GATES:
                if len(call.args) != 2:
                    raise CodeParseError(
                        f"Controlled gate '{method}(control, target)' takes 2 qubit indices.",
                        line=stmt.lineno,
                    )
                ctrl = _eval_safe_int(call.args[0])
                tgt = _eval_safe_int(call.args[1])
                try:
                    operations.append(GateOperation(gate=method, controls=[ctrl], targets=[tgt]))  # type: ignore[arg-type]
                except Exception:
                    raise CodeParseError(
                        f"Invalid arguments for '{method}({ctrl}, {tgt})': control and target must be valid distinct qubits.",
                        line=stmt.lineno,
                    )
            elif method in SWAP_GATES:
                if len(call.args) != 2:
                    raise CodeParseError("swap(q1, q2) takes 2 qubit indices.", line=stmt.lineno)
                q1 = _eval_safe_int(call.args[0])
                q2 = _eval_safe_int(call.args[1])
                try:
                    operations.append(GateOperation(gate="swap", targets=[q1, q2]))
                except Exception:
                    raise CodeParseError(
                        f"Invalid arguments for 'swap({q1}, {q2})': qubits must be valid and distinct.",
                        line=stmt.lineno,
                    )
            else:
                raise CodeParseError(
                    f"Unsupported or disallowed method '{method}()'. Supported gates: h, x, y, z, s, t, rx, ry, rz, cx, cz, swap, measure, measure_all.",
                    line=stmt.lineno,
                )
            continue

        # Reject all other Python constructs
        raise CodeParseError(
            f"Unsupported Python construct '{type(stmt).__name__}'. QLearn Code Lab is a safe Qiskit-like DSL, not an unrestricted Python interpreter.",
            line=getattr(stmt, "lineno", None),
        )

    if circuit_var is None or num_qubits is None:
        raise CodeParseError(
            "No QuantumCircuit defined. Start with e.g. 'qc = QuantumCircuit(2)'.",
            line=1,
        )

    try:
        ir = CircuitIR(
            schema_version=1,
            qubits=num_qubits,
            classical_bits=num_cbits,
            operations=operations,
            measurements=measurements,
        )
    except Exception:
        raise CodeParseError(
            "Circuit validation failed (check qubit indices, gate arguments, and measurement mappings).",
            line=1,
        )

    return ir, warnings
