import json
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models.user import User
from models.child_profile import ChildProfile
from models.story import Story
from schemas.story import StoryGenerateRequest, StoryResponse, StoryListResponse, StoryPage
from services.auth_service import get_current_user
from services.llm_service import LLMService
from services.story_generation_service import StoryGenerationService
from services.encryption_service import decrypt_value

router = APIRouter(prefix="/stories", tags=["Stories"])


def _get_llm_service(user: User) -> LLMService:
    user_keys = {}
    if user.encrypted_groq_key:
        user_keys["groq"] = decrypt_value(user.encrypted_groq_key)
    if user.encrypted_openrouter_key:
        user_keys["openrouter"] = decrypt_value(user.encrypted_openrouter_key)
    if user.encrypted_openai_key:
        user_keys["openai"] = decrypt_value(user.encrypted_openai_key)
    if user.encrypted_gemini_key:
        user_keys["gemini"] = decrypt_value(user.encrypted_gemini_key)
    return LLMService(user_api_keys=user_keys if user_keys else None, preferred_provider=user.preferred_provider or "auto")


def _serialize_story(story: Story, child_name: Optional[str] = None) -> dict:
    pages = json.loads(story.pages) if isinstance(story.pages, str) else story.pages
    characters = json.loads(story.characters_used) if isinstance(story.characters_used, str) else story.characters_used
    return {
        "id": story.id,
        "user_id": story.user_id,
        "child_profile_id": story.child_profile_id,
        "title": story.title,
        "theme": story.theme,
        "moral_lesson": story.moral_lesson,
        "age_group": story.age_group,
        "full_text": story.full_text,
        "pages": [StoryPage(**p) for p in pages],
        "word_count": story.word_count,
        "estimated_read_time_minutes": story.estimated_read_time_minutes,
        "characters_used": characters,
        "is_favorite": story.is_favorite,
        "llm_provider_used": story.llm_provider_used,
        "child_name": child_name,
        "created_at": story.created_at,
    }


@router.post("/generate", response_model=StoryResponse, status_code=status.HTTP_201_CREATED)
def generate_story(data: StoryGenerateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Get child profile
    child = db.query(ChildProfile).filter(
        ChildProfile.id == data.child_profile_id, ChildProfile.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")

    llm_service = _get_llm_service(current_user)
    configured = llm_service.get_configured_providers()
    if not configured:
        raise HTTPException(status_code=400, detail="Configure an AI provider in Settings")

    story_service = StoryGenerationService(llm_service)

    try:
        result = story_service.generate_story(
            child_name=child.child_name,
            age=child.age,
            theme=data.theme,
            moral_lesson=data.moral_lesson,
            characters=data.characters or json.loads(child.favorite_characters or "[]"),
            settings=json.loads(child.favorite_settings or "[]"),
            disliked_elements=json.loads(child.disliked_elements or "[]"),
            length=data.length,
            surprise_me=data.surprise_me,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Story generation failed: {str(e)}")

    story = Story(
        user_id=current_user.id,
        child_profile_id=child.id,
        title=result["title"],
        theme=result["theme"],
        moral_lesson=result["moral_lesson"],
        age_group=result["age_group"],
        full_text=result["full_text"],
        pages=json.dumps(result["pages"]),
        word_count=result["word_count"],
        estimated_read_time_minutes=result["estimated_read_time_minutes"],
        characters_used=json.dumps(result["characters_used"]),
        llm_provider_used=story_service.get_last_provider(),
        generation_params=json.dumps({
            "child_profile_id": data.child_profile_id,
            "theme": data.theme,
            "moral_lesson": data.moral_lesson,
            "characters": data.characters,
            "length": data.length,
        }),
    )
    db.add(story)

    # Update child stories count
    child.stories_count = (child.stories_count or 0) + 1
    db.commit()
    db.refresh(story)

    return _serialize_story(story, child.child_name)


@router.get("", response_model=List[StoryListResponse])
def list_stories(
    child_id: Optional[int] = Query(None),
    theme: Optional[str] = Query(None),
    favorites_only: bool = Query(False),
    sort: str = Query("newest"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Story).filter(Story.user_id == current_user.id)
    if child_id:
        query = query.filter(Story.child_profile_id == child_id)
    if theme:
        query = query.filter(Story.theme == theme)
    if favorites_only:
        query = query.filter(Story.is_favorite == True)

    if sort == "newest":
        query = query.order_by(Story.created_at.desc())
    elif sort == "oldest":
        query = query.order_by(Story.created_at.asc())
    elif sort == "alphabetical":
        query = query.order_by(Story.title.asc())

    stories = query.all()
    result = []
    for s in stories:
        child_name = None
        if s.child_profile_id:
            child = db.query(ChildProfile).filter(ChildProfile.id == s.child_profile_id).first()
            child_name = child.child_name if child else "Deleted Profile"
        result.append({
            "id": s.id,
            "title": s.title,
            "theme": s.theme,
            "moral_lesson": s.moral_lesson,
            "age_group": s.age_group,
            "word_count": s.word_count,
            "estimated_read_time_minutes": s.estimated_read_time_minutes,
            "is_favorite": s.is_favorite,
            "child_profile_id": s.child_profile_id,
            "child_name": child_name,
            "llm_provider_used": s.llm_provider_used,
            "created_at": s.created_at,
        })
    return result


@router.get("/{story_id}", response_model=StoryResponse)
def get_story(story_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    story = db.query(Story).filter(Story.id == story_id, Story.user_id == current_user.id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")

    child_name = None
    if story.child_profile_id:
        child = db.query(ChildProfile).filter(ChildProfile.id == story.child_profile_id).first()
        child_name = child.child_name if child else "Deleted Profile"

    return _serialize_story(story, child_name)


@router.delete("/{story_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_story(story_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    story = db.query(Story).filter(Story.id == story_id, Story.user_id == current_user.id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    db.delete(story)
    db.commit()


@router.put("/{story_id}/favorite")
def toggle_favorite(story_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    story = db.query(Story).filter(Story.id == story_id, Story.user_id == current_user.id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    story.is_favorite = not story.is_favorite
    db.commit()
    return {"is_favorite": story.is_favorite}


@router.get("/child/{child_id}", response_model=List[StoryListResponse])
def stories_by_child(child_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    child = db.query(ChildProfile).filter(
        ChildProfile.id == child_id, ChildProfile.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")

    stories = db.query(Story).filter(Story.child_profile_id == child_id).order_by(Story.created_at.desc()).all()
    return [{
        "id": s.id,
        "title": s.title,
        "theme": s.theme,
        "moral_lesson": s.moral_lesson,
        "age_group": s.age_group,
        "word_count": s.word_count,
        "estimated_read_time_minutes": s.estimated_read_time_minutes,
        "is_favorite": s.is_favorite,
        "child_profile_id": s.child_profile_id,
        "child_name": child.child_name,
        "llm_provider_used": s.llm_provider_used,
        "created_at": s.created_at,
    } for s in stories]


@router.post("/{story_id}/regenerate", response_model=StoryResponse, status_code=status.HTTP_201_CREATED)
def regenerate_story(story_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    story = db.query(Story).filter(Story.id == story_id, Story.user_id == current_user.id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")

    params = json.loads(story.generation_params) if story.generation_params else {}
    req = StoryGenerateRequest(
        child_profile_id=params.get("child_profile_id", story.child_profile_id),
        theme=params.get("theme", story.theme),
        moral_lesson=params.get("moral_lesson", story.moral_lesson),
        characters=params.get("characters", []),
        length=params.get("length", "medium"),
    )
    return generate_story(req, db, current_user)
