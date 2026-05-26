from pydantic import BaseModel
from typing import Optional, List


class LLMRequest(BaseModel):
    system_prompt: str
    user_content: str
    temperature: float = 0.8
    max_tokens: int = 4096


class LLMResponse(BaseModel):
    content: str
    provider: str
    model: str


class ProviderStatus(BaseModel):
    provider: str
    configured: bool
    model: str
    status: str  # active|inactive|error


class ProviderUpdateRequest(BaseModel):
    groq_api_key: Optional[str] = None
    openrouter_api_key: Optional[str] = None
    openai_api_key: Optional[str] = None
    gemini_api_key: Optional[str] = None
    preferred_provider: Optional[str] = None


class ProviderTestRequest(BaseModel):
    provider: str  # groq|openrouter|openai|gemini
