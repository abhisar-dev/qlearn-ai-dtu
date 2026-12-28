# QLearn AI — Task Tracker

| Task ID | Milestone | Description | Owner | Status |
|---|---|---|---|---|
| T-01 | M0 | Locate & inspect 6-page PDF + recover `qlearn-ai-release.zip` | Orchestrator | DONE |
| T-02 | M0 | Set up portable Node v22.24.0, MinGit 2.56.1, Python 3.14 `.venv` | Orchestrator | DONE |
| T-03 | M0 | Git init + baseline checkpoint commit (`69dc586`) | Orchestrator | DONE |
| T-04 | M0 | 3-worker smoke test (Workers A, B, C) | Subagents A/B/C | DONE |
| T-05 | M1 | Reconcile requirements, ADRs, API contracts, Circuit IR docs | Orchestrator | DONE |
| T-06 | M2 | Harden `config.py`, `database.py` (SQLite FK), `security.py`, `auth.py` | Orchestrator | DONE |
| T-07 | M2 | Add Alembic migration `0002_reconcile_indexes_and_ttl.py` | Orchestrator | DONE |
| T-08 | M2 | Global error contract, rate limiter, headers in `main.py` | Orchestrator | DONE |
| T-09 | M3 | Upgrade `simulator.py`, `sdk_adapters.py`, `algorithms.py` (COBYLA + dynamic Aer) | Orchestrator | DONE |
| T-10 | M3 | Harden `code_parser.py` & `mentor.py` (partial-trace entanglement, `x-goog-api-key`) | Orchestrator | DONE |
| T-11 | M3 | Backend-graded lesson checks, phase-sensitive challenges, `seed.py` updates | Orchestrator | DONE |
| T-12 | M3 | Upgrade all frontend pages, 9 animations, drag-drop Circuit Lab, Code Lab QT, PWA | Orchestrator | DONE |
| T-13 | M4 | Live Uvicorn + Next.js standalone integration | Orchestrator | DONE |
| T-14 | M5 | Independent Quantum Science Critic, Security Red Team & Live Browser QA | Subagents | DONE |
| T-15 | M6 | Remediate all High/Medium findings + UI sort order + add regression tests | Orchestrator | DONE |
| T-16 | M7 | Clean `pytest` (71/71), Alembic cycle, `next build` (14/14) | Orchestrator | DONE |
| T-17 | M8 | Update docs, README, Git commit (`ea1e2e9`), verified release ZIP v1 | Orchestrator | DONE |
| T-18 | M8 | Reference-inspired UI polish (`quantum-labs-one.vercel.app`) + QA (`5596898`) | Orchestrator + `8b729a51` / `4154ad9c` | DONE |
| T-19 | M8 | Implement 8 Hult Prize final prototype upgrades + migration `0003` + `offlineSim.ts` | Orchestrator | DONE |
| T-20 | M8 | Write & pass `test_hult_upgrades.py` (5/5; 76/76 total) + `next build` (17/17 + 3) + live HTTP checks | Orchestrator | DONE |
| T-21 | M8 | Update docs, commit v1.2 (`0396b63`), build `qlearn-ai-hult-final.zip` | Orchestrator | DONE |
| T-22 | M8 | Resolve limitations: offline steps/Kraus noise, full-body vernacular QT, real H₂ STO-3G VQE, `npm test`, PG DDL tests, Alembic warning fix | Orchestrator | DONE |
| T-23 | M8 | Live browser E2E QA v1.2.1 (`de7d053d`, 7/7 PASS, `final_step_26.png`), final commit & release ZIP | Orchestrator + `de7d053d` | DONE |
