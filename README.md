# MERCHWORK — маркетплейс мерча и малотиражной одежды

## Технологии

| Слой | Технологии |
|---|---|
| Frontend | React 19, Vite 6, TypeScript 5.7, Tailwind CSS 4, shadcn/ui, Zustand, TanStack Query, React Router v7, Framer Motion |
| Backend | NestJS 11, TypeScript, Prisma ORM |
| База данных | PostgreSQL 17 |
| Кэш | Redis 7 |
| Авторизация | JWT + Refresh Tokens + httpOnly Cookies + bcrypt |
| Инфраструктура | Docker / Podman + compose |

## Требования

| Что нужно | Минимум |
|---|---|
| Node.js | 20+ |
| npm | 10+ |
| Контейнеры | Docker (`docker compose`) или Podman (`podman compose`) |

## Быстрый запуск (с нуля)

1. Откройте терминал в корне проекта (где лежит `package.json`).
2. Убедитесь, что запущен Docker/OrbStack/Colima (или Podman).
3. Выполните:

```bash
npm start
```

Что делает `npm start`:
- ставит зависимости (корень + `backend` + `frontend`);
- создаёт `.env` из `.env.example` (если файла нет);
- поднимает PostgreSQL и Redis;
- применяет Prisma-миграции и сид;
- запускает backend и frontend.

После запуска:
- сайт: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:3000/api/v1](http://localhost:3000/api/v1)
- Swagger: [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

## Основные команды

| Команда | Для чего |
|---|---|
| `npm start` | Полный первый запуск проекта |
| `npm run dev` | Обычная разработка (инфра + backend + frontend) |
| `npm run dev:lenient` | Пытается поднять всё; если инфра не поднялась — запускает только frontend |
| `npm run dev:ui` | Только frontend (без backend и БД) |
| `npm run setup` | Только подготовка окружения (без запуска dev-серверов) |
| `npm run infra:orbstack` | Установка/запуск OrbStack на macOS (через Homebrew) |

Если PostgreSQL и Redis уже подняты локально и совпадают с `.env`, можно запускать без compose:

```bash
MERCHWORK_SKIP_INFRA=1 npm run dev
```

## Тестовые аккаунты

| Роль | Почта | Пароль | PIN |
|---|---|---|---|
| Admin | admin@merchwork.ru | Admin@2026!Secure | 15178 |
| Brand Owner (ZRD) | zrd@merchwork.ru | Brand@2026!Secure | — |
| Customer | user@merchwork.ru | User@2026!Secure | — |

## Тесты

```bash
cd backend && npm test
cd frontend && npm test
```

## Продакшн

```bash
docker compose up -d --build
```

Перед продакшеном замените секреты в `.env` (JWT, пароли БД/Redis, платежные ключи).

## Структура проекта

```text
merchwork/
├── docker-compose.yml
├── .env / .env.example
├── package.json
├── scripts/
│   ├── bootstrap.sh
│   ├── setup.sh
│   ├── start-infra.sh
│   ├── dev-lenient.sh
│   └── install-orbstack-macos.sh
├── backend/
│   ├── src/
│   ├── prisma/
│   └── test/
└── frontend/
    ├── src/
    └── tests/
```

## Безопасность

Детали: `SECURITY_REPORT.md`.
