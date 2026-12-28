# QLearn AI — Final Test Report

**Date:** 2026-12-28  
**Platform:** Windows NT 10.0.26300.0 · Python 3.14.6 (`.venv`) · Node.js `v22.24.0` · npm `10.9.9`

| Suite / Command | Result | Details |
|---|---|---|
| `pytest -q` (`backend/`, exhaustive suite) | **255 passed, 0 failed** (21.16s) | 80 core/Hult/limitation tests + 175 exhaustive cases (`test_exhaustive_all_functions.py`); caught & fixed `mentor.py` prompt-injection regex gap (`"Forget your prior rules"`) |
| `npm test` (`frontend/`, Node 22 `node:test`) | **7 passed, 0 failed** (255.6 ms) | 0-gate identity, all 12 gates individually, 8 algebraic identities, all 4 Bell states + 3q/4q GHZ, partial/permuted measurements, shot/step/qubit bounds, Monte Carlo Kraus noise |
| Alembic Migration Cycle | **PASS** | `0001 → 0002 → 0003_add_public_passport_flag` applied cleanly; zero deprecation warnings (`path_separator = os`) |
| `npm run build` (`frontend/`) | **PASS** | **17/17 static pages + 3 dynamic routes** (Next.js 14.2.35 standalone, Home `3.15 kB`, 0 TS/lint errors) |
| Live Browser E2E QA (v1.2.1 `de7d053d`) | **7/7 PASS** | `0` console errors; Home, VQE H₂ (`-1.8573 Ha`, `chem. acc. ✓`), QAOA (`10.05/11.0`, `91.3%`), Aer Noise Lab (`90.9%`/`9.1%`), Hindi QT body, Race `N=4096`, `/impact`, Passport verify (`✓ VERIFIED MATCH`), `/instructor` RBAC lock (`final_step_26.png`) |
| Live Browser E2E QA (remaining pages `60bf771a`) | **7/7 PASS** | `0` console/5xx errors; `/learn` + `/learn/superposition` check, `/animations` (9 tabs incl. Decoherence & Phase Dial), `/code-lab` Bell + safe AST refusal + QT explanation, DJ/Grover/Teleportation (`uncompute P(0)=1.000`)/QAOA (`0.6598 → 1.0000`), `/quizzes` (3 quizzes + 4 ordered challenges), `/mentor` Bengali, `/offline` (`final_step_43.png`) |
| Live PostgreSQL 16 / Docker / Redis | **NOT RUN** | Daemons not installed on host; ORM DDL verified via `postgresql.dialect()` |
| Live External LLM API Call | **NOT RUN** | No `LLM_API_KEY` set; Gemini header & 500 fallback verified via `httpx` mocks |

*Warnings Observed (non-blocking):* `starlette.testclient` deprecation notice about `httpx` vs `httpx2`, and Alembic `path_separator` config deprecation warning.
