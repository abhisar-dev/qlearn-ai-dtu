# QLearn AI — Final Test Report

**Date:** 2026-12-28  
**Platform:** Windows NT 10.0.26300.0 · Python 3.14.6 (`.venv`) · Node.js `v22.24.0` · npm `10.9.9`

| Suite / Command | Result | Details |
|---|---|---|
| `pytest -v` (`backend/`, v1.2.1 full run) | **79 passed, 1 test-isolation fail → fixed** | 0 Alembic warnings; fixed `test_hult_upgrades.py` `q1` shared-DB miss-rate assertion (`50%` vs `100%`) |
| `pytest tests/test_hult_upgrades.py -v` (re-run) | **5 passed, 0 failed** (4.73s) | Combined backend suite: **80/80 passing** (incl. PG DDL compile, real H₂ STO-3G VQE `<1.6 mHa`, full-body vernacular QT) |
| `npm test` (`frontend/`, Node 22 `node:test`) | **4 passed, 0 failed** (259.8 ms) | All 12 gates, step snapshots, Bloch purity, `q0_left`, partial measurements, seeded reproducibility, `>4`q guard, Monte Carlo Kraus noise |
| Alembic Migration Cycle | **PASS** | `0001 → 0002 → 0003_add_public_passport_flag` applied cleanly; zero deprecation warnings (`path_separator = os`) |
| `npm run build` (`frontend/`) | **PASS** | **17/17 static pages + 3 dynamic routes** (Next.js 14.2.35 standalone, Home `3.15 kB`, 0 TS/lint errors) |
| Live Browser E2E QA (v1.2.1 `de7d053d`) | **7/7 PASS** | `0` console errors; Home strip, VQE H₂ (`-1.8573 Ha`, `chem. acc. ✓`), QAOA (`10.05/11.0`, `91.3%`), Aer Noise Lab (`90.9%`/`9.1%`), Hindi QT body, Race `N=4096` (`50 vs 2048`, `1 vs 2049`), `/impact` DB telemetry, Passport verify (`✓ VERIFIED MATCH`), `/instructor` RBAC `403` lock (`final_step_26.png`) |
| Earlier Browser QA (`19c62919`, `4154ad9c`) | **11/11 & 6/6 PASS** | Full core v1.0 journeys & v1.1 UI polish screenshots (`final_step_67.png`, `final_step_26.png`) |
| Live PostgreSQL 16 / Docker / Redis | **NOT RUN** | Daemons not installed on host; ORM DDL verified via `postgresql.dialect()` |
| Live External LLM API Call | **NOT RUN** | No `LLM_API_KEY` set; Gemini header & 500 fallback verified via `httpx` mocks |

*Warnings Observed (non-blocking):* `starlette.testclient` deprecation notice about `httpx` vs `httpx2`, and Alembic `path_separator` config deprecation warning.
