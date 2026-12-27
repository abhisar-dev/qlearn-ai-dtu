# QLearn AI — Security Red Team & Remediation Report

**Independent Reviewer:** Security Red Team Auditor (`3503260f-cfb2-4a18-a245-040a3b8e7b42`)  
**Initial Verdict:** `FAIL` (0 Critical, 1 High, 8 Medium, 9 Low)  
**Post-Remediation Status:** **All 1 High and 8 Medium findings fixed & regression-tested** (`71/71 pytest PASS`). Formal independent re-audit recommended before public internet deployment.

## Controls Verified Passed
- **Password storage:** `bcrypt==5.1.0` (rounds=12) with UTF-8 ≤72-byte validation (prevents 500s).
- **Session & JWT:** `HttpOnly; SameSite=Lax` cookie + Bearer fallback; HS256 requiring `exp`, `sub`, `jti`, `iss`, `aud`, `iat`, `typ=access`; `revoked_tokens` table with `expires_at` pruning; `Origin`/`Referer` CSRF check on cookie mutations.
- **Authorization / IDOR:** Strict `user_id == current_user.id` checks on circuits, simulations, mentor history, progress, and `/mentor/chat`.
- **SQL Injection:** Parameterized SQLAlchemy ORM queries only; verified in `test_security_headers_and_sql_injection_safety`.
- **XSS / Markdown:** Zero `dangerouslySetInnerHTML`, pure JSX safe markdown in `MentorDrawer.tsx`.
- **Code Lab AST Sandbox:** Zero `eval`/`exec`/`getattr`; allowlisted imports (rejects relative imports); early `num_qubits` / `num_cbits` bounds (fixes OOM DoS); null-byte/overflow/recursion guards.
- **AI Mentor Security:** Gemini key via `x-goog-api-key` header, `<student_question>` escaping, `validation_error` isolated inside `<untrusted_context>`, sanitized exception logs, prompt-injection blocklist.
- **Containers & Secret Hygiene:** Non-root `USER` in both Dockerfiles, `.dockerignore`/`.gitignore`, Postgres bound to `127.0.0.1:5432:5432`, no committed `.env` or real secrets.

## Residual Low / Production-Hardening Notes
1. Next.js CSP still uses `script-src 'self' 'unsafe-inline'` in production (recommended: nonce-based middleware for public internet deployment).
2. In-process rate limiter is single-worker (recommended: Redis backend for horizontally scaled deployments).
3. `backend/requirements.txt` includes `pytest==9.2.0` for reviewer/demo convenience (split into `requirements-dev.txt` for lean production containers).
4. `/health` bypasses rate limiting (compact response in prod; add edge throttling behind a reverse proxy).
5. Anonymous `POST /simulations` and `/mentor/chat` rows share `user_id IS NULL` with bounded pruning (500 max rows); add `created_at` index & TTL cleanup job for high-traffic deployments.
6. Login/register return `409` on duplicate email (standard UX trade-off; add CAPTCHA/email verification if exposed publicly).
