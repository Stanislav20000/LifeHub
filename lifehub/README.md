# LifeHub · Персональный центр управления жизнью

Стартовая полнофункциональная **основа** персонального приложения. Интерфейс: русский язык, светлая/тёмная тема, адаптивная боковая навигация. 9 разделов: бюджет, привычки, задачи, календарь, цели, аналитика, здоровье, дневник и заметки.

## Что реально реализовано

- Регистрация, вход, выход; bcrypt-хеши паролей; подписанная HttpOnly-cookie с 7-дневным сроком; проверка принадлежности записей пользователю.
- PostgreSQL с моделями User и Record; разделы задаются enum, сохранение/редактирование/удаление записей по API; суммы через Decimal.
- Интерфейс всех разделов, формы CRUD, отметки выполнения, фильтр по тексту, показатели главной, графики доходов/расходов за неделю, круговая диаграмма категорий, экспорт своих записей в JSON.
- PWA manifest, иконка, service worker для статических ресурсов. Запрос разрешения на **локальные** уведомления по нажатию на колокольчик (демонстрационное уведомление).
- Docker Compose для PostgreSQL и опционально приложения; команды локального запуска.

## Ограничения версии 0.1

Эта поставка — **MVP-фундамент расширенной версии**, не готовое production-приложение. Каждый раздел использует единую гибкую модель Record, пока без специализированных моделей планов привычек/повторений/финансовых счетов. Прогресс завершён по отметке completed; графики финансов строятся по введённым операциям. Календарь отображает список событий, а не полноценный интерактивный month-grid. Аналитика отражает доходы/расходы и агрегаты. Нет импорта банковских данных, offline-синхронизации, push-уведомлений от сервера, запланированных напоминаний, вложений и интеграций с устройствами здоровья. Для публичной эксплуатации нужны ограничение частоты запросов, подтверждение почты, механизм восстановления пароля, CSRF/security review, резервные копии и отдельное production-конфигурирование.

## Запуск локально (Windows/macOS/Linux)

Установите **Node.js 22+** и Docker Desktop / Docker Engine.

```bash
cp .env.example .env
```

На Windows PowerShell: `Copy-Item .env.example .env`.

Измените `AUTH_SECRET` на случайную строку длиной не менее 32 символов. Например, сгенерируйте её командой `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

```bash
docker compose up -d postgres
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Откройте **http://localhost:3000**, зарегистрируйтесь и добавляйте записи. Данные хранятся в PostgreSQL, а не в localStorage. LocalStorage используется только для сохранения темы интерфейса.

## Запуск в Docker

После создания `.env` выполните:

```bash
docker compose --profile full up --build -d
```

Убедитесь, что БД и приложение работают: `docker compose --profile full ps`. URL: `http://localhost:3000`.

Если поменяли пароль БД, установите `POSTGRES_PASSWORD` в `.env` и синхронизируйте пароль в `DATABASE_URL` для локального запуска. Не меняйте пароль существующего PostgreSQL тома без отдельной процедуры.

## Публикация

**Вариант A: Vercel + managed PostgreSQL**
1. Загрузите код в приватный Git-репозиторий.
2. Подключите его к Vercel как Next.js-проект. В environment variables установите защищённые `DATABASE_URL` и `AUTH_SECRET`.
3. Примените схему БД отдельно: `npx prisma db push` из доверенного окружения с production connection string; для production рекомендуются версионируемые миграции `prisma migrate deploy` вместо `db push`.
4. Соберите проект (`npm run build`) и опубликуйте. HTTPS обязателен для PWA/браузерных уведомлений.

**Вариант B: собственный сервер с Docker**
1. Разместите проект на сервере и установите Docker Compose.
2. Настройте сильные секреты, закрытую БД, reverse proxy (например, Caddy) с HTTPS и защищённый домен.
3. Выполните `docker compose --profile full up --build -d`.
4. Настройте резервные копии и мониторинг. Для публичного доступа не публикуйте PostgreSQL наружу.

## Структура

```text
lifehub/
  prisma/schema.prisma               # Схема PostgreSQL
  src/app/page.tsx                   # Основная страница
  src/components/Dashboard.tsx       # UI, темы, формы, графики
  src/app/globals.css                # Стили + адаптивность
  src/app/api/auth/*                 # Register/login/logout/me
  src/app/api/records/*              # GET, POST, PATCH, DELETE
  src/app/api/stats/route.ts         # Агрегированная статистика
  src/lib/auth.ts                    # JWT-сессии и cookies
  src/lib/prisma.ts                  # Prisma клиент
  public/manifest.webmanifest        # PWA
  public/sw.js                       # Service worker
  docker-compose.yml                 # PostgreSQL + app
  Dockerfile                         # Контейнер приложения
  .env.example                       # Шаблон переменных
```

## API

- `POST /api/auth/register` `{name,email,password}`
- `POST /api/auth/login` `{email,password}`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/records?section=TASKS`
- `POST /api/records` `{section,title,amount?,category?,description?,date?,completed?,target?,unit?}`
- `PATCH /api/records/:id` частичное обновление
- `DELETE /api/records/:id`
- `GET /api/stats`

Все CRUD-маршруты требуют пользовательскую сессию; записи другого пользователя не доступны. Возможные значения section: `BUDGET`, `HABITS`, `TASKS`, `CALENDAR`, `GOALS`, `HEALTH`, `JOURNAL`, `NOTES`.

## Следующий этап

Специализированные таблицы транзакций/счетов/ежедневных отметок привычек, дневные события календаря, напоминания с Web Push VAPID, offline queue+sync, отчёты с периодами, вложения, email verification и rate limits, тесты и CI.
