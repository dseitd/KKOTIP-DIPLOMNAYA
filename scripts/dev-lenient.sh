#!/usr/bin/env bash
# Если инфра не поднялась — только Vite (без API и админки). Для полного стека используйте npm run dev.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if bash scripts/start-infra.sh; then
  exec npm run dev:apps
fi

printf '\n' >&2
printf 'warn: Postgres/Redis не подняты — только Vite. Админка и API не работают.\n' >&2
printf 'warn: Для админки: OrbStack/Docker, затем «npm run dev» или «npm start».\n' >&2
printf '\n' >&2
exec npm run dev:frontend
