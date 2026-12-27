# QLearn AI — Environment & Capability Audit (Phase 0)

**Date:** 2026-12-27  
**Project:** QLearn AI (SIH26140 — The Backpropagators)  
**Working Directory:** `qlearn-ai/`

## 1. Execution Environment Inventory

| Capability / Component | Status | Verified Version / Details |
|---|---|---|
| OS / Architecture | Available | Linux x86_64 (sandbox container, non-root user) |
| Python Runtime | Available | Python 3.11.2, pip 24.2 |
| FastAPI / Uvicorn / Pydantic | Installed & Verified | FastAPI 0.139.2, Uvicorn 0.35.0, Pydantic 2.13.5 |
| Quantum Engine (Qiskit + Aer) | Installed & Verified | Qiskit 2.6.3, Qiskit Aer 0.18.4, NumPy 2.1.3, SciPy 1.15.2 |
| Persistence / Migrations | Installed & Verified | SQLAlchemy 2.1.10, Alembic 1.20.1, psycopg2-binary |
| Auth / Security Libraries | Installed & Verified | bcrypt 5.1.0, PyJWT 2.15.1 |
| Backend Testing | Installed & Verified | Pytest 9.2.0, httpx 0.23.3 |
| Node.js / Frontend Toolchain | Available | Node.js v18.20.4, npm 9.2.0, npx 9.2.0 |
| Git | Available | git 2.39.5 |
| PostgreSQL Server Daemon | Unavailable in Sandbox | Not installed locally; PostgreSQL/Supabase dialect & Alembic migrations are fully configured, with `docker-compose.yml` (`postgres:16-alpine`) and SQLite local fallback for sandbox execution/testing. |
| Docker Daemon | Unavailable in Sandbox | Dockerfiles and `docker-compose.yml` authored and syntax-checked, not executed inside sandbox. |
| External LLM API Credentials | Not Provided | `LLM_API_KEY` not set in environment. QT Mentor supports live LLM integration (Gemini/OpenAI-compatible) when configured, plus an explicitly labelled `offline_grounded` scientific explanation mode grounded in actual simulator output. |
| Playwright Browser E2E | Not Installed | Full-stack HTTP E2E integration tests run against live FastAPI + Next.js build verification. |

## 2. Agent Orchestration Capability Check (Section 2.2)

- **Code-writing subagents:** Subagents in this environment are read-only for user data and operate asynchronously without shared write-lock coordination. Therefore, the 12 specialist engineering roles (Agents 01–12) are executed **sequentially with strict role separation, formal deliverables, independent verification scripts, and individual agent reports** under `AGENT_REPORTS/`.
- **Honesty guarantee:** No role-based sequential workflow is misrepresented as parallel autonomous code-writing subagents. Every test result reported is actually executed in the terminal.

## 3. Source Repository & PDF Inspection

- **Source PDF:** `Copy of 12_The_Backpropagators.pdf` (6 pages, fully inspected visually and via OCR).
  - Page 1: Identity — QLearn AI, SIH26140, Smart Education, Team ID 154581, Team Name: The Backpropagators.
  - Page 2: Core 6-step learning loop (`Learn → Build → Simulate → Visualize → Ask AI → Improve`) and 6 core experiences.
  - Page 3: 6-module UI prototype (Home Page, AI ChatBot/QT, Animations, Circuit Lab up to 8 qubits, Algorithms, Safe Qiskit Code Lab).
  - Page 4: Flowchart & Tech Stack (Next.js/React/TS/Tailwind, FastAPI/Qiskit/Qiskit Aer, Recharts, LLM API, PostgreSQL/Supabase vs. MongoDB conflict resolved to single PostgreSQL schema).
  - Page 5: Social/Economic/Technical benefits, risks (AI hallucination, large-circuit slowdown, SDK conflicts), mitigations, and P2 future upgrades (IBM Quantum/qBraid, Instructor analytics, Multilingual).
  - Page 6: 5 research references and Team Members (Harshit Agarwal — Team Lead, Om Bhattarai, Soumyadeep De, Veeraj Agarwal, Nitin Layek, Hrittika Shit, Rupam Sadhukhan — Mentor).
- **Existing Code Repository:** None present. Clean greenfield repository initialized at `qlearn-ai/`.
