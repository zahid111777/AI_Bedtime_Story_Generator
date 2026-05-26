from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models.user import User
from models.story import Story
from models.child_profile import ChildProfile
from services.auth_service import get_current_admin
from schemas.user import UserResponse
from typing import List

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    total_users = db.query(func.count(User.id)).scalar()
    active_users = db.query(func.count(User.id)).filter(User.is_active == True).scalar()
    total_stories = db.query(func.count(Story.id)).scalar()
    total_children = db.query(func.count(ChildProfile.id)).scalar()

    # Stories per theme
    theme_stats = db.query(Story.theme, func.count(Story.id)).group_by(Story.theme).all()

    return {
        "total_users": total_users,
        "active_users": active_users,
        "total_stories": total_stories,
        "total_children": total_children,
        "stories_per_theme": {theme: count for theme, count in theme_stats},
    }


@router.get("/users", response_model=List[UserResponse])
def list_users(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    users = db.query(User).all()
    return users


@router.put("/users/{user_id}/deactivate")
def deactivate_user(user_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == admin.id:
        raise HTTPException(status_code=400, detail="Cannot deactivate yourself")
    user.is_active = not user.is_active
    db.commit()
    return {"user_id": user.id, "is_active": user.is_active}
