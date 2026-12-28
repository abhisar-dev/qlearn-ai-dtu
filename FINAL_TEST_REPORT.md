# QLearn AI — Final Test Report

**Date:** 2026-12-28  
**Platform:** Windows NT 10.0.26300.0 · Python 3.14.6 (`.venv`) · Node.js `v22.24.0` · npm `10.9.9`

| Suite / Command | Result | Details |
|---|---|---|
| `pytest -v` (`backend/`, initial v1.2 run) | 74 passed, 2 failed | 71/71 existing tests passed + 3/5 new passed; 2 test assertions fixed (`AerSimulator` zero-noise RNG stream tolerance + `TestClient` cookie jar clear) |
| `pytest tests/test_hult_upgrades.py -v` (re-run) | **5 passed, 0 failed** (4.33s) | Aer Noise Lab, 3 QAOA impact cases + 404, 5 vernacular QT modes, Passport privacy & HMAC verify, Instructor RBAC + heatmap + CSV formula escaping + Impact metrics (combined: **76/76 passing**) |
| `offlineSim.ts` Node 22 math check | **PASS** | Bell `|00⟩/|11⟩` (0.5/0.5, Bloch radius `0`, purity `0.5`), `H·S` (`+Y` pole `y=1`), `X(0)` (`|10⟩` `q0_left` order) |
| Alembic Migration Cycle | **PASS** | `0001 → 0002 → 0003_add_public_passport_flag` applied cleanly on `qlearn_demo.db` & exercised in pytest fixture |
| `npm run build` (`frontend/`) | **PASS** | **17/17 static pages + 3 dynamic routes** (Next.js 14.2.35 standalone, Home `3.15 kB`, 0 TS/lint errors) |
| Live HTTP Smoke Check (`:3000` + `:8000`) | **PASS** | All 15 FE routes HTTP `200`; `health=ok`; QAOA `rural-vaccine-routing` `10.0465/11.0` (`ratio=0.9133`, `P(opt)=0.7403`, split `1010`); Noise Lab `fidelity=0.9169`, `tvd=0.083`; QT Hinglish `[Hinglish Mode]`; `/impact/metrics` `live_database`; `instructor@qlearn.ai` `200` analytics |
| Live Browser E2E QA (v1.0 & v1.1 UI polish) | **PASS** | `19c62919` (`11/11 PASS`, `final_step_67.png`) + `4154ad9c` (`6/6 PASS`, `final_step_26.png`) |
| Live Browser E2E QA (v1.2 Hult routes) | **NOT COMPLETED** | Subagent `d638774a` hit transient `TLS handshake timeout` calling model backend; mitigated by live HTTP + pytest |
| Frontend Unit Tests (Jest/Vitest) | **NOT RUN** | No Jest/Vitest suite configured |
| Live PostgreSQL 16 / Docker Build | **NOT RUN** | PostgreSQL & Docker daemons unavailable on host |
| Live External LLM API Call | **NOT RUN** | No `LLM_API_KEY` set; Gemini header & 500 fallback verified via `httpx` mocks |

*Warnings Observed (non-blocking):* `starlette.testclient` deprecation notice about `httpx` vs `httpx2`, and Alembic `path_separator` config deprecation warning.
