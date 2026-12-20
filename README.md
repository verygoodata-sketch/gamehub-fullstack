# 🎮 GameHub

**GameHub** — русскоязычный игровой портал с каталогом видеоигр, поиском, фильтрацией, страницами игр, пользовательскими аккаунтами и системой избранного.

Проект создан с использованием React, TypeScript, FastAPI и PostgreSQL.

## ✨ Возможности

- 🎮 Каталог видеоигр с обложками и подробной информацией.
- 🔎 Поиск игр по названию.
- 🏷️ Фильтрация и сортировка каталога.
- 📖 Отдельные страницы игр с описаниями, изображениями и характеристиками.
- ⭐ Пользовательские оценки и редакционные обзоры.
- 👤 Регистрация и авторизация пользователей.
- 🔐 JWT-аутентификация.
- ❤️ Добавление и удаление игр из избранного.
- 👤 Личный кабинет пользователя.
- 📱 Адаптивный интерфейс для компьютеров, планшетов и смартфонов.

## 🛠️ Технологический стек

### Frontend
- React 19
- TypeScript
- Vite
- React Router
- Zustand
- Axios
- SCSS

### Backend
- Python 3.13
- FastAPI
- Pydantic
- Uvicorn
- JWT
- HTTPX

### Database
- PostgreSQL
- Drizzle ORM
- Node.js
- TypeScript

## 📁 Структура проекта

```text
gamehub-fullstack/
├── backend/
│   ├── main.py
│   ├── gateway.ts
│   ├── import.py
│   ├── games.json
│   └── requirements.txt
│
├── public/
│   ├── g/
│   ├── banner.webp
│   └── city.jpg
│
├── src/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── screens/
│   ├── store/
│   ├── types/
│   └── ...
│
├── tests/
├── .env.example
├── .gitignore
├── drizzle.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## ⚙️ Требования

Перед запуском установите:

- [Node.js](https://nodejs.org/) — актуальная LTS-версия.
- [Python 3.13](https://www.python.org/downloads/).
- [PostgreSQL](https://www.postgresql.org/download/).
- npm (устанавливается вместе с Node.js).

## 🚀 Установка и запуск

### 1. Клонирование проекта

```bash
git clone https://github.com/verygoodata-sketch/gamehub-fullstack.git
cd gamehub-fullstack
```

### 2. Установка зависимостей Frontend и Gateway

```bash
npm install
```

### 3. Настройка Python-окружения

Windows PowerShell:

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
```

### 4. Настройка переменных окружения

Создайте файл `.env` на основе `.env.example`:

```powershell
Copy-Item .env.example .env
```

Заполните переменные:

| Переменная | Назначение |
|---|---|
| `DATABASE_URL` | Строка подключения к PostgreSQL |
| `JWT_SECRET` | Секрет для JWT-токенов |
| `BRIDGE_SECRET` | Секрет взаимодействия FastAPI и Gateway |
| `DRIZZLE_URL` | Адрес внутреннего API Gateway |
| `FRONTEND_ORIGINS` | Разрешённые адреса Frontend |
| `VITE_API_URL` | Адрес Backend API |

Для `JWT_SECRET` и `BRIDGE_SECRET` используйте разные случайные секреты длиной не менее 32 символов.

**Важно:** не публикуйте `.env` и не передавайте реальные пароли или секреты в GitHub.

### 5. Настройка PostgreSQL

Создайте базу данных `gamehub` в PostgreSQL.

Убедитесь, что параметры подключения в `DATABASE_URL` соответствуют вашей конфигурации PostgreSQL.

Пример:

```env
DATABASE_URL=postgresql://user:password@127.0.0.1:5432/gamehub
```

### 6. Создание таблиц базы данных

Из корневой папки проекта выполните:

```bash
npx drizzle-kit push
```

Drizzle ORM применит схему базы данных.

## ▶️ Запуск проекта

Для локальной разработки необходимо запустить три процесса в отдельных терминалах.

**Терминал №1 — Backend (FastAPI):**

Из корневой папки проекта:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```

Backend будет доступен по адресу:

`http://127.0.0.1:8000`

Документация API:

`http://127.0.0.1:8000/docs`

**Терминал №2 — Database Gateway:**

```powershell
npx.cmd tsx backend/gateway.ts
```

Gateway работает на:

`http://127.0.0.1:3001`

**Терминал №3 — Frontend:**

```bash
npm run dev
```

Откройте в браузере:

`http://localhost:5173`

## 🧪 Проверка проекта

Проверка типов TypeScript:

```bash
npm run typecheck
```

Проверка сборки Frontend:

```bash
npm run build
```

Проверка кода:

```bash
npm run lint
```

## 🔒 Безопасность

В проекте предусмотрены:

- JWT-аутентификация.
- Хеширование паролей.
- Проверка входных данных через Pydantic.
- Защищённые маршруты для авторизованных пользователей.
- Проверка секретного ключа при взаимодействии Backend и Gateway.
- Ограничение доступа к конфиденциальным настройкам через переменные окружения.

Не добавляйте `.env`, пароли, токены и другие секретные данные в публичный репозиторий.

## 📌 Репозиторий

GitHub: https://github.com/verygoodata-sketch/gamehub-fullstack

---

**GameHub** — учебный Fullstack-проект, объединяющий современный frontend, Python API и реляционную базу данных.
