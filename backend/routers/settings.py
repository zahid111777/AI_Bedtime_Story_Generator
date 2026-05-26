from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from schemas.llm import ProviderStatus, ProviderUpdateRequest, ProviderTestRequest
from services.auth_service import get_current_user
from services.encryption_service import encrypt_value, decrypt_value
from services.llm_service import LLMService

router = APIRouter(prefix="/settings", tags=["Settings"])


@router.get("/providers")
def get_providers(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    providers = []
    for name, key_field in [
        ("groq", "encrypted_groq_key"),
        ("openrouter", "encrypted_openrouter_key"),
        ("openai", "encrypted_openai_key"),
        ("gemini", "encrypted_gemini_key"),
    ]:
        encrypted = getattr(current_user, key_field, None)
        has_key = bool(encrypted and decrypt_value(encrypted))
        # Also check env fallback
        import os
        env_key = os.getenv(f"{name.upper()}_API_KEY", "")
        configured = has_key or bool(env_key)
        providers.append({
            "provider": name,
            "configured": configured,
            "model": os.getenv(f"{name.upper()}_MODEL", "default"),
            "status": "active" if configured else "inactive",
        })
    return {
        "providers": providers,
        "preferred_provider": current_user.preferred_provider or "auto",
    }


@router.put("/providers")
def update_providers(data: ProviderUpdateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if data.groq_api_key is not None:
        current_user.encrypted_groq_key = encrypt_value(data.groq_api_key) if data.groq_api_key else None
    if data.openrouter_api_key is not None:
        current_user.encrypted_openrouter_key = encrypt_value(data.openrouter_api_key) if data.openrouter_api_key else None
    if data.openai_api_key is not None:
        current_user.encrypted_openai_key = encrypt_value(data.openai_api_key) if data.openai_api_key else None
    if data.gemini_api_key is not None:
        current_user.encrypted_gemini_key = encrypt_value(data.gemini_api_key) if data.gemini_api_key else None
    if data.preferred_provider is not None:
        current_user.preferred_provider = data.preferred_provider

    db.commit()
    return {"message": "Provider settings updated"}


@router.post("/providers/test")
def test_provider(data: ProviderTestRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user_keys = {}
    if current_user.encrypted_groq_key:
        user_keys["groq"] = decrypt_value(current_user.encrypted_groq_key)
    if current_user.encrypted_openrouter_key:
        user_keys["openrouter"] = decrypt_value(current_user.encrypted_openrouter_key)
    if current_user.encrypted_openai_key:
        user_keys["openai"] = decrypt_value(current_user.encrypted_openai_key)
    if current_user.encrypted_gemini_key:
        user_keys["gemini"] = decrypt_value(current_user.encrypted_gemini_key)

    llm_service = LLMService(user_api_keys=user_keys if user_keys else None)

    if data.provider not in llm_service.providers:
        raise HTTPException(status_code=400, detail=f"Unknown provider: {data.provider}")

    provider = llm_service.providers[data.provider]
    if not provider.is_configured():
        return {"provider": data.provider, "success": False, "message": "API key not configured"}

    success = provider.test_connection()
    return {
        "provider": data.provider,
        "success": success,
        "message": "Connection successful" if success else "Connection failed",
    }
