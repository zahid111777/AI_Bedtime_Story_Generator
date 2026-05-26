from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, Float, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


class Story(Base):
    __tablename__ = "stories"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    child_profile_id = Column(Integer, ForeignKey("child_profiles.id"), nullable=True)
    title = Column(String(255), nullable=False)
    theme = Column(String(50), nullable=False)
    moral_lesson = Column(String(255), nullable=False)
    age_group = Column(String(20), nullable=False)  # toddler | early | middle
    full_text = Column(Text, nullable=False)
    pages = Column(Text, nullable=False)  # JSON array of {page_number, text, scene_description}
    word_count = Column(Integer, default=0)
    estimated_read_time_minutes = Column(Float, default=0.0)
    characters_used = Column(Text, default="[]")  # JSON array
    is_favorite = Column(Boolean, default=False)
    llm_provider_used = Column(String(50), nullable=True)
    generation_params = Column(Text, nullable=True)  # JSON of original params for regeneration
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="stories")
    child_profile = relationship("ChildProfile", back_populates="stories")
