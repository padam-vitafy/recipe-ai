from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any
from urllib import error, request

from app.core.config import settings
from app.prompts.menu_waiter_prompt import SYSTEM_PROMPT, build_user_prompt


@dataclass
class LLMGenerationResult:
    text: str


class BaseProvider:
    def generate(self, restaurant_name: str, message: str, chunks: list[str]) -> str:
        raise NotImplementedError


class LocalProvider(BaseProvider):
    def generate(self, restaurant_name: str, message: str, chunks: list[str]) -> str:
        prompt = build_user_prompt(restaurant_name, message, chunks)
        context_summary = ", ".join(chunk for chunk in chunks[:3] if chunk.strip()) or "the available menu"
        return (
            f"Welcome to {restaurant_name}. Based on {context_summary}, I’d recommend the best available dish first, "
            f"then a backup option if you want something lighter or more budget-friendly.\n\n"
            f"{prompt}"
        )


class OpenAIProvider(BaseProvider):
    def generate(self, restaurant_name: str, message: str, chunks: list[str]) -> str:
        if not settings.openai_api_key:
            raise RuntimeError("OpenAI API key is missing")

        payload = {
            "model": settings.llm_model,
            "temperature": settings.llm_temperature,
            "max_tokens": settings.llm_max_output_tokens,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": build_user_prompt(restaurant_name, message, chunks)},
            ],
        }

        raw = _post_json(
            url=f"{settings.openai_base_url.rstrip('/')}/chat/completions",
            headers={"Authorization": f"Bearer {settings.openai_api_key}"},
            payload=payload,
        )
        choices = raw.get("choices", [])
        if not choices:
            raise RuntimeError("OpenAI returned no choices")
        return choices[0]["message"]["content"]


class GeminiProvider(BaseProvider):
    def generate(self, restaurant_name: str, message: str, chunks: list[str]) -> str:
        if not settings.gemini_api_key:
            raise RuntimeError("Gemini API key is missing")

        payload = {
            "system_instruction": {"parts": [{"text": SYSTEM_PROMPT}]},
            "contents": [
                {
                    "role": "user",
                    "parts": [
                        {"text": build_user_prompt(restaurant_name, message, chunks)},
                    ],
                }
            ],
            "generationConfig": {
                "temperature": settings.llm_temperature,
                "maxOutputTokens": settings.llm_max_output_tokens,
            },
        }

        raw = _post_json(
            url=(
                f"{settings.gemini_base_url.rstrip('/')}/models/"
                f"{settings.llm_model}:generateContent?key={settings.gemini_api_key}"
            ),
            headers={},
            payload=payload,
        )
        candidates = raw.get("candidates", [])
        if not candidates:
            raise RuntimeError("Gemini returned no candidates")
        parts = candidates[0].get("content", {}).get("parts", [])
        return "".join(part.get("text", "") for part in parts)


def get_provider() -> BaseProvider:
    provider = settings.llm_provider.lower().strip()
    if provider == "openai":
        return OpenAIProvider()
    if provider == "gemini":
        return GeminiProvider()
    return LocalProvider()


def generate_menu_answer(restaurant_name: str, message: str, chunks: list[str]) -> str:
    provider = get_provider()
    try:
        print(f"Using LLM provider: {provider.__class__.__name__}")
        return provider.generate(restaurant_name, message, chunks)
    except Exception as e:
        print(f"Failed to generate answer with primary provider: {str(e)}")
        print("Falling back to local provider.")
        return LocalProvider().generate(restaurant_name, message, chunks)


def _post_json(url: str, headers: dict[str, str], payload: dict[str, Any]) -> dict[str, Any]:
    body = json.dumps(payload).encode("utf-8")
    req = request.Request(
        url=url,
        data=body,
        headers={"Content-Type": "application/json", **headers},
        method="POST",
    )

    try:
        with request.urlopen(req, timeout=settings.llm_timeout_seconds) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except error.HTTPError as exc:
        raise RuntimeError(f"LLM request failed with HTTP {exc.code}") from exc
    except error.URLError as exc:
        raise RuntimeError("LLM request failed") from exc
