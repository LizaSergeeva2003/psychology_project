from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Course, Lesson, Module, TestResult, User, UserProgress
from app.schemas import ProgressOut

router = APIRouter(prefix="/api/progress", tags=["progress"])


@router.get("/{course_slug}", response_model=ProgressOut)
def get_progress(course_slug: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    course = (
        db.query(Course)
        .options(joinedload(Course.modules).joinedload(Module.lessons))
        .filter(Course.slug == course_slug)
        .first()
    )
    if not course:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Course not found")

    all_lesson_ids = []
    for mod in sorted(course.modules, key=lambda m: m.order_index):
        for lesson in sorted(mod.lessons, key=lambda l: l.order_index):
            all_lesson_ids.append(lesson.id)

    completed_rows = (
        db.query(UserProgress.lesson_id)
        .filter(UserProgress.user_id == user.id, UserProgress.lesson_id.in_(all_lesson_ids))
        .all()
    )
    completed_ids = [r[0] for r in completed_rows]
    total = len(all_lesson_ids)
    progress_percent = round(len(completed_ids) / total * 100, 1) if total else 0

    modules_completed = 0
    for mod in sorted(course.modules, key=lambda m: m.order_index):
        mod_lesson_ids = [l.id for l in mod.lessons]
        if mod_lesson_ids and all(lid in completed_ids for lid in mod_lesson_ids):
            modules_completed += 1

    test_results_raw = (
        db.query(TestResult)
        .filter(TestResult.user_id == user.id)
        .order_by(TestResult.submitted_at.desc())
        .limit(20)
        .all()
    )
    test_results = [
        {
            "test_id": tr.test_id,
            "score": tr.score,
            "max_score": tr.max_score,
            "percent": round(tr.score / tr.max_score * 100, 1) if tr.max_score else 0,
            "submitted_at": tr.submitted_at.isoformat(),
        }
        for tr in test_results_raw
    ]

    return ProgressOut(
        course_slug=course_slug,
        completed_lessons=completed_ids,
        total_lessons=total,
        progress_percent=progress_percent,
        test_results=test_results,
        modules_completed=modules_completed,
        total_modules=len(course.modules),
    )
