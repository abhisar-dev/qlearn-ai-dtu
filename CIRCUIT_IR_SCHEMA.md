# QLearn AI — Canonical Circuit IR Schema (v1)

**Source of Truth:** `backend/app/quantum/circuit_ir.py` & `frontend/src/lib/types.ts`

```json
{
  "schema_version": 1,
  "qubits": 2,
  "classical_bits": 2,
  "operations": [
    { "gate": "h", "controls": [], "targets": [0], "parameters": [] },
    { "gate": "cx", "controls": [0], "targets": [1], "parameters": [] }
  ],
  "measurements": [
    { "qubit": 0, "classical_bit": 0 },
    { "qubit": 1, "classical_bit": 1 }
  ]
}
```

## Constraints & Validation Rules
- `schema_version`: literal `1`.
- `qubits`: `StrictInt`, `1 <= qubits <= MAX_QUBITS` (default `8`).
- `classical_bits`: `StrictInt`, `0 <= classical_bits <= MAX_QUBITS`.
- `operations`: max `MAX_OPERATIONS` (`128`; Pydantic pre-parse cap `256`).
- `measurements`: max `16` pre-parse; each `qubit` and `classical_bit` must be in range, with **no duplicate qubit** and **no duplicate classical bit** measurements (terminal-only v1 model).
- `SimulationRequest.seed`: optional `StrictInt` in `[0, 2147483647]`.
- `SimulationRequest.shots`: `StrictInt` in `[1, MAX_SHOTS]` (default `8192`).

## Supported Gates (12)
| Category | Gates | Controls | Targets | Parameters |
|---|---|---|---|---|
| Single-qubit fixed | `h`, `x`, `y`, `z`, `s`, `t` | 0 | 1 | 0 |
| Single-qubit rotation | `rx`, `ry`, `rz` | 0 | 1 | 1 finite float in `[-1e6, 1e6]` (rad) |
| Two-qubit controlled | `cx`, `cz` | 1 | 1 (`ctrl != tgt`) | 0 |
| Two-qubit exchange | `swap` | 0 | 2 distinct | 0 |

## Bit-Order Semantics
- **Statevector & Ideal Probabilities (`bit_order: "q0_left"`):** Top-to-bottom circuit wire order `|q0 q1 ... q_{n-1}⟩`.
- **Finite-Shot Counts (`counts_bit_order`):** `c0_left` mapped explicitly (e.g. `c0_left (c0=q2)` for Teleportation; notes zero-padded unmeasured classical bits when sparse).
- **Qiskit Raw Output (`qiskit_raw_counts`):** Preserved verbatim in Qiskit little-endian `q_{n-1}...q_0` order for full scientific transparency.
- **Dynamic Mid-Circuit Feed-Forward:** Not part of Circuit IR v1; demonstrated separately via `verify_teleportation_mid_circuit_aer()` using Qiskit `if_test`.
