import json
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.story import Story
from models.child_profile import ChildProfile
from services.auth_service import get_current_user
from services.pdf_export_service import PDFExportService

router = APIRouter(prefix="/export", tags=["Export"])


@router.get("/{story_id}/pdf")
def export_pdf(story_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    story = db.query(Story).filter(Story.id == story_id, Story.user_id == current_user.id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")

    child_name = "a special child"
    if story.child_profile_id:
        child = db.query(ChildProfile).filter(ChildProfile.id == story.child_profile_id).first()
        if child:
            child_name = child.child_name

    story_data = {
        "title": story.title,
        "theme": story.theme,
        "moral_lesson": story.moral_lesson,
        "child_name": child_name,
        "full_text": story.full_text,
        "pages": story.pages,
    }

    try:
        pdf_buffer = PDFExportService.generate_pdf(story_data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}. You can still copy the story text.")

    safe_title = "".join(c for c in story.title if c.isalnum() or c in (' ', '-', '_')).strip()
    filename = f"{safe_title}.pdf"

    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
