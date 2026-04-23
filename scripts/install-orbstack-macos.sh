#!/usr/bin/env bash
# Устанавливает OrbStack через Homebrew и открывает приложение (нужен для docker compose в этом проекте).
set -euo pipefail

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "error: этот скрипт только для macOS." >&2
  exit 1
fi

if ! command -v brew >/dev/null 2>&1; then
  echo "error: Homebrew не найден. Установите: https://brew.sh" >&2
  exit 1
fi

if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  echo "note: Docker уже отвечает — OrbStack не обязателен. Запустите: npm start" >&2
  exit 0
fi

echo "==> Устанавливаю cask orbstack (может запросить пароль администратора)..."
if brew list --cask orbstack >/dev/null 2>&1; then
  echo "==> OrbStack уже установлен."
else
  brew install --cask orbstack
fi

echo "==> Открываю OrbStack — дождитесь статуса «Running», затем в корне проекта: npm start"
open -a OrbStack 2>/dev/null || open -a "OrbStack" 2>/dev/null || true
