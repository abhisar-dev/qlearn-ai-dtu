# QLearn AI — Master Product Requirements & Traceability

**Project:** QLearn AI — AI-Based Interactive Quantum Algorithm Learning Platform  
**Problem Statement:** SIH26140 (Smart Education)  
**Team:** The Backpropagators (Team ID: 154581)  
**Owner:** Agent 01 — Product & Research Intelligence  

## 1. User Roles
1. **Student / Learner (Primary P0):** Explores quantum concepts, runs interactive animations, builds circuits in Circuit Lab, writes safe Qiskit-like code in Code Lab, runs real Qiskit Aer simulations, asks QT for context-grounded help, completes quizzes/challenges, and tracks progress.
2. **Guest Visitor (P0):** Views landing page, curriculum overview, animations, and can register/log in to persist work.
3. **Educator / Instructor (P2 Future Scope):** Classroom analytics dashboard and cohort tracking (architecturally supported via `role` column on `users`, not exposed in P0 UI).

## 2. Priority Scope
- **P0 (Implemented & Verified):** Web app, Auth (Register/Login/Logout/JWT), 11 Interactive Lessons, Interactive Animations, Quantum Circuit Builder (1–8 qubits, 12 gates), Real Qiskit Aer Simulator (Statevector + Probabilities + Measurement Counts + Bloch Vectors), Visualizers (Histograms, Amplitudes, Bloch Spheres), Context-Grounded QT Mentor (Live LLM + Explicitly Labelled Offline Grounded Mode), 4 Algorithm Explorers (Deutsch-Jozsa, Bernstein-Vazirani, Grover's Search, Quantum Teleportation), Safe AST Qiskit Code Lab, Backend-Graded Quizzes & Challenges, Persistent Progress & Saved Circuits, Rule-Based Personalized Recommendations.
- **P1 (Included where cohesive):** Step-by-step animation playback controls, per-qubit reduced Bloch sphere visualization, circuit export/import via Circuit IR JSON, responsive layout.
- **P2 (Explicitly Scoped as Future Work):** Real quantum hardware execution (IBM Quantum / qBraid), Cirq & PennyLane SDK adapters, Instructor analytics dashboard, Multilingual regional UI.

## 3. Requirement Traceability Matrix

| ID | Requirement | PDF Page | Priority | Implementation Module | Verification Method |
|---|---|---|---|---|---|
| FR-01 | Interactive progressive learning modules (11 lessons) | 2, 4 | P0 Critical | `backend/app/db/seed.py`, `frontend/src/app/learn` | API + E2E Journey 1 |
| FR-02 | Visual Quantum Circuit Builder (up to 8 qubits, 12 gates) | 2, 3, 4 | P0 Critical | `frontend/src/app/circuit-lab` | Component + E2E Journey 2 |
| FR-03 | Real Qiskit & Qiskit Aer simulation engine | 2, 4 | P0 Critical | `backend/app/quantum/simulator.py` | Quantum correctness suite (A–K) |
| FR-04 | Results visualization (histograms, probabilities, statevector, Bloch) | 2, 3, 4 | P0 Critical | `frontend/src/components/SimulationResults.tsx` | Output comparison tests |
| FR-05 | Context-grounded AI Quantum Mentor (QT) | 2, 3, 4, 5 | P0 Critical | `backend/app/quantum/mentor.py`, `/mentor` | Grounding + prompt-injection tests |
| FR-06 | Algorithm Explorer (Deutsch-Jozsa, BV, Grover, Teleportation) | 3, 4 | P0 High | `backend/app/quantum/algorithms.py`, `/algorithms` | Algorithm verification tests |
| FR-07 | Safe AST-based Qiskit-like Code Lab (no `eval`/`exec`) | 3 | P0 High | `backend/app/quantum/code_parser.py`, `/code-lab` | Parser + security attack tests |
| FR-08 | Persistent learning progress & rule-based recommendations | 2, 4 | P0 High | `backend/app/api/v1/progress.py`, `/dashboard` | Persistence + Journey 5 tests |
| FR-09 | Secure authentication & per-user ownership isolation | 4 | P0 High | `backend/app/core/security.py`, `/auth` | Auth + IDOR security tests |
| FR-10 | Interactive concept animations (play/pause/step) | 3 | P0 High | `frontend/src/app/animations` | Functional + math verification |
| FR-11 | Quizzes & Challenges with backend-only grading | 4 | P0 High | `backend/app/api/v1/quizzes.py`, `/quizzes` | Anti-tampering + API tests |
| FR-12 | Saved Circuits CRUD with ownership enforcement | 4 | P0 High | `backend/app/api/v1/circuits.py` | CRUD + authorization tests |
| NFR-01 | Single PostgreSQL persistence architecture (resolved MongoDB conflict) | 4 | P0 Critical | SQLAlchemy 2.0 + Alembic + PostgreSQL/Supabase | Migration + persistence tests |
| NFR-02 | Resource limits (qubits <= 8, shots <= 8192, op limits, rate limits) | 5 | P0 Critical | `config.py`, `circuit_ir.py`, rate limiter | Simulator abuse tests |
| NFR-03 | Canonical versioned Circuit IR (`schema_version: 1`) | 3, 4 | P0 Critical | `backend/app/quantum/circuit_ir.py`, `frontend/src/lib/types.ts` | Schema validation tests |
| NFR-04 | Responsive dark quantum UI (deep navy, indigo/violet, electric cyan) | 1, 3, 5 | P0 High | Tailwind CSS design system | Next.js production build |
