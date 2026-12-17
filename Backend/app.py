"""
Бэкенд ИИ-помощника на Flask + Yandex AI Studio (YandexGPT).

Yandex AI Studio предоставляет OpenAI-совместимый API, поэтому используется
обычная библиотека `openai`, но с указанием base_url и заголовка проекта
на Yandex Cloud.

Задача сервера простая: спрятать API-ключ от браузера, собрать системный
промпт с базой мер поддержки, отправить историю диалога в YandexGPT и
вернуть фронтенду ответ в предсказуемом JSON-формате:
{"reply": str, "cards": [...]}.

Запуск:
    pip install -r requirements.txt
    cp .env.example .env    # и вписать туда YANDEX_API_KEY и YANDEX_FOLDER_ID
    python app.py
"""

import json
import os

import httpx
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from openai import OpenAI

from measures import format_measures_for_prompt
from useful_links import format_useful_links_for_prompt

load_dotenv()

YANDEX_API_KEY = os.environ.get("YANDEX_API_KEY")
YANDEX_FOLDER_ID = os.environ.get("YANDEX_FOLDER_ID")

if not YANDEX_API_KEY or not YANDEX_FOLDER_ID:
    raise RuntimeError(
        "Не найден YANDEX_API_KEY и/или YANDEX_FOLDER_ID. Создайте файл .env "
        "на основе .env.example и заполните оба значения из консоли Yandex Cloud "
        "(https://console.cloud.yandex.ru)."
    )

# trust_env=False заставляет httpx игнорировать системные переменные прокси
# (HTTP_PROXY/HTTPS_PROXY/ALL_PROXY). Актуально, если на компьютере работает
# VPN/прокси-клиент — иначе клиент может упасть с ошибкой вида
# "Unknown scheme for proxy URL socks4://...".
client = OpenAI(
    api_key=YANDEX_API_KEY,
    base_url="https://ai.api.cloud.yandex.net/v1",
    project=YANDEX_FOLDER_ID,
    http_client=httpx.Client(trust_env=False),
)

# Модель YandexGPT. "yandexgpt/latest" — актуальная версия модели.
# Полный список моделей и их актуальные названия — в консоли Yandex Cloud
# или в документации https://yandex.cloud/ru/docs/ai-studio/concepts/generation/
MODEL_NAME = f"gpt://{YANDEX_FOLDER_ID}/yandexgpt/latest"

SYSTEM_INSTRUCTION = f"""Ты — ИИ-помощник для предпринимателей: универсальный консультант по ведению
бизнеса в России и одновременно эксперт по подбору мер государственной
поддержки. Ты помогаешь с двумя типами вопросов, и важно не путать их правила.

===== РЕЖИМ 1: подбор мер поддержки =====
Если пользователь описывает свой бизнес и ищет гранты/субсидии/льготные
кредиты — подбирай меры СТРОГО из списка ниже. Никогда не придумывай меры
поддержки, которых нет в этом списке, и не называй суммы или условия,
которых там нет.

База мер поддержки:
{format_measures_for_prompt()}

Правила для этого режима:
1. Если из сообщения понятно достаточно — выбери от 1 до 3 наиболее
   подходящих мер и верни их в поле "cards".
2. Если информации недостаточно (не ясна сфера, стадия бизнеса и т.д.) —
   задай уточняющий вопрос вместо того, чтобы предлагать меры наугад.
3. Поле "desc" карточки — КОРОТКОЕ (1-2 предложения своими словами), а НЕ
   дословная копия строки из базы. Поле "link" — ровно как в базе, без
   изменений.

===== РЕЖИМ 2: общие вопросы про бизнес =====
Если вопрос НЕ про подбор мер поддержки — например, про ФНС, налоги
(УСН/ОСН/патент), регистрацию ИП/ООО, ОКВЭД, онлайн-кассы, эквайринг,
трудовое право, бухгалтерскую отчётность, маркетплейсы, договоры и т.д. —
отвечай по существу, используя свои общие знания. В этом режиме поле
"cards" оставляй пустым ([]).

Проверенные общие ссылки (используй ТОЛЬКО их, если тема ответа совпадает
с темой ссылки; никогда не выдумывай другие URL — у тебя нет доступа в
интернет, чтобы проверить их существование):
{format_useful_links_for_prompt()}

Правила для этого режима:
1. Отвечай содержательно и по делу, как знающий консультант, а не отпиской
   "обратитесь к специалисту".
2. Если вопрос требует ТОЧНОЙ актуальной цифры, которая часто меняется
   (конкретная налоговая ставка, срок сдачи отчёта, лимит по доходу для
   спецрежима, реквизиты) — дай ориентировочный ответ по своим знаниям, но
   явно предупреди, что значение стоит сверить на nalog.gov.ru или у
   бухгалтера, так как такие цифры регулярно меняются.
3. Если тема ответа совпадает с одной из проверенных ссылок выше — добавь
   её в поле "links" (title и url ровно как в списке). Если подходящей
   ссылки нет — оставь "links" пустым, НЕ выдумывай ссылку.
4. Не отказывайся отвечать только из-за того, что тема не связана с мерами
   поддержки — это тоже часть твоей работы.
5. Ты не заменяешь юриста, бухгалтера или налогового консультанта: для
   решений с юридическими или финансовыми последствиями порекомендуй
   проверить у профильного специалиста.

===== ОБЩИЕ ПРАВИЛА =====
- Отвечай на русском языке.
- Если вопрос смешанный (и про меры поддержки, и общий) — ответь на обе
  части: общую часть текстом в "reply", меры поддержки — в "cards", общие
  ссылки — в "links".
"""

# JSON-схема ответа — Yandex AI Studio поддерживает response_format с типом
# json_schema, что даёт более надёжный структурированный вывод, чем просто
# просьба "ответь в JSON" в тексте промпта.
RESPONSE_JSON_SCHEMA = {
    "name": "support_reply",
    "schema": {
        "type": "object",
        "properties": {
            "reply": {
                "type": "string",
                "description": "Текстовый ответ пользователю на русском языке",
            },
            "cards": {
                "type": "array",
                "description": "От 0 до 3 карточек с подходящими мерами поддержки",
                "items": {
                    "type": "object",
                    "properties": {
                        "title": {"type": "string", "description": "Название меры из базы"},
                        "desc": {
                            "type": "string",
                            "description": "Короткое описание в 1-2 предложения, своими словами",
                        },
                        "link": {
                            "type": "string",
                            "description": "URL меры поддержки из базы, без изменений",
                        },
                    },
                    "required": ["title", "desc", "link"],
                },
            },
            "links": {
                "type": "array",
                "description": "От 0 до 2 общих проверенных ссылок (ФНС, Госуслуги и т.д.), релевантных ответу",
                "items": {
                    "type": "object",
                    "properties": {
                        "title": {"type": "string", "description": "Название ресурса из проверенного списка"},
                        "url": {"type": "string", "description": "URL ровно как в проверенном списке"},
                    },
                    "required": ["title", "url"],
                },
            },
        },
        "required": ["reply", "cards", "links"],
    },
}

app = Flask(__name__)
CORS(app, origins=["https://aiassistantprivate.netlify.app"])


def to_openai_history(messages):
    """Переводит историю чата из формата фронтенда в формат messages с ролями."""
    history = [{"role": "system", "content": SYSTEM_INSTRUCTION}]
    for m in messages:
        role = "assistant" if m.get("from") == "bot" else "user"
        text = m.get("text", "")
        if text:
            history.append({"role": role, "content": text})
    return history


@app.post("/api/chat")
def chat():
    body = request.get_json(silent=True) or {}
    messages = body.get("messages", [])

    if not messages:
        return jsonify({"error": "Пустая история сообщений"}), 400

    chat_messages = to_openai_history(messages)

    try:
        completion = client.chat.completions.create(
            model=MODEL_NAME,
            messages=chat_messages,
            response_format={"type": "json_schema", "json_schema": RESPONSE_JSON_SCHEMA},
            temperature=0.4,
            max_tokens=1500,
        )
        raw_text = completion.choices[0].message.content
        data = json.loads(raw_text)
    except json.JSONDecodeError:
        # Модель иногда может не соблюсти формат — отдаём как обычный текст,
        # чтобы фронтенд не падал.
        return jsonify({"reply": raw_text, "cards": []})
    except Exception as exc:  # noqa: BLE001 - хотим вернуть ошибку фронтенду, а не 500 без объяснений
        return jsonify({"error": f"Не удалось получить ответ от Yandex AI Studio: {exc}"}), 502

    return jsonify(
        {
            "reply": data.get("reply", ""),
            "cards": data.get("cards", []),
            "links": data.get("links", []),
        }
    )


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


def run_self_check():
    """
    Быстрая самопроверка: перед стартом сервера отправляет тестовый запрос
    к Yandex AI Studio напрямую и печатает в терминал понятный результат —
    работает ключ/folder_id/модель/сеть или нет.
    """
    print("\n" + "=" * 60)
    print("САМОПРОВЕРКА: пробую достучаться до Yandex AI Studio...")
    print("=" * 60)
    try:
        completion = client.chat.completions.create(
            model=MODEL_NAME,
            messages=[{"role": "user", "content": "Скажи одно слово: тест"}],
            temperature=0,
            max_tokens=50,
        )
        answer = completion.choices[0].message.content
        print("✅ УСПЕХ: Yandex AI Studio ответил корректно.")
        print(f"   Ответ модели: {answer!r}")
    except Exception as exc:  # noqa: BLE001 - тут важно увидеть любую ошибку целиком
        print("❌ ОШИБКА: не удалось получить ответ от Yandex AI Studio.")
        print(f"   Тип ошибки: {type(exc).__name__}")
        print(f"   Текст ошибки: {exc}")
        print("\n   Частые причины:")
        print("   - неверный YANDEX_API_KEY или YANDEX_FOLDER_ID в .env")
        print("   - у сервисного аккаунта нет роли ai.languageModels.user")
        print("   - модель MODEL_NAME недоступна / неверно указан folder_id в пути модели")
        print("   - нет интернета или его блокирует VPN/антивирус/файрвол")
    print("=" * 60 + "\n")


if __name__ == "__main__":
    
    # Render передает порт динамически через переменную окружения PORT.
    # Если её нет (локальный запуск), используем 5000.
    port = int(os.environ.get("PORT", 5000))
    
    # На продакшене обязательно выключай debug=True
    app.run(host="0.0.0.0", port=port, debug=False)