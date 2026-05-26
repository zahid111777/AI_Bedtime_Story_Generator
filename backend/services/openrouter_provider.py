import os
import requests
import time
import logging
from typing import Optional
from dotenv import load_dotenv
from services.llm_service import LLMProvider
from schemas.llm import LLMResponse

load_dotenv()
logger = logging.getLogger(__name__)


class OpenRouterProvider(LLMProvider):
    name = "openrouter"

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("OPENROUTER_API_KEY", "")
        self.model = os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3-70b-instruct:free")
        self.base_url = "https://openrouter.ai/api/v1/chat/completions"

    def is_configured(self) -> bool:
        return bool(self.api_key)

    def call(self, system_prompt: str, user_content: str, temperature: float = 0.8, max_tokens: int = 4096) -> LLMResponse:
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "AI Bedtime Story Generator",
        }
        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_content},
            ],
            "temperature": temperature,
            "max_tokens": max_tokens,
        }

        for attempt in range(2):
            response = requests.post(self.base_url, headers=headers, json=payload, timeout=60)
            if response.status_code == 429 and attempt == 0:
                logger.warning("OpenRouter rate limited, retrying in 2s...")
                time.sleep(2)
                continue
            response.raise_for_status()
            data = response.json()
            content = data["choices"][0]["message"]["content"]
            return LLMResponse(content=content, provider=self.name, model=self.model)

        raise Exception("OpenRouter API failed after retry")
