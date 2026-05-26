import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models.user import User
from models.child_profile import ChildProfile
from schemas.child_profile import ChildProfileCreate, ChildProfileUpdate, ChildProfileResponse
from services.auth_service import get_current_user

router = APIRouter(prefix="/children", tags=["Children"])


def _serialize_child(child: ChildProfile) -> dict:
    return {
        "id": child.id,
        "user_id": child.user_id,
        "child_name": child.child_name,
        "age": child.age,
        "avatar_emoji": child.avatar_emoji,
        "favorite_characters": json.loads(child.favorite_characters or "[]"),
        "favorite_settings": json.loads(child.favorite_settings or "[]"),
        "favorite_themes": json.loads(child.favorite_themes or "[]"),
        "disliked_elements": json.loads(child.disliked_elements or "[]"),
        "stories_count": child.stories_count,
        "created_at": child.created_at,
        "updated_at": child.updated_at,
    }


@router.post("", response_model=ChildProfileResponse, status_code=status.HTTP_201_CREATED)
def create_child(data: ChildProfileCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    child = ChildProfile(
        user_id=current_user.id,
        child_name=data.child_name,
        age=data.age,
        avatar_emoji=data.avatar_emoji,
        favorite_characters=json.dumps(data.favorite_characters),
        favorite_settings=json.dumps(data.favorite_settings),
        favorite_themes=json.dumps(data.favorite_themes),
        disliked_elements=json.dumps(data.disliked_elements),
    )
    db.add(child)
    db.commit()
    db.refresh(child)
    return _serialize_child(child)


@router.get("", response_model=List[ChildProfileResponse])
def list_children(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    children = db.query(ChildProfile).filter(ChildProfile.user_id == current_user.id).all()
    return [_serialize_child(c) for c in children]


@router.get("/{child_id}", response_model=ChildProfileResponse)
def get_child(child_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    child = db.query(ChildProfile).filter(
        ChildProfile.id == child_id, ChildProfile.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")
    return _serialize_child(child)


@router.put("/{child_id}", response_model=ChildProfileResponse)
def update_child(child_id: int, data: ChildProfileUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    child = db.query(ChildProfile).filter(
        ChildProfile.id == child_id, ChildProfile.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")

    if data.child_name is not None:
        child.child_name = data.child_name
    if data.age is not None:
        child.age = data.age
    if data.avatar_emoji is not None:
        child.avatar_emoji = data.avatar_emoji
    if data.favorite_characters is not None:
        child.favorite_characters = json.dumps(data.favorite_characters)
    if data.favorite_settings is not None:
        child.favorite_settings = json.dumps(data.favorite_settings)
    if data.favorite_themes is not None:
        child.favorite_themes = json.dumps(data.favorite_themes)
    if data.disliked_elements is not None:
        child.disliked_elements = json.dumps(data.disliked_elements)

    db.commit()
    db.refresh(child)
    return _serialize_child(child)


@router.delete("/{child_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_child(child_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    child = db.query(ChildProfile).filter(
        ChildProfile.id == child_id, ChildProfile.user_id == current_user.id
    ).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")

    db.delete(child)
    db.commit()
