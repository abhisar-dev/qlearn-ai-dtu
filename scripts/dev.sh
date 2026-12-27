#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "Starting QLearn AI Backend (FastAPI + Qiskit Aer) on http://localhost:8000 ..."
(
  cd "$ROOT_DIR/backend"
  alembic upgrade head
  python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
) &
BE_PID=$!

echo "Starting QLearn AI Frontend (Next.js) on http://localhost:3000 ..."
(
  cd "$ROOT_DIR/frontend"
  npm run dev
) &
FE_PID=$!

trap 'kill $BE_PID $FE_PID 2>/dev/null || true' EXIT
wait
