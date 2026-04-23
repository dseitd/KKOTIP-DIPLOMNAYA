#!/usr/bin/env bash
# Поднимает Postgres и Redis через compose (Docker / Finch / Podman), если :5432 и :6379 ещё не слушают сервисы.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [ "${MERCHWORK_SKIP_INFRA:-}" = "1" ]; then
  echo "note: MERCHWORK_SKIP_INFRA=1 — не трогаем compose; БД/Redis должны быть у вас сами." >&2
  exit 0
fi

export PATH="/Applications/OrbStack.app/Contents/MacOS/bin:${HOME}/.rd/bin:${HOME}/.docker/bin:/Applications/Docker.app/Contents/Resources/bin:/usr/local/bin:/opt/homebrew/bin:${PATH:-}"

docker_bin() {
  if command -v docker >/dev/null 2>&1; then
    command -v docker
    return 0
  fi
  for c in \
    "${HOME}/.docker/bin/docker" \
    "${HOME}/.rd/bin/docker" \
    /opt/homebrew/bin/docker \
    /usr/local/bin/docker \
    "/Applications/Docker.app/Contents/Resources/bin/docker" \
    "/Applications/OrbStack.app/Contents/MacOS/bin/docker"; do
    if [ -n "${c:-}" ] && [ -x "$c" ]; then
      echo "$c"
      return 0
    fi
  done
  return 1
}

try_start_colima() {
  command -v colima >/dev/null 2>&1 || return 0
  if colima status 2>/dev/null | grep -qi running; then
    return 0
  fi
  echo "note: Colima найден, но не запущен — выполняю colima start (может занять до минуты)..." >&2
  colima start --cpu 2 --memory 4 2>/dev/null || colima start 2>/dev/null || true
  for _ in $(seq 1 45); do
    colima status 2>/dev/null | grep -qi running && return 0
    sleep 2
  done
}

warm_finch_vm() {
  command -v finch >/dev/null 2>&1 || return 0
  if finch compose version >/dev/null 2>&1; then
    return 0
  fi
  echo "note: Finch найден, но VM не готова — пробуем finch vm start..." >&2
  finch vm start 2>/dev/null || true
  for _ in $(seq 1 40); do
    finch compose version >/dev/null 2>&1 && return 0
    sleep 2
  done
}

warm_podman_machine() {
  command -v podman >/dev/null 2>&1 || return 0
  if podman info >/dev/null 2>&1; then
    return 0
  fi
  podman machine list >/dev/null 2>&1 || return 0
  echo "note: Podman без работающего сокета — пробуем podman machine start..." >&2
  podman machine start 2>/dev/null || true
  for _ in $(seq 1 35); do
    podman info >/dev/null 2>&1 && return 0
    sleep 2
  done
}

# ENGINE_TYPE: docker | docker_legacy | finch | podman
select_engine() {
  ENGINE_BIN=""
  ENGINE_TYPE=""

  local d
  if d="$(docker_bin 2>/dev/null)"; then
    if "$d" info >/dev/null 2>&1; then
      if "$d" compose version >/dev/null 2>&1; then
        ENGINE_BIN="$d"
        ENGINE_TYPE=docker
        return 0
      fi
      if command -v docker-compose >/dev/null 2>&1; then
        ENGINE_BIN="$d"
        ENGINE_TYPE=docker_legacy
        return 0
      fi
    fi
  fi

  if command -v finch >/dev/null 2>&1 && finch compose version >/dev/null 2>&1; then
    ENGINE_BIN=finch
    ENGINE_TYPE=finch
    return 0
  fi

  if command -v podman >/dev/null 2>&1 && podman info >/dev/null 2>&1; then
    if podman compose version >/dev/null 2>&1; then
      ENGINE_BIN=podman
      ENGINE_TYPE=podman
      return 0
    fi
  fi

  return 1
}

dcompose() {
  case "${ENGINE_TYPE:-}" in
    docker) "$ENGINE_BIN" compose "$@" ;;
    docker_legacy) docker-compose "$@" ;;
    finch) finch compose "$@" ;;
    podman) podman compose "$@" ;;
    *)
      echo "error: внутренняя ошибка: ENGINE_TYPE не задан." >&2
      return 1
      ;;
  esac
}

tcp_open() {
  local port="$1"
  if command -v nc >/dev/null 2>&1; then
    nc -z localhost "$port" >/dev/null 2>&1
    return $?
  fi
  bash -c "echo >/dev/tcp/127.0.0.1/$port" >/dev/null 2>&1
}

if tcp_open 5432 && tcp_open 6379; then
  echo "note: Postgres и Redis уже доступны на localhost — compose не запускаем." >&2
  exit 0
fi

try_start_colima
warm_finch_vm
warm_podman_machine

if ! select_engine; then
  echo "error: не найден рабочий Docker (compose), Finch или Podman (compose)." >&2
  if [[ "$(uname -s)" = "Darwin" ]] && command -v brew >/dev/null 2>&1; then
    echo "hint: macOS + Homebrew — из корня проекта: npm run infra:orbstack  затем npm start" >&2
  else
    echo "hint: macOS — brew install --cask orbstack и откройте приложение; или: brew install colima docker && colima start" >&2
  fi
  echo "hint: либо поднимите Postgres :5432 и Redis :6379 сами (как в .env.example)." >&2
  exit 1
fi

if dcompose up -d --wait postgres redis 2>/dev/null; then
  exit 0
fi

echo "note: ждём контейнеры без compose --wait (обновите Docker Compose для быстрого старта)" >&2
dcompose up -d postgres redis

for _ in $(seq 1 90); do
  pg_ok=0
  redis_ok=0
  if [ "$("$ENGINE_BIN" inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}unknown{{end}}' merchwork-db 2>/dev/null || true)" = "healthy" ]; then
    pg_ok=1
  fi
  if [ "$("$ENGINE_BIN" inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}unknown{{end}}' merchwork-redis 2>/dev/null || true)" = "healthy" ]; then
    redis_ok=1
  fi
  if [ "$pg_ok" = "1" ] && [ "$redis_ok" = "1" ]; then
    exit 0
  fi
  sleep 1
done

echo "error: Postgres или Redis не стали healthy за отведённое время." >&2
exit 1
