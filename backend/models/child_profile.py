from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


class ChildProfile(Base):
    __tablename__ = "child_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    child_name = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    avatar_emoji = Column(String(10), default="🦊")
    favorite_characters = Column(Text, default="[]")  # JSON array
    favorite_settings = Column(Text, default="[]")  # JSON array
    favorite_themes = Column(Text, default="[]")  # JSON array
    disliked_elements = Column(Text, default="[]")  # JSON array
    stories_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="children")
    stories = relationship("Story", back_populates="child_profile")
