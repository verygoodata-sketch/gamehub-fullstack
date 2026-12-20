# GameHub — журнал ремонта

## Исправлено

- Основной `npm run dev` теперь запускает Vite; `npm run build` собирает Vite-приложение.
- Next.js сохранён как отдельная оболочка предпросмотра: `dev:preview`, `build:preview`, `start:preview`.
- Vite proxy направляет `/api` непосредственно в FastAPI на `127.0.0.1:8000`, а не в Next.js на порту 3000.
- README приведён в соответствие с командами запуска и двумя режимами.
- Удалена альтернативная `drizzle.config.json` с жёстко прописанными учётными данными; оставлена конфигурация `drizzle.config.ts`, читающая `.env`.
- `.gitignore` дополнен правилами для `.env.*` (при этом `.env.example` сохраняется), Vite, Playwright и Python-кэшей.
- Исправлен `backend/import.py`: он создаёт `public/g`, сохраняет `backend/raw.json` с UTF-8 и создаёт `public/banner.webp` и `public/city.jpg` из загруженного hero Cyberpunk 2077.
- Удалены неиспользуемые Tailwind/PostCSS-зависимости и неиспользуемый глобальный Tailwind CSS-файл. Компонентное оформление остаётся на CSS Modules.

## Что ещё нужно выполнить на компьютере разработчика

1. Выполнить `npm install` — в среде ремонта доступ к npm registry отсутствовал, поэтому настоящий `package-lock.json` не был создан. После установки сохранить созданный lock-файл в Git; последующие чистые установки выполнять через `npm ci`.
2. Выполнить `python3 backend/import.py` при наличии доступа к Steam Store, `curl` и ImageMagick, чтобы восстановить отсутствующие изображения.
3. Проверить `npm run typecheck`, `npm run build`, `npm run build:preview` и Playwright после установки зависимостей.
4. Проверить FastAPI + PostgreSQL с локальным `.env`.

Исходный архив не изменялся. Эта копия содержит только исходники и конфигурацию; `.python`, кэши, `node_modules`, сборки и секреты в неё не включены.
