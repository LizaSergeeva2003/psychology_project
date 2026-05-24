import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Certificate, Course, Module, User, UserProgress
from app.schemas import CertificateOut

router = APIRouter(prefix="/api/certificates", tags=["certificates"])


@router.get("/{course_slug}", response_model=CertificateOut)
def get_certificate(course_slug: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    course = (
        db.query(Course)
        .options(joinedload(Course.modules).joinedload(Module.lessons))
        .filter(Course.slug == course_slug)
        .first()
    )
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    all_lesson_ids = []
    for mod in course.modules:
        all_lesson_ids.extend(l.id for l in mod.lessons)

    completed = (
        db.query(UserProgress.lesson_id)
        .filter(UserProgress.user_id == user.id, UserProgress.lesson_id.in_(all_lesson_ids))
        .count()
    )
    if completed < len(all_lesson_ids):
        raise HTTPException(
            status_code=400,
            detail=f"Course not completed ({completed}/{len(all_lesson_ids)} lessons)",
        )

    cert = (
        db.query(Certificate)
        .filter(Certificate.user_id == user.id, Certificate.course_id == course.id)
        .first()
    )
    if not cert:
        cert = Certificate(
            user_id=user.id,
            course_id=course.id,
            certificate_number=f"PP-{datetime.utcnow().strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}",
        )
        db.add(cert)
        db.commit()
        db.refresh(cert)

    return CertificateOut(
        certificate_number=cert.certificate_number,
        issued_at=cert.issued_at,
        course_title=course.title,
        user_name=user.name,
    )
