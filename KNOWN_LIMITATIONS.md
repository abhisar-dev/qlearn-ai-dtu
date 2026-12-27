# QLearn AI — Known Limitations (Honest Disclosure)

1. **Live External LLM Provider (`NOT VERIFIED WITH REAL KEY`):** `LLM_API_KEY` is not provided in this environment. QT supports `gemini` (`x-goog-api-key` header) and `openai` (Bearer) when configured server-side, and defaults to explicitly labelled `Offline Grounded Mode` (`mode: "offline_grounded"`). Gemini request format and HTTP 500 fallback were verified with `httpx` mocks.
2. **PostgreSQL 16 Daemon & Docker Compose Build (`UNAVAILABLE ON HOST`):** Neither PostgreSQL nor Docker daemon is installed locally. Schema and Alembic migrations (`0001` + `0002`) were verified on SQLite (with `PRAGMA foreign_keys=ON`). PostgreSQL/Supabase dialect config and hardened `docker-compose.yml` are provided but not executed live on this machine.
3. **P2 Future Scope (Intentionally Not Implemented as Active Features):**
   - Real quantum hardware execution (IBM Quantum / qBraid).
   - Active Cirq and PennyLane execution adapters (`sdk_adapters.py` cleanly marks them `planned_p2` and raises `NotImplementedError`).
   - Instructor / educator analytics dashboard UI.
   - Regional multilingual localization.
   - LMS/LTI integration.
4. **Offline Quantum Simulation:** Service Worker (`sw.js`) caches static assets, `/`, `/animations`, and `/offline` for low-bandwidth access; live Qiskit Aer simulation still requires connectivity to the FastAPI backend.
5. **Animations vs. Live Simulator:** The 9 interactive concept animations are lightweight deterministic educational guides (SVG); Circuit Lab, Code Lab, Algorithms, and Challenges execute genuine Qiskit Aer simulations.
6. **VQE Scope:** Uses a didactic 2-qubit Hamiltonian `H = Z₀Z₁ − X₀X₁` (`E₀ = −2.0`) rather than a full ab initio STO-3G molecular chemistry Hamiltonian.
7. **Frontend Unit Test Runner & Offline Browser Test:** No standalone Jest/Vitest suite exists; frontend quality is verified via `tsc`/Next.js production build and 11-step live browser E2E testing.
8. **Single-Worker Rate Limiter & CSP:** In-memory LRU rate limiter is suited for single-instance deployment (use Redis for multi-worker scaling); production CSP retains `script-src 'unsafe-inline'` for Next.js compatibility without per-request nonce middleware.
