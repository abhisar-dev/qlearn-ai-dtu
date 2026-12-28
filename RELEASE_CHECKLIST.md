# QLearn AI — Final Release Checklist & Acceptance Gates (G01–G25)

**Release Candidate:** QLearn AI v1.2 — Hult Prize Final Prototype (SIH26140 — The Backpropagators)

| Gate | Requirement | Status | Evidence |
|---|---|---|---|
| G01 | PDF requirements fully mapped | PASS | All 6 pages visually + OCR inspected; `REQUIREMENTS_TRACEABILITY.md` |
| G02 | Platform capabilities verified | PASS | `PLATFORM_CAPABILITY_REPORT.md` |
| G03 | Actual agent execution verified | PASS | 6 independent `invoke_subagent` sessions with real session IDs (`AGENT_EXECUTION_REPORT.md`) |
| G04 | Architecture approved | PASS | `ARCHITECTURE.md`, `ARCHITECTURE_DECISIONS.md`, Worker B audit |
| G05 | Frontend build passes | PASS | `npm run build` (Next.js 14.2.35 standalone, 17/17 static + 3 dynamic routes, 0 errors) |
| G06 | Backend starts successfully | PASS | Live `uvicorn` on `127.0.0.1:8000` |
| G07 | Database and migrations verified | PARTIALLY IMPLEMENTED | Alembic `0001 → 0002 → 0003` PASS on SQLite; live PG daemon unavailable on host |
| G08 | Authentication verified | PASS | bcrypt ≤72B, HttpOnly cookie + Bearer, `iss`/`aud`/`typ`, CSRF `Origin`, revocation + logout/login E2E |
| G09 | Circuit builder works | PASS | 1–8 qubits, 12 gates, drag-and-drop, vertical connectors, `θ` labels, IR import/export, step scrubber |
| G10 | Circuit IR validated | PASS | `CIRCUIT_IR_SCHEMA.md`, `StrictInt`, dup qubit/cbit check, seed bounds, client `validateLoadedIR` |
| G11 | Qiskit simulation works | PASS | Real Qiskit 2.6.3 + Aer 0.18.4, slot concurrency guard, step snapshots |
| G12 | Quantum scientific tests pass | PASS | 76/76 pytest (incl. Aer `NoiseModel` & weighted QAOA) + `offlineSim.ts` Node math check + Critic fixes |
| G13 | Visualizations match actual results | PASS | Recharts histograms/probabilities, partial-trace Bloch spheres, statevector table, step scrubber |
| G14 | QT uses genuine application context | PASS | Real IR + Aer summary + Bloch purity + separable check + suggested runnable circuit + `x-goog-api-key` |
| G15 | Algorithm implementations verified | PASS | All 5 PDF algorithms (DJ, Grover, Teleportation, QAOA, VQE) + BV `'110'`, COBYLA optimizers, dynamic `if_test` uncompute |
| G16 | Code Lab parser security tested | PASS | 22+ parser/security/OOM/relative-import tests + QT line-numbered explanations |
| G17 | Learning modules functional | PASS | 11 lessons, backend-graded knowledge checks, starter circuits simulated, 9 animations |
| G18 | Quizzes and challenges functional | PASS | 3 quizzes (`StrictInt`, server-only keys), 4 challenges (12 gates, ordered 1–4, phase-sensitive fidelity) |
| G19 | Progress and saved circuits persist | PASS | Verified across logout/login in both pytest and live browser E2E |
| G20 | PWA and low-bandwidth objectives evaluated | PASS (Offline ≤4q Engine) | Manifest, PNG icons (`192`/`512`), `sw.js` (caches `/circuit-lab`), `/offline`, plus verified ≤4q JS fallback (`offlineSim.ts`) |
| G21 | Security audit completed | PASS (with residual notes) | Red Team (`3503260f`) remediated + v1.2 Passport opt-in privacy, HMAC digest, Instructor RBAC, CSV formula escaping |
| G22 | Critical end-to-end journeys pass | PARTIALLY VERIFIED (v1.2) | v1.0 `11/11` & v1.1 `6/6` browser PASS; v1.2 routes/APIs live HTTP + pytest PASS (browser subagent `d638774a` TLS timeout) |
| G23 | Regression suite passes | PASS | 76/76 pytest passed + Alembic `0003` + Next.js rebuild |
| G24 | Reproducible setup verified | PASS | `requirements.txt`, `requirements.lock`, `package-lock.json`, `.env.example`, `scripts/dev.ps1`, `scripts/dev.sh` |
| G25 | Deployment instructions verified | PARTIALLY IMPLEMENTED | Dockerfiles & hardened Compose authored & reviewed; Docker daemon unavailable on host |
