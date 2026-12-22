#!/usr/bin/env bash
# Seeds a local SQLite database, starts the production server (built with
# `pnpm build`) against it, runs the given command, then stops the server.
# No secrets and no network services: Firebase/Upstash values are dummies and
# TURSO_DATABASE_URL is a local file, so nothing remote is ever contacted.
#
#   bash e2e/with-server.sh node e2e/a11y-sweep.mjs
set -euo pipefail
cd "$(dirname "$0")/.."

PORT="${PORT:-3721}"
export DB_FILE="${DB_FILE:-$PWD/.ci/e2e.db}"
export BASE_URL="http://localhost:${PORT}"
export PORT
export TURSO_DATABASE_URL="file:${DB_FILE}"
export SESSION_SECRET="ci-only-session-secret"
export FIREBASE_API_KEY="ci-dummy"
export UPSTASH_REDIS_REST_TOKEN="ci-dummy"
# firebase-admin parses the key at start-up, so generate a throwaway one.
PRIVATE_KEY="$(openssl genrsa 2048 2>/dev/null | awk '{printf "%s\\n", $0}')"
export FIREBASE_SERVICE_ACCOUNT_KEY="{\"type\":\"service_account\",\"project_id\":\"ci-dummy\",\"private_key_id\":\"x\",\"private_key\":\"${PRIVATE_KEY}\",\"client_email\":\"ci@ci-dummy.iam.gserviceaccount.com\",\"client_id\":\"x\",\"auth_uri\":\"https://example.com/auth\",\"token_uri\":\"https://example.com/token\"}"
export CACHE_TTL=0
export DISABLE_CLOUD_LOGGING=1

if [ ! -d build/server ]; then
  echo "No build found. Run \`pnpm --filter gs-remix build\` first." >&2
  exit 1
fi

mkdir -p .ci
node e2e/seed.mjs

# Not through pnpm: stopping pnpm would leave the server itself running.
node_modules/.bin/react-router-serve build/server/*/index.js >.ci/server.log 2>&1 &
SERVER_PID=$!
cleanup() { kill "$SERVER_PID" 2>/dev/null || true; wait "$SERVER_PID" 2>/dev/null || true; }
trap cleanup EXIT

for _ in $(seq 1 60); do
  if curl -fs -o /dev/null "$BASE_URL/"; then break; fi
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    echo "Server exited early:" >&2; cat .ci/server.log >&2; exit 1
  fi
  sleep 1
done
curl -fsS -o /dev/null "$BASE_URL/" || { echo "Server did not become ready:" >&2; cat .ci/server.log >&2; exit 1; }

"$@"
