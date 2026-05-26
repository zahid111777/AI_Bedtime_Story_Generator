from abc import ABC, abstractmethod
from typing import Optional
import os
import logging
from dotenv import load_dotenv
from schemas.llm import LLMResponse

load_dotenv()
logger = logging.getLogger(__name__)


class LLMProvider(ABC):
    name: str = ""
    model: str = ""

    @abstractmethod
    def call(self, system_prompt: str, user_content: str, temperature: float = 0.8, max_tokens: int = 4096) -> LLMResponse:
        pass

    @abstractmethod
    def is_configured(self) -> bool:
        pass

    def test_connection(self) -> bool:
        try:
            response = self.call("You are a helpful assistant.", "Say 'Hello' in one word.", temperature=0.1, max_tokens=10)
            return bool(response and response.content)
        except Exception as e:
            logger.error(f"Provider {self.name} test failed: {e}")
            return False


class LLMService:
    def __init__(self, user_api_keys: Optional[dict] = None, preferred_provider: str = "auto"):
        from services.groq_provider import GroqProvider
        from services.openrouter_provider import OpenRouterProvider
        from services.openai_provider import OpenAIProvider
        from services.gemini_provider import GeminiProvider

        self.providers = {
            "groq": GroqProvider(api_key=user_api_keys.get("groq") if user_api_keys else None),
            "openrouter": OpenRouterProvider(api_key=user_api_keys.get("openrouter") if user_api_keys else None),
            "openai": OpenAIProvider(api_key=user_api_keys.get("openai") if user_api_keys else None),
            "gemini": GeminiProvider(api_key=user_api_keys.get("gemini") if user_api_keys else None),
        }
        self.preferred_provider = preferred_provider
        self.priority_order = ["groq", "openrouter", "gemini", "openai"]

    def get_configured_providers(self) -> list:
        return [name for name, provider in self.providers.items() if provider.is_configured()]

    def call_llm(self, system_prompt: str, user_content: str, temperature: float = 0.8, max_tokens: int = 4096) -> LLMResponse:
        if self.preferred_provider != "auto" and self.preferred_provider in self.providers:
            provider = self.providers[self.preferred_provider]
            if provider.is_configured():
                try:
                    return provider.call(system_prompt, user_content, temperature, max_tokens)
                except Exception as e:
                    logger.warning(f"Preferred provider {self.preferred_provider} failed: {e}")

        for name in self.priority_order:
            provider = self.providers[name]
            if not provider.is_configured():
                continue
            try:
                return provider.call(system_prompt, user_content, temperature, max_tokens)
            except Exception as e:
                logger.warning(f"Provider {name} failed: {e}, trying next...")
                continue

        raise Exception("No LLM provider available. Configure at least one API key in Settings.")
