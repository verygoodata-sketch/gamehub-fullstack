# GameHub

Русскоязычный игровой портал: витрина, каталог, поиск, фильтры, скриншоты, мини-обзоры редакции, аккаунт и персональное избранное. Учебный проект для курса по React.

## Архитектура

В самостоятельном режиме браузер обращается из **Vite + React 19 + TypeScript** к **Python FastAPI**. Сервер проверяет Pydantic-модели, хеширует пароли Argon2, подписывает JWT и ограничивает доступ к данным. Обращения к PostgreSQL выполняет небольшой локальный шлюз **Drizzle ORM** на Node.js, принимающий только именованные операции от FastAPI. Для него не нужен запущенный Next.js. Схема: `Vite :5173 → FastAPI :8000 → Drizzle :3001 → PostgreSQL`.

В среде предпросмотра предусмотрен второй способ запуска: Next.js App Router обслуживает ту же SPA, проксирует `/api` в FastAPI и предоставляет тот же шлюз через `/api/internal`. Это требование среды; репозиторий не является полностью свободным от Next.js. Клиентские переходы в обоих режимах выполняет React Router DOM. Оформление — CSS Modules, иконки — Lucide, шрифт — Manrope. Tailwind в интерфейсе не используется.

## Установка

Требования: Node.js 22.12+, npm, Python 3.11 с pip, PostgreSQL 15+ и существующая пустая БД с правом создания таблиц. Команды для Linux/macOS выполняются в корне проекта. Для установки зависимостей нужен интернет, для просмотра готового каталога — нет. При первой установке `npm install` создаёт `package-lock.json`; добавьте его в Git. На последующих чистых установках используйте `npm ci`.

```sh
npm install
python3 -m pip install --target .python -r backend/requirements.txt
cp -n .env.example .env
```

Настройте `.env` (не публикуйте его). Если файл уже есть, дополните его недостающими переменными, не перезаписывая настройки PostgreSQL.

| Переменная | Назначение |
|---|---|
| DATABASE_URL | Строка подключения PostgreSQL, например `postgresql://user:password@127.0.0.1:5432/gamehub` |
| JWT_SECRET | Случайный серверный ключ подписи токена |
| BRIDGE_SECRET | Другой случайный ключ, общий только для FastAPI и шлюза |
| DRIZZLE_URL | `http://127.0.0.1:3001/api/internal` для самостоятельного режима |
| VITE_API_URL | `http://127.0.0.1:8000/api` для Vite; если переменная не задана, Vite проксирует `/api` на FastAPI `127.0.0.1:8000` |
| FRONTEND_ORIGINS | Через запятую без пробелов: `http://localhost:5173,http://127.0.0.1:5173` |

Для **каждого** ключа отдельно выполните `python3 -c 'import secrets; print(secrets.token_hex(32))'` и скопируйте результат в `.env`. Не помещайте секреты в переменные с префиксами VITE_ и NEXT_PUBLIC_.

Примените схему, явно указав TypeScript-конфигурацию, читающую `.env`:

```sh
npx drizzle-kit push --config=drizzle.config.ts
```

### Режим 1. Самостоятельный запуск курса

В трёх отдельных терминалах из корня проекта:

```sh
# 1. Только локальный доступ к БД
node --import tsx backend/gateway.ts
```
```sh
# 2. FastAPI (dotenv читает корневой .env)
PYTHONPATH=.python python3 -m uvicorn backend.main:app --port 8000
```
```sh
# 3. React + Vite
npm run dev
```

Откройте http://localhost:5173. Документация Swagger UI: http://127.0.0.1:8000/docs . Остановите процессы через Ctrl+C. `npm run build` собирает статику Vite в `dist`; на хостинге настройте fallback на `index.html` для вложенных адресов. Для нового домена укажите корректные CORS origins и VITE_API_URL до сборки.

### Режим 2. Оболочка предпросмотра

Этот режим запускается отдельно от основного Vite-режима командами `npm run dev:preview`, `npm run build:preview` и `npm run start:preview`. Команда `npm run dev` всегда относится к Vite, как требуется учебным заданием.

Остановите процессы режима 1, освободите порты 3000 и 8000. После установки зависимостей, настройки ключей и применения схемы запустите `npm run dev:preview`. Откройте http://localhost:3000. Первый запрос к игровому API запускает Uvicorn автоматически с адресом шлюза текущего сервера. Для production-сборки оболочки используйте `npm run build:preview`, затем `npm run start:preview`. Не смешивайте режимы на одном порту FastAPI. Этот вариант рассчитан на постоянный Node-процесс с доступным `python3`, не на serverless.

## Структура

- `src/main.tsx`, `src/App.tsx` — точка входа Vite и маршруты. `src/app` — адаптер предпросмотра и healthcheck.
- `src/screens` — главная, каталог, игра, вход/регистрация, профиль и избранное. `src/components` — Header, Hero, Cards, Like, Loading и Failure. Стили лежат рядом с компонентами.
- `src/api/{client,auth,games,users}.ts` — единый Axios-клиент, перехватчики и методы; `src/types` — типы; `src/hooks/useData.ts` — loading/error/success и повтор запроса.
- `src/store` — Zustand: сессия и независимое избранное. Источник истины для избранного — сервер, не localStorage.
- `backend/main.py` — Pydantic, FastAPI, CORS и JWT; `backend/gateway.ts`, `src/db` — шлюз и схемы Drizzle.
- `backend/games.json` — исходные записи для первичного наполнения БД; `public/g` — локальные WebP. Из-за размера изображения не включаются в исходный архив: восстановите их командой `python3 backend/import.py` (нужны доступ к Steam Store, `curl` и ImageMagick). Скрипт создаёт `public/g`, загружает обложки/баннеры/скриншоты, а также `public/banner.webp` и `public/city.jpg`.

## Страницы и сессия

Публичны `/`, `/games`, `/games/:id`, `/login`, `/register`. Прочие неизвестные адреса показывают страницу 404 внутри SPA. `PrivateRoute` перенаправляет с `/profile` и `/favorites` на `/login`, запоминает адрес и возвращает после успешного входа или регистрации. Клавиша `/` переводит фокус в поиск. Слайды меняются стрелками, индикаторами и свайпом.

Access-токен живёт 4 часа, хранится в sessionStorage текущей вкладки и передаётся как `Authorization: Bearer …`. При перезагрузке клиент запрашивает профиль и избранное. При 401 сессия очищается. Refresh-токена нет. Выход очищает локальную сессию и Zustand, но не отзывает уже выданный JWT на сервере. Не вводите реальные пароли в учебном окружении. Для публичного развёртывания нужны HTTPS, ограничение частоты запросов и защита от XSS; sessionStorage доступен скриптам страницы. Шлюз не предназначен для открытого доступа.

## API

Все пути относительно `/api`. Ответы JSON. Ввод — `Content-Type: application/json`. Внутренний идентификатор пользователя для защищённых операций извлекается из JWT, а не из запроса клиента.

| Метод и путь | Данные | Ответ |
|---|---|---|
| POST /register | name (2–32), email, password (8–128) | 201: `{user,token}` |
| POST /login | email, password | `{user,token}` |
| GET /me | Bearer | `{id,name,email}` |
| GET /games | q, genre, sort: popular/rating/name/recent | массив Game |
| GET /games/{id} | ID игры | Game |
| GET /favorites | Bearer | массив ID |
| POST /favorites | Bearer, `{ "game": 1091500 }` | обновлённый массив ID |
| DELETE /favorites/{id} | Bearer | оставшиеся ID |
| DELETE /favorites | Bearer | `[]` |

```sh
BASE=http://127.0.0.1:8000/api
curl -G "$BASE/games" --data-urlencode 'genre=RPG' --data-urlencode 'sort=rating'
curl "$BASE/games/1091500"
curl -X POST "$BASE/register" -H 'Content-Type: application/json' -d '{"name":"Игрок","email":"player@example.org","password":"Example-Only-321"}'
# Вставьте значение token из ответа без кавычек
read -r TOKEN
curl "$BASE/me" -H "Authorization: Bearer $TOKEN"
curl -X POST "$BASE/favorites" -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"game":1091500}'
curl "$BASE/favorites" -H "Authorization: Bearer $TOKEN"
```

Ошибки: 401 — вход или токен недействителен; 404 — игра не найдена; 409 — адрес занят; 422 — ошибка валидации; 503 — сервис недоступен. В БД `users.email` уникален; `favorites` содержит внешний ключ на `users` и `games` с составным первичным ключом. Игры заполняются при первом запросе с пропуском существующих ID. Изменения исходного JSON не перезаписывают имеющиеся записи.

## Контент и границы проекта

16 игр, 48 скриншотов. Даты относятся к Steam. Источник обложек, скриншотов и части описаний — Steam Store и CDN Steam; страница каждой игры: `https://store.steampowered.com/app/{id}/`. Права на материалы принадлежат их владельцам. `backend/import.py` — загрузка исходных материалов через curl и ImageMagick в `backend/raw.json` и `public/`; запустите её перед первым просмотром, если изображения отсутствуют. Итоговый набор локализован и дополнен редакционными жанрами, мини-обзорами и оценками GameHub, а не пользовательскими голосами. Популярность задаётся порядком подборки, «Недавно добавленные» — обратным порядком импорта. Нет фоновой синхронизации с магазином, пользовательских комментариев или оплаты. Главный баннер — композиция официального арта и созданной для проекта городской панорамы. Для коммерческой публикации проверьте лицензии.

## Проверка

```sh
npm run typecheck
npm run build
npm run build:preview
npx playwright install chromium --only-shell
# При запущенном самостоятельном режиме, в отдельном терминале:
TEST_URL=http://localhost:5173 node tests/portal.mjs
# Либо для работающей оболочки на 3000:
node tests/portal.mjs
```

На Linux могут понадобиться системные библиотеки Chromium (`npx playwright install-deps chromium`). Тест проверяет основные переходы, охрану маршрутов, регистрацию, поиск, избранное, восстановление, выход, вход, 404 и горизонтальное переполнение на шести ширинах. Он создаёт отдельного пользователя с уникальным адресом; запускайте на тестовой БД.
