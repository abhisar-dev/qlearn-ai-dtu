# QLearn AI — Bug & Defect Tracker

| Bug ID | Severity | Found By | Root Cause | Fix & Regression Test | Status |
|---|---|---|---|---|---|
| BUG-001 | HIGH | Worker B / C | `bcrypt` 72-byte limit vs `max_length=128` caused HTTP 500 on long password | Enforced UTF-8 ≤72 byte cap in `RegisterRequest` & `security.py`; `test_password_over_72_bytes_rejected_cleanly` | FIXED |
| BUG-002 | HIGH | Worker B | Compose/env placeholders bypassed default JWT prod guard | Added marker blocklist + non-dev fail-closed check; `test_env_example_placeholder_and_prod_typo_blocked` | FIXED |
| BUG-003 | HIGH | Worker C | `code_parser.py` uncaught `ValueError`/`RecursionError`/`OverflowError` | Caught safely -> 422 + `qt_explanation`; `test_code_parser_hardening_rejects_with_422_and_qt_explanation` | FIXED |
| BUG-004 | HIGH | Security Red Team | `num_qubits` unchecked before `measure_all()` list allocation (OOM DoS) | Bounds checked immediately at `QuantumCircuit(n, m)`; `test_code_parser_huge_qubits_rejected_before_oom` | FIXED |
| BUG-005 | HIGH | Worker C | Gemini API key sent in `?key=` URL query string + silent LLM error catch | Moved to `x-goog-api-key` header + sanitized logging; `test_live_llm_gemini_header_and_graceful_fallback` | FIXED |
| BUG-006 | HIGH | Worker B | `getAlgorithms()` / `getProgress()` TypeScript types didn't match API | Added `AlgorithmSummary` & populated `email`/`role` on `/progress` | FIXED |
| BUG-007 | HIGH | Worker B / C | JWT stored in `localStorage` | Migrated browser auth to `HttpOnly; SameSite=Lax` cookie + `Origin` CSRF check | FIXED |
| BUG-008 | MEDIUM | Worker B / C | Lesson `knowledge_check` exposed `correct_index`; `PUT /progress` trusted client | Stripped answer key + added `POST /lessons/{slug}/knowledge-check`; `test_lesson_knowledge_check_strips_answer_and_grades_server_side` | FIXED |
| BUG-009 | MEDIUM | Worker C | Offline QT claimed entanglement on `"h" + "cx"` even for separable `\|0+⟩` | Switched to partial-trace Bloch purity check; `test_offline_qt_does_not_falsely_claim_entanglement_on_separable_h_cx` | FIXED |
| BUG-010 | MEDIUM | Worker C | Palindromic BV secret `'101'` missed bit-order reversals | Switched to asymmetric `'110'`; `test_K2_bernstein_vazirani_hidden_string` | FIXED |
| BUG-011 | MEDIUM | Quantum Critic | VQE `expectation_breakdown` read `history[-1]` instead of `opt_theta` (0.183 err) | Re-evaluated `sv_opt` at `res.x[0]`; `test_vqe_expectation_breakdown_matches_optimal_value_at_low_max_iter` | FIXED |
| BUG-012 | MEDIUM | Quantum Critic | Dynamic teleportation Z-readout was blind to broken `Z` feed-forward | Added `RY(-θ)` uncompute check (`uncompute_p0 == 1.0`) | FIXED |
| BUG-013 | MEDIUM | Quantum Critic | Animation 7 labeled `\|r\|=0.50` as `t=T₂` instead of `t=T₂ ln 2` | Updated label to `t = T₂ ln 2 ≈ 0.69 T₂` | FIXED |
| BUG-014 | MEDIUM | Quantum Critic | Bell challenge prompt omitted `+` phase requirement (`\|Φ+⟩`) | Updated `seed.py` title & description to explicitly require `\|Φ+⟩` | FIXED |
| BUG-015 | MEDIUM | Pytest v2 | Starlette 404 bypassed FastAPI `HTTPException` handler; Pydantic coerced `bool`→`int` | Registered `StarletteHTTPException` handler; used `StrictInt` | FIXED |
| BUG-016 | MEDIUM | Security Red Team | `_SIM_SEMAPHORE` bypassed on optimizers/fidelity/dynamic teleport; rate buckets missed compute routes | Shared `acquire_simulation_slot()` + routed compute paths to `sim` bucket | FIXED |
| BUG-017 | MEDIUM | Security Red Team | JWT `iss` unverified / no `aud`; no cookie CSRF `Origin` check; prompt delimiter breakout | Added `iss`/`aud`/`typ` checks, `_verify_cookie_csrf_origin`, angle-bracket escaping | FIXED |
| BUG-018 | MEDIUM | Security Red Team | `docker-compose.yml` exposed Postgres on `0.0.0.0:5432`; CSP allowed `'unsafe-eval'` in prod | Bound `127.0.0.1:5432:5432`, tightened prod CSP + HSTS | FIXED |
| BUG-019 | LOW | Browser QA | `/quizzes` listed Challenges `3, 2, 1, 4` (slug sort) | Sorted by `Challenge.title.asc()`; `test_challenges_ordered_1_to_4` | FIXED |
