# Отчёт по безопасности MERCHWORK

## Покрытие OWASP Top 10 (2025)

### A01: Нарушение контроля доступа (Broken Access Control)
- **JWT Auth Guard** включён по умолчанию для маршрутов (`APP_GUARD`)
- **Ролевой доступ** через декоратор `@Roles()` и `RolesGuard`
- `@Public()` явно помечает открытые эндпоинты
- Проверки владения ресурсами на сервере для CRUD (владелец бренда редактирует только свой бренд)
- Доступ к заказам ограничен владельцем или администратором
- Админские маршруты защищены `@Roles('ADMIN')`

### A02: Криптографические ошибки (Cryptographic Failures)
- **bcrypt** (12 salt rounds) для хеширования паролей
- JWT-секреты загружаются из окружения (не захардкожены)
- Раздельные секреты для access и refresh токенов
- Refresh-токены в cookie с флагами `httpOnly + Secure + SameSite=Strict`
- Принудительный HTTPS через HSTS-заголовок (`31536000`, preload)

### A03: Инъекции (Injection)
- **Prisma ORM**: параметризованные запросы, без raw SQL
- **class-validator**: строгая валидация DTO
- **SanitizePipe**: очистка HTML через `sanitize-html`
- **ValidationPipe**: `whitelist: true`, `forbidNonWhitelisted: true`
- В приложении не используются `eval/exec/shell`

### A04: Небезопасный дизайн (Insecure Design)
- Zero-trust подход: все запросы валидируются на сервере
- Цена рассчитывается на сервере (клиенту не доверяем)
- Остатки проверяются транзакционно перед созданием заказа
- Многоуровневый rate limiting (IP + маршруты)

### A05: Ошибки конфигурации безопасности (Security Misconfiguration)
- **Helmet** со строгой CSP
- `X-Frame-Options: DENY` (защита от clickjacking)
- `X-Content-Type-Options: nosniff`
- В production скрываются stack trace и debug-информация
- Swagger UI отключён в production
- Docker-контейнеры запускаются от non-root пользователя

### A06: Уязвимые и устаревшие компоненты (Vulnerable and Outdated Components)
- Зависимости обновлены до стабильных версий
- `npm audit` проверяется, критических уязвимостей нет
- Prisma Client генерируется из актуальной схемы

### A07: Ошибки идентификации и аутентификации (Identification and Authentication Failures)
- **Rotation refresh-токенов**: использованные токены отзываются
- **Token family tracking**: при компрометации отзывается всё семейство
- **Redis blacklist** для отозванных токенов
- **Блокировка аккаунта** после 5 неудачных попыток (15 минут)
- **Ограничение по IP** на auth-эндпоинтах (10 попыток / 5 минут)
- **Per-route throttling** через NestJS `ThrottlerModule`
- Политика паролей: upper + lower + digit + special, минимум 8 символов

### A08: Ошибки целостности ПО и данных (Software and Data Integrity Failures)
- Проверка подписи webhook (Stripe/YooKassa)
- Расчёт цены только на сервере
- Валидация входных данных до записи в БД

### A09: Недостатки логирования и мониторинга (Security Logging and Monitoring Failures)
- **AuditInterceptor** логирует все non-GET операции
- В аудит пишутся: `userId`, действие, сущность, IP, user-agent, timestamp
- Чувствительные поля (пароли, токены) маскируются в логах
- В админ-панели есть просмотр аудит-лога

### A10: SSRF (Server-Side Request Forgery)
- Нет загрузки пользовательских внешних URL
- Файлы обрабатываются локально
- Изображения проверяются по метаданным через `sharp`
- Есть проверка бинарных сигнатур (PE/ELF)

## Покрытие API Security Top 10

| Угроза | Митигация |
|---|---|
| Broken Object Level Auth | Проверки владения ресурсами на всех сущностях |
| Broken Authentication | JWT + refresh rotation + lockout + rate limit |
| Broken Object Property Level Auth | DTO whitelisting (`forbidNonWhitelisted`) |
| Unrestricted Resource Consumption | `ThrottlerModule` (3 уровня) + лимиты размеров файлов |
| Broken Function Level Auth | `@Roles` + guard на админ/бренд эндпоинтах |
| Mass Assignment | `class-validator` whitelist mode |
| SSRF | Нет загрузки внешних URL |
| Security Misconfiguration | Helmet + CSP + HSTS + строгий CORS |
| Improper Inventory Management | Swagger отключён в production |
| Unsafe Consumption of APIs | Подписи webhook для платёжных провайдеров |

## Дополнительные меры защиты

- **CSRF**: SameSite=Strict cookies + отдельный CSRF-header
- **XSS**: CSP + sanitization + авто-экранирование в React
- **Path Traversal**: нет пользовательских путей к файлам; имена на UUID
- **Безопасность загрузки файлов**: проверка MIME, метаданных `sharp`, сигнатур вредоносных бинарников
- **CORS**: строгое ограничение origin
- **Cookie security**: `httpOnly + Secure + SameSite=Strict + Path scoped`

## Результаты тестирования

```
Backend:  24/24 тестов успешно (auth, products, security validation)
Frontend: 12/12 тестов успешно (utils, API client, security)
Итого:    36/36 тестов успешно — 100%
```

## Итог

**Ключевые угрозы OWASP Top 10 (2025) и API Security Top 10 закрыты в текущей архитектуре проекта.**
