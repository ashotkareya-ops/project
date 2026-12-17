# Backend — Центр поддержки бизнеса

## Требования

- Python 3.10 или новее.
- Зависимости из файла `requirements.txt`.

## Установка

Перейдите в каталог `Backend`:

```bash
cd Backend
python -m venv .venv
```

Активируйте виртуальное окружение.

**Windows PowerShell:**

```powershell
.\.venv\Scripts\Activate.ps1
```

**Linux / macOS:**

```bash
source .venv/bin/activate
```

Установите зависимости:

```bash
python -m pip install -r requirements.txt
```

## Запуск сервера

```bash
python app.py
```

Сервер будет доступен локально по адресу `http://127.0.0.1:5000`.

## Проверка доступности

Откройте в браузере или вызовите запросом:

```text
GET http://127.0.0.1:5000/api/health
```

Ожидаемый ответ:

```json
{
  "service": "business-support-backend",
  "status": "ok"
}
```

## Запуск тестов

Из каталога `Backend` выполните:

```bash
python -m unittest discover -s tests
```
