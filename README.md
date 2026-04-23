# MERCHWORK — Маркетплейс мерча и малотиражной одежды

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite 6 + TypeScript 5.7 + Tailwind CSS 4 + shadcn/ui + Zustand + TanStack Query + React Router v7 + Framer Motion |
| Backend | NestJS 11 + TypeScript + Prisma ORM |
| Database | PostgreSQL 17 |
| Cache | Redis 7 |
| Auth | JWT + Refresh Tokens (rotation) + httpOnly Cookies + bcrypt |
| Infra | Docker / Podman + compose (Postgres 17, Redis 7) |

## Требования

- **Node.js** 20+ и **npm** (рекомендуется LTS).
- **Docker** (`docker compose`) или **Podman** (`podman compose`) с запущенным движком (Docker Desktop, **OrbStack**, Rancher, Colima и т.д.). Скрипт `scripts/start-infra.sh` дополняет `PATH` типичными путями macOS и, если Docker недоступен, пробует Podman.
- Либо уже запущенные **PostgreSQL на порту 5432** и **Redis на 6379** с теми же учётными данными, что в `.env.example` (тогда контейнеры не поднимаются).

## Команды npm (кратко)

| Команда | Назначение |
|--------|------------|
| `npm start` | Первый запуск: зависимости, `.env`, Postgres/Redis, миграции, сид, backend + frontend |
| `npm run dev` | Обычная разработка: инфра при необходимости, backend + frontend |
| `npm run dev:lenient` | Пробует полный стек; если compose не удался — только Vite (без API) |
| `npm run dev:ui` | Только фронт (Vite), без Docker и без backend |
| `npm run setup` | Только подготовка окружения без запуска серверов |
| `npm run infra:orbstack` | macOS + Homebrew: установка/открытие OrbStack для Docker |

Своя Postgres и Redis уже на **localhost:5432** и **:6379** с учётом `.env`: **`MERCHWORK_SKIP_INFRA=1 npm run dev`** (compose не трогаем).

### Частые ошибки в терминале

| Симптом | Что делать |
|--------|------------|
| `cd: no such file or directory: merchwork` | Вы уже внутри папки проекта (в приглашении видно `merchwork`). **Не вводите** `cd merchwork`. Убедитесь, что между командами есть **Enter**: не должно получаться `cd merchworknpm start` в одной строке. |
| Нет Docker / ошибка про compose | На **macOS с Homebrew**: из корня репозитория **`npm run infra:orbstack`** (поставит cask, откроет приложение), дождитесь **Running**, затем **`npm start`**. Вручную: [OrbStack](https://orbstack.dev) или `brew install colima docker` и `colima start`. Либо свои Postgres :5432 и Redis :6379 по `.env.example`. |
| `no such file or directory: Fusion.app/...` и похожее в `PATH` | В `~/.zshrc` / `~/.zprofile` исправьте **PATH**: каждый путь должен начинаться с `/` (часто ломают старые установщики VMware и др.). Проверка: `echo $PATH` |
| Ошибка Prisma `credentials for `merchhub` are not valid` | Обычно в shell остался старый `export DATABASE_URL=...merchhub...` или legacy `backend/.env`. Выполните `unset DATABASE_URL REDIS_URL`, удалите `backend/.env` (если есть) и перезапустите `npm start` / `npm run dev`. |

### Только подготовка окружения (без серверов)

Например, для CI или если хотите потом запустить процессы вручную:

```bash
npm run setup
```

### Ручной пошаговый вариант

Если нужен полный контроль:

```bash
# 1. Инфраструктура
docker compose up -d postgres redis

# 2. Переменные окружения
cp .env.example .env

# 3. Зависимости
npm install && (cd backend && npm install) && (cd frontend && npm install)

# 4. База и сиды (из корня, с загрузкой .env для Prisma)
set -a && source .env && set +a
cd backend && npx prisma generate && npx prisma migrate deploy && npx prisma db seed && cd ..

# 5. Разработка
npm run dev
```

Для **новых миграций** в процессе разработки по-прежнему используйте в `backend/`:

```bash
npx prisma migrate dev --name описание_изменения
```

## Тестовые данные

| Роль | Почта | Пароль |
|------|-------|--------|
| Admin | admin@merchwork.ru | Admin@2026!Secure |
| Brand Owner (ZRD) | zrd@merchwork.ru | Brand@2026!Secure |
| Customer | user@merchwork.ru | User@2026!Secure |

## Запуск тестов

```bash
cd backend && npm test
cd frontend && npm test
```

## Продакшн деплой

```bash
docker compose up -d --build
```

Перед продакшеном задайте в `.env` надёжные секреты (JWT, пароли БД/Redis, ключи Stripe/YooKassa и т.д.); значения из `.env.example` только для локальной разработки.

## Структура проекта

```
merchwork/
├── docker-compose.yml
├── .env / .env.example
├── package.json              # npm start, npm run dev, scripts/
├── scripts/
│   ├── bootstrap.sh          # вызывается из npm start
│   ├── setup.sh              # npm run setup
│   └── start-infra.sh        # npm run dev:infra
├── backend/
│   ├── src/
│   │   ├── main.ts                    # Entry point + Helmet + CORS + CSP
│   │   ├── app.module.ts              # Root module + ThrottlerGuard
│   │   ├── prisma/                    # Prisma service + schema
│   │   ├── config/                    # Redis module
│   │   ├── common/
│   │   │   ├── guards/                # JWT auth + Roles guards
│   │   │   ├── interceptors/          # Audit logging
│   │   │   ├── filters/               # Global exception filter
│   │   │   ├── pipes/                 # Input sanitization
│   │   │   └── decorators/            # @Public, @Roles, @CurrentUser
│   │   └── modules/
│   │       ├── auth/                  # JWT + refresh token rotation
│   │       ├── users/                 # User profile
│   │       ├── brands/                # Brand CRUD
│   │       ├── products/              # Product catalog
│   │       ├── orders/                # Order management
│   │       ├── cart/                  # Shopping cart
│   │       ├── payments/              # Stripe + YooKassa
│   │       ├── pages/                 # Dynamic page builder API
│   │       ├── upload/                # Image upload + sharp + virus scan
│   │       ├── admin/                 # Admin dashboard
│   │       └── audit/                 # Audit log module
│   └── test/                          # Unit + integration tests
├── frontend/
│   ├── src/
│   │   ├── main.tsx                   # Router + QueryClient
│   │   ├── components/
│   │   │   ├── ui/                    # shadcn/ui components
│   │   │   ├── layout/                # Header + Footer + Layout
│   │   │   ├── catalog/               # ProductCard
│   │   │   └── editor/                # Drag-and-drop page builder
│   │   ├── pages/                     # All route pages
│   │   ├── stores/                    # Zustand (auth, cart)
│   │   ├── hooks/
│   │   ├── lib/                       # API client, utils
│   │   ├── types/                     # TypeScript types
│   │   └── styles/                    # Tailwind globals
│   └── tests/
```

## Security Measures (OWASP Top 10 Compliance)

See SECURITY_REPORT.md for full details.

## Запуск с нуля (только что скачали или склонировали)


1. **Получите код:** склонируйте репозиторий (`git clone <url> <папка>`) **или** скачайте ZIP с GitHub/GitLab и распакуйте. Дальше все команды выполняются **из корня проекта** — там, где лежат `README.md` и `package.json`.
2. **Поставьте [Node.js](https://nodejs.org/) 20+** (вместе с `npm`). На macOS для шага 4 удобен ещё **[Homebrew](https://brew.sh)**.
3. **Откройте терминал** и перейдите в корень: `cd /путь/к/распакованной-папке`. Имя каталога может быть любым. Если приглашение терминала уже показывает, что вы **внутри** проекта, не делайте лишний `cd` во вложенную папку с тем же именем.
4. **Подготовьте Docker (или аналог)** — без него не поднимутся Postgres и Redis, а **`npm start`** остановится на ошибке compose.  
   - **macOS + Homebrew**, если Docker ещё не установлен: из корня проекта выполните **`npm run infra:orbstack`**, в открывшемся OrbStack дождитесь **Running**, затем переходите к шагу 5.  
   - Если у вас уже есть **Docker Desktop**, **OrbStack**, **Colima** и т.п. — просто **запустите приложение** движка контейнеров.
5. **Первый запуск всего стека** — из корня репозитория одна команда:
   ```bash
   npm start
   ```
   Она установит зависимости в корне, в `backend/` и `frontend/`, при необходимости создаст **`.env`** из **`.env.example`**, поднимет Postgres и Redis, выполнит миграции Prisma и сид, затем запустит **backend** и **frontend** в режиме разработки.
6. **Откройте в браузере:** сайт — [http://localhost:5173](http://localhost:5173), Swagger — [http://localhost:3000/api/docs](http://localhost:3000/api/docs). Логины для админки и тестовых ролей — в разделе **[Тестовые данные](#тестовые-данные)** ниже.
7. **В следующий раз** (когда репозиторий уже настроен) достаточно из корня:
   ```bash
   npm run dev
   ```
   Снова поднимется инфраструктура при необходимости и запустятся backend и frontend **без** полного цикла установки и сидов.

**Только вёрстка, без БД и API** (удобно править UI, админка не работает): `npm run dev:ui`.

На **Windows** используйте **WSL2** или Git Bash; нативный `cmd` без доработок не подойдёт.
