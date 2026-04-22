#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

tcp_open() {
  local port="$1"
  if command -v nc >/dev/null 2>&1; then
    nc -z localhost "$port" >/dev/null 2>&1
    return $?
  fi
  bash -c "echo >/dev/tcp/127.0.0.1/$port" >/dev/null 2>&1
}

if tcp_open 5432 && tcp_open 6379; then
  echo "note: Postgres and Redis already reachable on localhost; skipping docker compose." >&2
  exit 0
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "error: docker not found. Install Docker Desktop or start PostgreSQL on port 5432 and Redis on 6379 yourself." >&2
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo "error: docker is not running. Start Docker Desktop and retry." >&2
  exit 1
fi

if docker compose up -d --wait postgres redis 2>/dev/null; then
  exit 0
fi

echo "note: waiting for containers without compose --wait (upgrade Docker Compose for faster startup)" >&2
docker compose up -d postgres redis

for _ in $(seq 1 90); do
  pg_ok=0
  redis_ok=0
  if [ "$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}unknown{{end}}' merchwork-db 2>/dev/null || true)" = "healthy" ]; then
    pg_ok=1
  fi
  if [ "$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}unknown{{end}}' merchwork-redis 2>/dev/null || true)" = "healthy" ]; then
    redis_ok=1
  fi
  if [ "$pg_ok" = "1" ] && [ "$redis_ok" = "1" ]; then
    exit 0
  fi
  sleep 1
done

echo "error: Postgres or Redis did not become healthy in time." >&2
exit 1
