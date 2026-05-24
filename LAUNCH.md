# Инструкция по запуску psychology++

Платформа состоит из **backend** (FastAPI, порт **8001**) и **frontend** (React + Vite, порт 5173).

---

## Требования

- **Python 3.12** (рекомендуется; на Python 3.14 зависимости могут не установиться)
- **Node.js 18+** и npm
- macOS / Linux / Windows

> Если `python3` на вашей системе — версия 3.14, создавайте venv через Python 3.12:
> `/opt/homebrew/opt/python@3.12/bin/python3.12 -m venv venv`

---

## 1. Backend (первый терминал)

```bash
cd server

# Создать виртуальное окружение (один раз)
python3.12 -m venv venv
# или: python3 -m venv venv

# Активировать venv
source venv/bin/activate          # macOS / Linux
# venv\Scripts\activate           # Windows

# Убедиться, что Python из venv
which python                      # должен указывать на server/venv/...

# Установить зависимости (один раз)
pip install -r requirements.txt

# Создать БД и наполнить курсом (первый раз или после сброса)
python -m app.seed

# Запустить API-сервер
uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

Backend будет доступен: **http://127.0.0.1:8001**  
Проверка: http://127.0.0.1:8001/api/health

> Порт **8001** выбран, чтобы не конфликтовать с другими процессами на 8000.  
> Если 8000 свободен, можно использовать `--port 8000` — тогда же поменяйте `target` в `client/vite.config.ts`.

---

## 2. Frontend (второй терминал)

```bash
cd client

# Установить зависимости (один раз)
npm install

# Запустить dev-сервер
npm run dev
```

Сайт откроется: **http://localhost:5173**

Vite проксирует запросы `/api/*` на backend (`127.0.0.1:8001`).

---

## 3. Первый вход

1. Откройте http://localhost:5173
2. Нажмите **Регистрация** — создайте аккаунт
3. Перейдите в **Каталог** → откройте курс → **Начать курс**
4. Для скриншотов доступны: уроки, тесты, дневник, форум, личный кабинет, сертификат

---

## Повседневный запуск

Каждый раз нужны **два терминала**:

| Терминал | Команды |
|----------|---------|
| Backend | `cd server && source venv/bin/activate && uvicorn app.main:app --reload --host 127.0.0.1 --port 8001` |
| Frontend | `cd client && npm run dev` |

---

## Сброс базы данных

```bash
cd server
source venv/bin/activate
python -m app.seed
```

Команда пересоздаёт SQLite и заново загружает курс (пользователи будут удалены).

---

## Возможные проблемы

| Проблема | Решение |
|----------|---------|
| `pip install` падает на pydantic | Используйте Python 3.12 для venv |
| 401 на защищённых страницах | Войдите или зарегистрируйтесь |
| Frontend не видит API | Убедитесь, что backend запущен на порту **8001** и в `client/vite.config.ts` proxy указывает на тот же порт |
| `Address already in use` | Порт занят — смените `--port` или остановите процесс: `kill $(lsof -t -i:8001)` |
| CORS-ошибки | Открывайте сайт только через `localhost:5173` |

---

## Структура портов

| Сервис | URL |
|--------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://127.0.0.1:8001 |
| Swagger docs | http://127.0.0.1:8001/docs |
