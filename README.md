# MERCHWORK — Маркетплейс мерча и малотиражной одежды

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite 6 + TypeScript 5.7 + Tailwind CSS 4 + shadcn/ui + Zustand + TanStack Query + React Router v7 + Framer Motion |
| Backend | NestJS 11 + TypeScript + Prisma ORM |
| Database | PostgreSQL 17 |
| Cache | Redis 7 |
| Auth | JWT + Refresh Tokens (rotation) + httpOnly Cookies + bcrypt |
| Infra | Docker + docker-compose |

## Quick Start

### 1. Start infrastructure

```bash
docker-compose up -d postgres redis
```

### 2. Backend

```bash
cd backend
cp ../.env.example ../.env  # edit secrets for production
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Open in browser

- Frontend: http://localhost:5173
- API: http://localhost:3000/api/v1
- API Docs (Swagger): http://localhost:3000/api/docs

### Быстрый старт (одна команда, изменения без перезагрузки)

Из корня проекта после `npm install` в backend и frontend:

```bash
npm run dev
```

Запустятся и backend, и frontend. Изменения в коде применяются сразу:
- **Frontend:** Vite HMR — правки в React/CSS подхватываются в браузере без перезагрузки страницы.
- **Backend:** Nest в режиме `--watch` — при сохранении файлов сервер перезапускается сам.
Перезагружать компьютер или вручную перезапускать процессы не нужно.

### Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@merchwork.ru | Admin@2026!Secure |
| Brand Owner (KUOK) | brand@merchwork.ru | Brand@2026!Secure |
| Brand Owner (ZRD) | zrd@merchwork.ru | Brand@2026!Secure |
| Brand Owner (Casher) | casher@merchwork.ru | Brand@2026!Secure |
| Brand Owner (Torch) | torch@merchwork.ru | Brand@2026!Secure |
| Customer | user@merchwork.ru | User@2026!Secure |

## Running Tests

```bash
# Backend
cd backend && npm test

# Frontend
cd frontend && npm test
```

## Production Deploy

```bash
docker-compose up -d --build
```

## Project Structure

```
merchwork/
├── docker-compose.yml
├── .env / .env.example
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
│   │       ├── cart/                   # Shopping cart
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
└── scripts/
```

## Security Measures (OWASP Top 10 Compliance)

See SECURITY_REPORT.md for full details.
