#!/usr/bin/env bash
# Первый запуск на новой машине: setup + backend + frontend в watch-режиме.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

bash scripts/setup.sh
exec npm run dev:apps
