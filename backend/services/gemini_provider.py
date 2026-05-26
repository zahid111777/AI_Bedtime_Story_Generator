import os
import logging
from typing import Optional
from dotenv import load_dotenv
from services.llm_service import LLMProvider
from schemas.llm import LLMResponse

load_dotenv()
logger = logging.getLogger(__name__)


class GeminiProvider(LLMProvider):
    name = "gemini"

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("GEMINI_API_KEY", "")
        self.model = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")

    def is_configured(self) -> bool:
        return bool(self.api_key)

    def call(self, system_prompt: str, user_content: str, temperature: float = 0.8, max_tokens: int = 4096) -> LLMResponse:
        import google.generativeai as genai

        genai.configure(api_key=self.api_key)
        model = genai.GenerativeModel(
            model_name=self.model,
            system_instruction=system_prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=temperature,
                max_output_tokens=max_tokens,
            ),
        )

        try:
            response = model.generate_content(user_content)
            content = response.text
            return LLMResponse(content=content, provider=self.name, model=self.model)
        except Exception as e:
            logger.error(f"Gemini API error: {e}")
            raise Exception(f"Gemini API failed: {e}")
