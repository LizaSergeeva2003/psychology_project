from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import DiaryEntry, User
from app.schemas import DiaryEntryCreate, DiaryEntryOut

router = APIRouter(prefix="/api/diary", tags=["diary"])


@router.get("", response_model=list[DiaryEntryOut])
def list_entries(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return (
        db.query(DiaryEntry)
        .filter(DiaryEntry.user_id == user.id)
        .order_by(DiaryEntry.created_at.desc())
        .all()
    )


@router.post("", response_model=DiaryEntryOut)
def create_entry(data: DiaryEntryCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    entry = DiaryEntry(user_id=user.id, title=data.title, content=data.content)
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry
