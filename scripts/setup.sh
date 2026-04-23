#!/usr/bin/env bash
# Установка зависимостей, .env, инфраструктура, миграции и сид (без запуска приложений).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> npm install (корень, backend, frontend)"
npm install
(cd backend && npm install)
(cd frontend && npm install)

if [ ! -f .env ]; then
  echo "==> копирую .env.example → .env"
  cp .env.example .env
else
  echo "==> .env уже есть — не перезаписываю"
fi

# Legacy cleanup: old backend/.env may contain stale credentials (e.g. merchhub) and break backend startup.
if [ -f backend/.env ]; then
  echo "==> удаляю legacy backend/.env (используем только корневой .env)"
  rm -f backend/.env
fi

echo "==> Postgres + Redis"
bash scripts/start-infra.sh

echo "==> Prisma: generate, migrate deploy, seed"
set -a
# shellcheck disable=1091
. "$ROOT/.env"
set +a
cd "$ROOT/backend"
npx prisma generate
npx prisma migrate deploy
npx prisma db seed

echo "==> setup готов. Запуск: npm run dev   или после полного цикла уже запущен dev:apps через npm start"
