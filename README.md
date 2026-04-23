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

| Роль | Почта | Пароль |
|---|---|---|
| Admin | admin@merchwork.ru | Admin@2026!Secure |
| Brand Owner (ZRD) | zrd@merchwork.ru | Brand@2026!Secure |
| Customer | user@merchwork.ru | User@2026!Secure |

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
│   ├── bootstrap.sh                 # первый полный запуск (setup + dev)
│   ├── setup.sh                     # установка зависимостей, миграции, seed
│   ├── start-infra.sh               # запуск Postgres/Redis
│   ├── dev-lenient.sh               # fallback: только frontend, если инфра не поднялась
│   └── install-orbstack-macos.sh    # helper для macOS
├── backend/
│   ├── src/
│   │   ├── main.ts                  # entrypoint + CORS + Helmet + Swagger
│   │   ├── app.module.ts            # корневой модуль
│   │   ├── prisma/                  # Prisma service/module
│   │   ├── config/                  # Redis module и конфиг
│   │   ├── common/
│   │   │   ├── guards/              # JWT / roles guards
│   │   │   ├── interceptors/        # audit interceptor
│   │   │   ├── filters/             # exception filters
│   │   │   ├── pipes/               # validation / sanitize pipes
│   │   │   ├── decorators/          # @Public, @Roles, @CurrentUser
│   │   │   └── constants/           # общие константы
│   │   └── modules/
│   │       ├── auth/
│   │       ├── users/
│   │       ├── brands/
│   │       ├── products/
│   │       ├── orders/
│   │       ├── cart/
│   │       ├── payments/
│   │       ├── pages/
│   │       ├── upload/
│   │       ├── media/
│   │       ├── discounts/
│   │       ├── reviews/
│   │       ├── wishlist/
│   │       ├── analytics/
│   │       ├── stats/
│   │       ├── support/
│   │       ├── admin/
│   │       └── audit/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── migrations/
│   └── test/                        # unit / integration
└── frontend/
    ├── src/
    │   ├── main.tsx                 # app bootstrap + router
    │   ├── layouts/                 # layout-обертки (в т.ч. admin)
    │   ├── pages/                   # страницы маршрутов
    │   ├── components/
    │   │   ├── ui/                  # базовые UI-компоненты
    │   │   ├── layout/              # header/footer/nav
    │   │   ├── dashboard/           # компоненты личного кабинета/админки
    │   │   ├── catalog/             # карточки товаров, фильтры
    │   │   └── editor/              # page-builder UI
    │   ├── stores/                  # Zustand stores
    │   ├── hooks/                   # react hooks
    │   ├── lib/                     # api client, utils
    │   ├── types/                   # типы и интерфейсы
    │   └── styles/                  # глобальные стили
    └── tests/
```

## Безопасность

В проекте реализованы базовые меры защиты для веб-приложения и API:

- аутентификация на JWT + refresh token rotation;
- хранение refresh-токенов в `httpOnly` cookies;
- хеширование паролей через `bcrypt`;
- ограничение частоты запросов (rate limiting / throttling);
- защитные HTTP-заголовки через `helmet`;
- централизованная валидация входных данных и обработка ошибок;
- аудит ключевых действий пользователей и администраторов.

Подробный аудит, соответствие OWASP Top 10 и рекомендации по усилению продакшн-конфигурации смотрите в `SECURITY_REPORT.md`.
