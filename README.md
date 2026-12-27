# QLearn AI — AI-Based Interactive Quantum Algorithm Learning Platform

**SIH Problem Statement ID:** SIH26140  
**Theme:** Smart Education  
**Team:** The Backpropagators (Team ID: 154581)  

QLearn AI turns abstract quantum computing into a visual, hands-on, scientifically verified learning experience:
**Learn → Build → Simulate → Visualize → Ask QT → Improve**.

## Features Implemented & Verified
- **11 Progressive Learning Modules:** From classical bits vs. qubits through Dirac notation, superposition, measurement, probability amplitudes, gates, circuits, entanglement, interference, multi-qubit systems, and quantum algorithms — each with intuition vs. exact math, misconceptions, knowledge checks, and starter circuits.
- **Interactive Quantum Circuit Lab (1–8 Qubits, 12 Gates):** Visual circuit editor supporting `H, X, Y, Z, S, T, RX, RY, RZ, CNOT, CZ, SWAP` serialized into **Canonical Circuit IR v1** and executed on **Qiskit 2.6.3 + Qiskit Aer 0.18.4**.
- **Scientifically Grounded Visualizations:** Finite-shot measurement count histograms (Recharts), exact pre-measurement Born-rule probability charts, statevector amplitude tables, and per-qubit reduced Bloch sphere SVGs via partial trace (`qiskit.quantum_info.partial_trace`).
- **6 Verified Algorithms in Algorithm Explorer:** Deutsch-Jozsa, Bernstein-Vazirani, Grover's Search, Quantum Teleportation, QAOA (2-node MaxCut), and VQE (2-qubit correlated ground state) — all executable live on Qiskit Aer.
- **Safe Qiskit Code Lab:** Strict AST-based Qiskit-like DSL parser (zero `eval`/`exec`) rejecting arbitrary imports, file/network/shell access, and unsupported Python constructs with line-specific diagnostics.
- **QT — Context-Grounded AI Quantum Mentor:** Connects directly to validated Circuit IR, actual Qiskit Aer outputs, and learner level; enforces prompt-injection guardrails and cross-user isolation; supports live LLM providers (`gemini` / `openai`) via server-side env vars plus an explicitly labelled `offline_grounded` scientific mode.
- **Interactive Concept Animations:** Play/Pause/Step Bloch-sphere and amplitude demonstrations for Superposition, Interference, Phase Flip, and Entanglement.
- **Backend-Graded Quizzes & Live-Simulated Circuit Challenges:** Answer keys never leave the backend; challenges simulate the learner's submitted circuit on Qiskit Aer.
- **Auth, Persistence & PWA:** bcrypt + JWT authentication with server-side token revocation, single PostgreSQL/Supabase SQLAlchemy + Alembic schema (with SQLite dev fallback), rule-based personalized recommendations, and PWA web manifest.

## Quick Start (Local Development)

### 1. Backend (FastAPI + Qiskit Aer)
```bash
cd backend
pip install -r requirements.txt
alembic upgrade head
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend (Next.js 14)
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) (API docs at [http://localhost:8000/docs](http://localhost:8000/docs)).

### 3. Docker Compose (PostgreSQL 16 + Backend + Frontend)
```bash
cp .env.example .env
docker compose up --build
```

### 4. Run Automated Tests
```bash
cd backend
PYTHONPATH=. pytest -v
```
