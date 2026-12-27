# QLearn AI — Consolidated Independent Audit Findings

## Cycle 1 — Baseline Smoke Audits (`69dc586`)
- **Worker A (`d5a54498`):** 4 vs 9 animations, missing drag-and-drop, missing step-by-step playback, missing per-algorithm checkpoints, missing QT suggested circuit & Code Lab QT explanation, missing Service Worker/PNG icons, stale "4 vs 6" algorithm text, missing Sycamore/NQM/research papers/team ID & member credits.
- **Worker B (`1ab76262`):** 4 High, 13 Medium, 10 Low — Compose JWT placeholder bypass, bcrypt 72-byte 500 error, unauthenticated DB/LLM exposure, `getAlgorithms`/`getProgress` TypeScript contract mismatch, `create_all` vs Alembic, missing 13 indexes, SQLite FK off, `revoked_tokens` unbounded growth, `localStorage` JWT, lesson `correct_index` leak, Gemini `?key=` query param, global error envelope violations.
- **Worker C (`4ccbf55a`):** Parser uncaught `ValueError`/`RecursionError`/`OverflowError`, silent LLM exception swallow, raw 256-state prompt dump, offline QT false entanglement claim on `H+CX`, blocking Aer inside `async def`, palindromic BV `'101'`, missing QAOA/VQE optimizer loops, stale sim grounding on Circuit/Code Lab edits, VQE STO-3G wording overstatement.

## Cycle 2 — Independent Post-Upgrade Audits
- **Quantum Science Critic (`eb057643` — `APPROVED WITH NOTES`):**
  1. VQE `expectation_breakdown` read `history[-1]` instead of `opt_theta` (0.183 mismatch at `max_iter=5`).
  2. Animation 7 labeled `|r| = 0.50` as `t = T₂` instead of `t = T₂ ln 2 ≈ 0.69 T₂`.
  3. Dynamic teleportation verifier read Z-basis only (blind to broken `Z` feed-forward branch).
  4. `challenge-bell-state` prompt omitted `+` phase requirement (`|Φ+⟩`).
- **Security Red Team (`3503260f` — `FAIL` before remediation):**
  1. **HIGH:** Unchecked `num_qubits` in `code_parser.py` before `measure_all()` allocation (OOM DoS).
  2. **MEDIUM:** `.env.example` secret bypassed `_PLACEHOLDER_MARKERS` + `prod` typo bypassed guard.
  3. **MEDIUM:** `_SIM_SEMAPHORE` bypassed on optimizers/fidelity/dynamic teleportation.
  4. **MEDIUM:** Compute routes missed `sim` rate-limit bucket.
  5. **MEDIUM:** JWT `iss` unverified, missing `aud`/`typ`.
  6. **MEDIUM:** Missing `Origin`/`Referer` check on cookie-authenticated mutations.
  7. **MEDIUM:** Prompt delimiter breakout (`</student_question>`) & `validation_error` in `system_prompt`.
  8. **MEDIUM:** Prod CSP included `'unsafe-eval'` / localhost & lacked `object-src`/`base-uri`/`form-action`/HSTS.
  9. **MEDIUM:** `docker-compose.yml` bound Postgres `5432` to `0.0.0.0`.
- **Live Browser E2E QA (`19c62919` — `11/11 PASS`):**
  - Minor UI order bug: `/quizzes` rendered Challenges `3, 2, 1, 4` instead of `1, 2, 3, 4`.
