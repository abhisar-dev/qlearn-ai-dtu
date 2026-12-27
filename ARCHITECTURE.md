# QLearn AI — System Architecture & Decisions

**Owner:** Agent 02 — Principal Software Architect  
**Reviewed By:** Agent 04 — Quantum Science & Mathematics  

## 1. High-Level System Architecture

```text
[Next.js 14 Frontend (React + TypeScript + Tailwind + Recharts)]
   │  REST JSON (JWT Bearer Auth, Canonical Circuit IR v1)
   ▼
[FastAPI Backend (/api/v1/*)]
   ├── Auth & Security Middleware (bcrypt, JWT HS256, Rate Limiter, Request-ID)
   ├── Quantum Service
   │     ├── Canonical Circuit IR Validator (schema_version=1)
   │     ├── Safe AST Code Parser (Qiskit-like DSL -> Circuit IR)
   │     ├── Qiskit 2.6.3 Converter & Qiskit Aer 0.18.4 Simulator
   │     └── Result Processor (Statevector, Probabilities, Counts, Partial-Trace Bloch)
   ├── AI Mentor Service (QT)
   │     ├── Backend Context Builder (validated IR + real sim results + lesson)
   │     ├── Prompt-Injection Sanitizer
   │     └── LLM Provider Adapter (Gemini/OpenAI-compatible) + Explicit Offline Grounded Mode
   └── Persistence Layer (SQLAlchemy 2.0 + Alembic)
         └── PostgreSQL (Supabase / Docker postgres:16-alpine; SQLite dev fallback)
```

## 2. Canonical Circuit Intermediate Representation (Circuit IR v1)

All modules (Circuit Builder, Code Lab Parser, Qiskit Simulator, Saved Circuits, Algorithm Explorer, and QT Mentor) share a single versioned schema:

```json
{
  "schema_version": 1,
  "qubits": 2,
  "classical_bits": 2,
  "operations": [
    {"gate": "h", "controls": [], "targets": [0], "parameters": []},
    {"gate": "cx", "controls": [0], "targets": [1], "parameters": []}
  ],
  "measurements": [
    {"qubit": 0, "classical_bit": 0},
    {"qubit": 1, "classical_bit": 1}
  ]
}
```

### Supported Gate Set (12 Verified Gates)
- Single-qubit non-parameterized: `h`, `x`, `y`, `z`, `s`, `t` (`targets` length 1, `controls` empty, `parameters` empty)
- Single-qubit parameterized rotations: `rx`, `ry`, `rz` (`targets` length 1, `parameters` length 1 finite float in radians)
- Two-qubit controlled: `cx`, `cz` (`controls` length 1, `targets` length 1, `control != target`)
- Two-qubit exchange: `swap` (`targets` length 2, distinct indices, `controls` empty)

### Measurement & Bit-Ordering Convention (Scientifically Audited)
1. **Measurement Model (v1):** Terminal measurements only (applied after all unitary operations). Mid-circuit measurements and dynamic classical feed-forward are explicitly rejected in v1 (Quantum Teleportation uses the mathematically equivalent deferred-measurement principle with controlled-Z and controlled-X gates, clearly explained in the UI).
2. **Pre-Measurement Statevector:** Computed on the unitary sub-circuit before terminal measurements so learners inspect the exact pure state amplitudes $|\psi\rangle$.
3. **Bit-Order Convention:** Qiskit uses little-endian bitstrings (`q_{n-1}...q_1 q_0`, where `q_0` is the rightmost bit). The API returns **both**:
   - `bit_order`: `"q0_left"` (display convention `|q0 q1 ... q_{n-1}⟩` matching top-to-bottom circuit wires, intuitive for beginners)
   - `qiskit_bit_order`: `"little_endian_q0_right"`
   - All `statevector`, `probabilities`, and `counts` keys in the primary fields use `q0_left` (`|q0 q1 ...⟩`), while `qiskit_raw_counts` preserves verbatim Qiskit Aer output for full transparency.

## 3. Architecture Decision Records (ADRs)

- **ADR-001 (Single Database):** Resolved PDF conflict (PostgreSQL/Supabase vs. MongoDB) by standardizing on PostgreSQL via SQLAlchemy 2.0 + Alembic migrations. Supabase `DATABASE_URL` works out of the box; local Docker uses `postgres:16-alpine`; sandbox automated tests support SQLite seamlessly via SQLAlchemy dialect abstraction.
- **ADR-002 (Safe Code Lab):** Strictly AST-parsed Qiskit-like DSL (`ast.parse` with explicit node/call allowlist). Arbitrary Python `eval`/`exec` is banned.
- **ADR-003 (QT Grounding & Offline Transparency):** QT always receives backend-verified Circuit IR and simulation output. When `LLM_API_KEY` is absent, QT responds in `mode: "offline_grounded"` with an explicit UI badge so deterministic explanations are never disguised as live LLM responses.
- **ADR-004 (Backend-Only Quiz Grading):** Correct answers are never sent to the client before submission; quiz attempts are graded exclusively on the backend to prevent score tampering.
