from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class StoryPage(BaseModel):
    page_number: int
    text: str
    scene_description: str


class StoryGenerateRequest(BaseModel):
    child_profile_id: int
    theme: str  # adventure|fantasy|animals|friendship|space|underwater|magic|mystery|humor
    moral_lesson: str
    characters: List[str] = []
    length: str = "medium"  # short|medium|long
    surprise_me: bool = False


class StoryResponse(BaseModel):
    id: int
    user_id: int
    child_profile_id: Optional[int]
    title: str
    theme: str
    moral_lesson: str
    age_group: str
    full_text: str
    pages: List[StoryPage]
    word_count: int
    estimated_read_time_minutes: float
    characters_used: List[str]
    is_favorite: bool
    llm_provider_used: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class StoryListResponse(BaseModel):
    id: int
    title: str
    theme: str
    moral_lesson: str
    age_group: str
    word_count: int
    estimated_read_time_minutes: float
    is_favorite: bool
    child_profile_id: Optional[int]
    child_name: Optional[str] = None
    llm_provider_used: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
