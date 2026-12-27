# QLearn AI — API Contracts (v1)

**Base URL:** `/api/v1`  
**Auth Scheme:** `Authorization: Bearer <JWT>`  
**Content-Type:** `application/json`

## Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | Public | Service health, DB connectivity, Qiskit & Aer versions |
| POST | `/api/v1/auth/register` | Public | Create user account + profile, returns JWT + user |
| POST | `/api/v1/auth/login` | Public | Verify credentials (bcrypt), returns JWT + user |
| POST | `/api/v1/auth/logout` | Bearer | Revoke current JWT (server-side token blocklist) |
| GET | `/api/v1/auth/me` | Bearer | Current authenticated user profile |
| GET | `/api/v1/lessons` | Optional | List all 11 progressive lessons (+ completion status if authed) |
| GET | `/api/v1/lessons/{slug_or_id}` | Optional | Full lesson content, math, misconceptions, knowledge check, starter circuit |
| POST | `/api/v1/simulations` | Optional | Validate Circuit IR v1 & execute real Qiskit Aer simulation |
| GET | `/api/v1/simulations/{id}` | Bearer | Retrieve stored simulation record (owner-only) |
| POST | `/api/v1/circuits` | Bearer | Save a named Circuit IR v1 to user's library |
| GET | `/api/v1/circuits` | Bearer | List authenticated user's saved circuits |
| GET | `/api/v1/circuits/{id}` | Bearer | Get single saved circuit (403/404 if not owner) |
| PUT | `/api/v1/circuits/{id}` | Bearer | Update saved circuit (owner-only) |
| DELETE | `/api/v1/circuits/{id}` | Bearer | Delete saved circuit (owner-only) |
| POST | `/api/v1/code/parse` | Optional | Safely AST-parse Qiskit-like code -> Circuit IR v1 + diagnostics |
| GET | `/api/v1/algorithms` | Optional | List all 4 verified algorithms (DJ, BV, Grover, Teleportation) |
| GET | `/api/v1/algorithms/{slug_or_id}` | Optional | Detailed walkthrough, executable Circuit IR, theoretical expectations |
| POST | `/api/v1/mentor/chat` | Optional | Context-grounded QT mentor (circuit IR, sim results, lesson, level) |
| GET | `/api/v1/progress` | Bearer | User progress summary, completed lessons, quiz stats, recommendations |
| PUT | `/api/v1/progress` | Bearer | Mark lesson started/completed, update learner level |
| GET | `/api/v1/quizzes` | Optional | List quizzes (without exposing answer keys) |
| POST | `/api/v1/quizzes/{id}/attempts` | Bearer | Submit answers; backend grades, persists score, returns feedback |
| GET | `/api/v1/challenges` | Optional | List hands-on circuit challenges |
| POST | `/api/v1/challenges/{id}/attempts` | Bearer | Submit Circuit IR; backend simulates & verifies target state/distribution |

## Standard Error Format
```json
{
  "detail": "Human-readable error message",
  "error_code": "VALIDATION_ERROR",
  "request_id": "uuid"
}
```
