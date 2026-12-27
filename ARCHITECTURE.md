# QLearn AI — System Architecture

```text
[Next.js 14.2.35 Frontend (React 18 + TypeScript + Tailwind + Recharts + PWA Service Worker)]
   │  REST JSON (HttpOnly SameSite=Lax cookie OR Bearer JWT, Canonical Circuit IR v1)
   ▼
[FastAPI Backend (/api/v1/*) — Authoritative Service Layer]
   ├── Security & Middleware (bcrypt ≤72B, JWT HS256 iss/aud/typ, Origin CSRF, LRU Rate Limiter, CSP/HSTS, X-Request-ID)
   ├── Quantum Service (Bounded Slot Semaphore: acquire_simulation_slot)
   │     ├── Canonical Circuit IR v1 Validator (StrictInt, terminal-only, 12 gates)
   │     ├── Multi-SDK Registry (qiskit: implemented | cirq, pennylane: planned_p2)
   │     ├── Safe AST Code Parser (zero eval/exec, early bounds, QT error explanations)
   │     ├── Qiskit 2.6.3 + Qiskit Aer 0.18.4 Simulator (statevector, shots, partial-trace Bloch, step snapshots)
   │     └── Algorithms Engine (DJ, BV '110', Grover, Teleportation + dynamic if_test uncompute, QAOA/VQE COBYLA)
   ├── AI Quantum Mentor QT
   │     ├── Context Builder (validated IR + compact Aer summary + Bloch purity + lesson)
   │     ├── Prompt-Injection Sanitizer & Angle-Bracket Delimiter Isolation
   │     └── LLM Provider Adapter (Gemini x-goog-api-key / OpenAI Bearer) + Explicit Offline Grounded Mode
   └── Persistence Layer (SQLAlchemy 2.0 + Alembic 0001 + 0002)
         └── PostgreSQL 16 / Supabase (SQLite dev/test fallback with PRAGMA foreign_keys=ON)
```

See [ARCHITECTURE_DECISIONS.md](ARCHITECTURE_DECISIONS.md), [API_CONTRACTS.md](API_CONTRACTS.md), and [CIRCUIT_IR_SCHEMA.md](CIRCUIT_IR_SCHEMA.md) for detailed contracts and ADRs.
