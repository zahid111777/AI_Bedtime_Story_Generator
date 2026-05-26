from pydantic import BaseModel, field_validator
from typing import Optional, List
from datetime import datetime


class ChildProfileCreate(BaseModel):
    child_name: str
    age: int
    avatar_emoji: str = "🦊"
    favorite_characters: List[str] = []
    favorite_settings: List[str] = []
    favorite_themes: List[str] = []
    disliked_elements: List[str] = []

    @field_validator("age")
    @classmethod
    def validate_age(cls, v):
        if v < 2 or v > 12:
            raise ValueError("Age must be between 2 and 12")
        return v


class ChildProfileUpdate(BaseModel):
    child_name: Optional[str] = None
    age: Optional[int] = None
    avatar_emoji: Optional[str] = None
    favorite_characters: Optional[List[str]] = None
    favorite_settings: Optional[List[str]] = None
    favorite_themes: Optional[List[str]] = None
    disliked_elements: Optional[List[str]] = None

    @field_validator("age")
    @classmethod
    def validate_age(cls, v):
        if v is not None and (v < 2 or v > 12):
            raise ValueError("Age must be between 2 and 12")
        return v


class ChildProfileResponse(BaseModel):
    id: int
    user_id: int
    child_name: str
    age: int
    avatar_emoji: str
    favorite_characters: List[str] = []
    favorite_settings: List[str] = []
    favorite_themes: List[str] = []
    disliked_elements: List[str] = []
    stories_count: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
