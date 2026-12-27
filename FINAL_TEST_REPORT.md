# QLearn AI — Final Test Report

**Date:** 2026-12-27  
**Platform:** Windows NT 10.0.26300.0 · Python 3.14.6 (`.venv`) · Node.js `v22.24.0` · npm `10.9.9`

| Suite / Command | Result | Details |
|---|---|---|
| `pytest -v` (`backend/`) | **71 passed, 0 failed, 0 skipped** (9.48s) | `test_api_and_e2e.py` (6), `test_audit_regression.py` (6), `test_code_parser_security.py` (14), `test_quantum_correctness.py` (13), `test_v2_comprehensive.py` (32) |
| Alembic Migration Cycle | **PASS** | `0001_initial_schema → 0002_reconcile_indexes_and_ttl → 0001 → base → 0001 → 0002` |
| `npm ci` (`frontend/`) | **PASS** | 144 packages installed cleanly |
| `npm run build` (`frontend/`) | **PASS** | 14/14 routes compiled (Next.js 14.2.35 standalone, 0 TS/lint errors) |
| Live Browser E2E QA | **11/11 PASS** | Verified on `http://localhost:3000` + `http://127.0.0.1:8000` (pre-M6; M6 delta verified by pytest + rebuild) |
| Frontend Unit Tests (Jest/Vitest) | **NOT RUN** | No Jest/Vitest suite configured; mitigated by TypeScript strict build + live browser E2E |
| Live PostgreSQL 16 / Docker Build | **NOT RUN** | PostgreSQL & Docker daemons unavailable on host |
| Live External LLM API Call | **NOT RUN** | No `LLM_API_KEY` set; Gemini header & 500 fallback verified via `httpx` mocks |

*Warnings Observed (non-blocking):* `starlette.testclient` deprecation notice about `httpx` vs `httpx2`, and Alembic `path_separator` config deprecation warning.
