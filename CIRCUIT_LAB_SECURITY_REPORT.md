# Circuit Lab Security & Reliability Report

**Auditor:** Agent 4 (`e409e4c9-2055-4120-9c8b-8dfad2e872de`) + Agent 0 live validation checks (`task-962`)

## 1. Summary
- **CRITICAL vulnerabilities:** `0`
- **Verified Strong Controls:**
  - `CircuitIR` uses strict gate allowlist, `StrictInt` on qubit/cbit/shot/seed indices, rejects `NaN`/`Inf`/`1e308`/duplicate measurements/`cx(0,0)`/`swap(1,1)`/`>8q`/`>128 ops`/`>8192 shots` (all **20/20** live edge probes returned HTTP `422`).
  - `GET /api/v1/simulations/{id}` returned HTTP `401` unauthenticated; owner checks enforced across `/circuits/{id}`, `/simulations/{id}`, and `/mentor/history`.
  - HS256 JWT pinning, claim validation, revocation, bcrypt >72B rejection.
  - Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, or API secrets in `frontend/src` or `next.config.mjs`.
  - Safe AST-only Code Lab parser (no `eval`/`exec`).
  - `acquire_simulation_slot` releases semaphore in `finally:`; `get_db()` closes sessions in `finally:`.
  - Generic 500 handler hides stack traces; logs omit bodies/tokens/headers.

## 2. In-Scope Findings Being Fixed Now
- **Aer CPU/RAM bounds (`CL-D10`, HIGH):** Setting `max_parallel_threads=1`, `max_parallel_experiments=1`, `max_parallel_shots=1`, `max_memory_mb=512` on both `_AER_SIMULATOR` and per-request noisy `AerSimulator` in `backend/app/quantum/simulator.py`.
- **`validateLoadedIR` & `offlineSim.ts` abuse guards (`CL-D05`, `CL-D17`, HIGH/MEDIUM):** Enforcing exact gate arity, `classical_bits <= 8`, `|θ| <= 1e6`, `128`-op cap, `?load=` `32 KB` cap, stripped sanitized objects, and `try/catch` around offline simulation.
- **`CircuitCreateRequest` / `CircuitUpdateRequest` validation (`CL-D23`, MEDIUM):** Stripped non-empty `name` validator, `tags` list/item length caps.
- **`StrictFloat` / `StrictBool` on `GateOperation.parameters` & `NoiseConfig` (`CL-D31`, LOW).**
- **Sanitized `ValidationError` summary in `mentor_chat` (`CL-D32`, LOW).**

## 3. Out-of-Scope / Follow-Up Recommendations (Not Modified in Circuit Lab Pass)
- **`code_parser.py` unhandled `ValidationError` → HTTP 500 (`CL-D28`, MEDIUM):** Wrap `MeasurementOperation` / `GateOperation` creation on `measure(-1,0)`, `rx(1e7,0)`, `cx(0,0)`, `swap(0,0)`.
- **Cookie `Secure` flag mismatch in non-`"production"` envs (`CL-D29`, HIGH):** Align `_set_auth_cookie` with `_clear_auth_cookie` in `auth.py`.
- **DB pool hold across async compute & 20s LLM calls (`CL-D29`, HIGH):** Use short-lived DB sessions around reads/writes when scaling Postgres.
- **Unauthenticated live LLM cost exposure (`CL-D29`, HIGH):** Current deployment runs `llm_mode: offline_grounded`; add auth/daily token quota before setting `LLM_API_KEY` in production.
- **CSRF fail-open when both `Origin` & `Referer` omitted + `get_optional_user` catching `403` (MEDIUM):** Tighten before multi-tenant public rollout.
- **Request body-size ASGI middleware (`413` cap), Redis rate limiter, `TRUSTED_PROXY_HEADERS` hop-count parsing, authenticated DB retention quotas, `Settings` upper bounds, `StrictInt` on `CodeParseRequest` / `AlgorithmVerifyRequest`, `ProcessPoolExecutor` hard wall-clock kill for runaway Aer jobs:** Recommended before large-scale public deployment.
