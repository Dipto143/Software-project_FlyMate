#!/usr/bin/env bash
# FlyMate local demo launcher: starts Express API (port 5050) and Vite frontend (port 5173)
set -e
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  if [ -x /tmp/node20/bin/node ]; then
    export PATH="/tmp/node20/bin:$PATH"
  else
    echo "Node.js 20+ is required. Install it and re-run this script." >&2
    exit 1
  fi
fi

if [ ! -d backend/node_modules ]; then (cd backend && npm install --no-audit --no-fund); fi
if [ ! -d frontend/node_modules ]; then (cd frontend && npm install --no-audit --no-fund); fi
if [ ! -f database/flymate.db ]; then (cd backend && npm run seed); fi

(cd backend && npm start) &
BACK_PID=$!
(cd frontend && npm run dev -- --host 127.0.0.1) &
FRONT_PID=$!
trap 'kill $BACK_PID $FRONT_PID 2>/dev/null' EXIT INT TERM
echo "FlyMate API: http://localhost:5050 (Swagger: http://localhost:5050/api/docs)"
echo "FlyMate UI:  http://127.0.0.1:5173"
wait
