# QLearn AI — API Contracts (v1.2)

**Server Origin:** `http://localhost:8000` (API routes under `/api/v1`)  
**Authentication:** `HttpOnly` cookie `qlearn_session` (browser) OR `Authorization: Bearer <JWT>` (API clients)  
**Standard Error Envelope:**
```json
{
  "detail": "Human-readable message",
  "error_code": "VALIDATION_ERROR | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | CONFLICT | RATE_LIMITED | SERVICE_UNAVAILABLE | INTERNAL_ERROR",
  "request_id": "sanitized-uuid",
  "diagnostics": { "message": "...", "line": 1, "col": null, "qt_explanation": "..." }
}
```
*(The `diagnostics` object is present on Code Lab parse errors.)*

## Endpoints

| Method | Path | Auth | Rate Bucket | Description |
|---|---|---|---|---|
| GET | `/health` | Public | Bypass | DB connectivity (`200` / `503`); compact in prod, versions & SDK registry in dev |
| GET | `/api/v1/meta/references` | Public | Default | Project metadata, 7 team members, 5 referred research papers |
| POST | `/api/v1/auth/register` | Public | Auth (30/m) | Create account (bcrypt ≤72 UTF-8 bytes), set HttpOnly cookie + return JWT |
| POST | `/api/v1/auth/login` | Public | Auth (30/m) | Verify credentials, set HttpOnly cookie + return JWT |
| POST | `/api/v1/auth/logout` | Auth | Auth (30/m) | Revoke JWT (`expires_at` recorded + expired pruned), clear cookie |
| GET | `/api/v1/auth/me` | Auth | Auth (30/m) | Current user profile |
| PATCH | `/api/v1/auth/me` | Auth | Auth (30/m) | Update `full_name`, `learner_level`, and/or opt-in `public_passport_enabled` |
| GET | `/api/v1/lessons` | Optional | Default | List all 11 progressive lessons (+ user status) |
| GET | `/api/v1/lessons/{slug_or_id}` | Optional | Default | Full lesson content (answer key & explanation stripped) |
| POST | `/api/v1/lessons/{slug_or_id}/knowledge-check` | Optional | Default | Server-side grading (`StrictInt`); persists `knowledge_check_passed` if authed |
| POST | `/api/v1/simulations` | Optional | Sim (60/m) | Validate Circuit IR v1 & execute Qiskit Aer (`include_steps` + optional `noise_config` for depolarizing/readout `NoiseModel`) |
| GET | `/api/v1/simulations` | Auth | Sim (60/m) | List authenticated user's recent simulations |
| GET | `/api/v1/simulations/{id}` | Auth | Sim (60/m) | Get stored simulation record (owner-only, `403` otherwise) |
| POST | `/api/v1/circuits` | Auth | Default | Save Circuit IR v1 |
| GET | `/api/v1/circuits` | Auth | Default | List owner's saved circuits |
| GET | `/api/v1/circuits/{id}` | Auth | Default | Get single saved circuit (owner-only) |
| PUT | `/api/v1/circuits/{id}` | Auth | Default | Update name, description, Circuit IR, or tags (owner-only) |
| DELETE | `/api/v1/circuits/{id}` | Auth | Default | Delete saved circuit (owner-only) |
| POST | `/api/v1/code/parse` | Optional | Sim (60/m) | Safe AST-parse Qiskit DSL → Circuit IR v1 + optional sim + `qt_explanation` on error |
| GET | `/api/v1/algorithms` | Public | Default | List 6 algorithms (summaries + optimizer/dynamic flags) |
| GET | `/api/v1/algorithms/{slug}` | Public | Default | Full algorithm detail, Circuit IR, checkpoint spec, Qiskit snippet |
| POST | `/api/v1/algorithms/{slug}/verify` | Public | Sim (60/m) | Run Aer + grade checkpoint (incl. dynamic `if_test` uncompute for Teleportation & fidelity for VQE) |
| POST | `/api/v1/algorithms/{slug}/optimize` | Public | Sim (60/m) | Run live SciPy COBYLA optimization (`qaoa` / `vqe`) |
| POST | `/api/v1/mentor/chat` | Optional | Mentor (30/m) | Context-grounded QT reply (`language`: `en/hinglish/hi/bn/ta`) + `suggested_circuit` + mode badge |
| GET | `/api/v1/mentor/history` | Auth | Mentor (30/m) | Retrieve owner's QT conversation history |
| DELETE | `/api/v1/mentor/history` | Auth | Mentor (30/m) | Delete owner's QT conversation history |
| GET | `/api/v1/progress` | Auth | Default | Summary stats (incl. `total_challenges`), attempts, explainable recommendations |
| PUT | `/api/v1/progress` | Auth | Default | Update lesson status / `learner_level` (ignores spoofed `knowledge_check_passed`) |
| GET | `/api/v1/quizzes` | Public | Default | List 3 quizzes (answer keys stripped) |
| POST | `/api/v1/quizzes/{slug_or_id}/attempts` | Auth | Default | Server-side grading (`StrictInt`), persists attempt |
| GET | `/api/v1/challenges` | Public | Default | List 4 challenges (ordered Challenge 1→4) |
| POST | `/api/v1/challenges/{slug_or_id}/attempts` | Auth | Sim (60/m) | Aer + full probability vector + phase-sensitive fidelity grading |
| GET | `/api/v1/impact-cases` | Public | Default | List 3 weighted SDG QAOA optimization scenarios |
| POST | `/api/v1/impact-cases/{slug}/solve` | Public | Sim (60/m) | Solve weighted MaxCut scenario via Qiskit `Statevector` + SciPy COBYLA vs. exact brute force |
| GET | `/api/v1/impact/metrics` | Public | Default | Live DB aggregate telemetry (`learners`, `simulations_run`, etc.), SDG alignment & pricing model (zero PII) |
| GET | `/api/v1/passport/{user_id}` | Opt-in / Owner | Default | Verified Skill Passport summary (`403` when private unless owner/admin) + `HMAC-SHA256` digest (no email) |
| GET | `/api/v1/passport/{user_id}/verify` | Opt-in / Owner | Default | Recompute & constant-time compare `HMAC-SHA256` digest (`?digest=...`) |
| GET | `/api/v1/instructor/analytics` | Instructor / Admin | Default | Cohort KPIs, per-question misconception heatmap, challenge pass rates, student roster (`403` for students) |
| GET | `/api/v1/instructor/export.csv` | Instructor / Admin | Default | Stream cohort CSV with formula-injection neutralization (`'=` / `'+` / `'-` / `'@` prefix) |
