# QLearn AI — AI-Based Interactive Quantum Algorithm Learning Platform

**SIH Problem Statement ID:** SIH26140  
**Theme:** Smart Education · **Category:** Software  
**Team:** The Backpropagators (Team ID: 154581)  
Members: Harshit Agarwal (Team Lead), Om Bhattarai, Soumyadeep De, Veeraj Agarwal, Nitin Layek, Hrittika Shit · Mentor: Rupam Sadhukhan  

QLearn AI simplifies quantum computing into a scientifically verified, hands-on loop:  
**Learn → Build → Simulate → Visualize → Ask QT → Improve**.

## Highlights
- **11 Progressive Learning Modules** with Dirac math, misconceptions, starter circuits, and **backend-graded** knowledge checks.
- **9 Interactive Concept Animations** (Qubit, Superposition, Entanglement, Interference, Relative Phase, Measurement Statistics, Decoherence `T₂`, Phase-Marking Oracles, Teleportation & No-Cloning).
- **Drag-and-Drop Quantum Circuit Lab (1–8 Qubits, 12 Gates):** Supports `H, X, Y, Z, S, T, RX, RY, RZ, CNOT, CZ, SWAP`, vertical multi-qubit connectors, rotation angles `θ`, Canonical Circuit IR v1 import/export, optional auto-simulate, and **step-by-step state snapshots** executed on **Qiskit 2.6.3 + Qiskit Aer 0.18.4**.
- **Scientifically Grounded Visualizations:** Finite-shot Aer histograms, exact Born-rule probabilities, statevector table, and reduced Bloch spheres via `partial_trace` with purity indicators.
- **6 Verified Algorithms:** **Deutsch-Jozsa, Bernstein-Vazirani (`s='110'`), Grover's Search, Quantum Teleportation (deferred + dynamic `if_test` uncompute verification), QAOA (live SciPy COBYLA MaxCut optimizer), and VQE (live SciPy COBYLA optimizer on didactic `H = Z₀Z₁ − X₀X₁`)** — each with automated checkpoints.
- **Safe Qiskit Code Lab:** Strict AST-based DSL parser (zero `eval`/`exec`, early qubit bounds, relative-import rejection) returning line-numbered errors **and QT explanations**.
- **QT — Context-Grounded AI Quantum Mentor:** Understands active Circuit IR, compact Aer summaries, Bloch purity, and learner level; suggests inline runnable circuits; protects against prompt injection; supports `gemini` (`x-goog-api-key`) / `openai` plus an explicitly labelled `Offline Grounded Mode`.
- **Auth, Persistence & Low-Bandwidth PWA:** `bcrypt` (≤72 UTF-8 bytes) + HS256 JWT (`iss`/`aud`/`typ`, `HttpOnly; SameSite=Lax` cookie, `Origin` CSRF check, server revocation with `expires_at` pruning), PostgreSQL/Supabase SQLAlchemy + Alembic (`0001`, `0002`), PNG icons (`192`/`512`), `manifest.json`, safe Service Worker (`sw.js`), and `/offline` fallback.

## Quick Start

### Windows (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd ..\frontend
npm ci
cd ..
.\scripts\dev.ps1
```

### Linux / macOS
```bash
bash scripts/dev.sh
```

### Docker Compose (PostgreSQL 16 + Backend + Frontend)
```bash
cp .env.example .env
# Edit .env with a real POSTGRES_PASSWORD and random 32+ char JWT_SECRET_KEY
docker compose up --build
```
*(For Supabase Alembic migrations, use the direct port `5432` connection URL, not transaction pooler `6543`.)*

### Run Automated Tests
```bash
cd backend
PYTHONPATH=. pytest -v
```
Latest verified run: **71 passed, 0 failed, 0 skipped** (`9.48s`). See [FINAL_TEST_REPORT.md](FINAL_TEST_REPORT.md) and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md).

## 5–10 Minute Demo Walkthrough
1. **Home (`/`):** Highlight SIH26140, Core Learning Loop, Sycamore/NQM context, 5 research papers, and 7 team members.
2. **Auth & Dashboard (`/auth` → `/dashboard`):** Register a student account; show initial recommendations (`0/11`, `0/4`).
3. **Lesson & Animations (`/learn` → `/animations`):** Pass Lesson 1's backend-graded knowledge check; step through **7. Decoherence (`t = T₂ ln 2`)**.
4. **Circuit Lab (`/circuit-lab`):** Drag a gate or run the Bell preset; step backward with the **Step-by-Step Scrubber** to contrast separable `H(0)` vs entangled `CNOT(0,1)` (`|r|=0.00`); ask **QT**; save circuit.
5. **Code Lab (`/code-lab`):** Run Bell snippet, then try `import os` to showcase safe AST refusal + **QT Explanation**.
6. **Algorithms (`/algorithms`):** Run **QAOA Live Optimization** (watch COBYLA converge to `1.0000`), then **Teleportation Graded Checkpoint** (`uncompute_p0 = 1.0`).
7. **Quizzes & Persistence (`/quizzes` → `/dashboard`):** Complete a quiz & Bell `|Φ+⟩` challenge; log out and log back in to prove persistence.

## Documentation Index
`PROJECT_STATUS.md` · `PLATFORM_CAPABILITY_REPORT.md` · `PROJECT_REQUIREMENTS.md` · `REQUIREMENTS_TRACEABILITY.md` · `ARCHITECTURE.md` · `ARCHITECTURE_DECISIONS.md` · `API_CONTRACTS.md` · `CIRCUIT_IR_SCHEMA.md` · `AGENT_EXECUTION_REPORT.md` · `AGENT_BOARD.md` · `TASK_TRACKER.md` · `BUG_TRACKER.md` · `AUDIT_FINDINGS.md` · `AUDIT_FIXES.md` · `QUANTUM_TEST_REPORT.md` · `SECURITY_REPORT.md` · `INTEGRATION_REPORT.md` · `FINAL_TEST_REPORT.md` · `KNOWN_LIMITATIONS.md` · `RELEASE_CHECKLIST.md`
