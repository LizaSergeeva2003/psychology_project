from sqlalchemy.orm import Session, joinedload

from app.models import Course, Lesson, Module, UserProgress
from app.schemas import CourseDetail, CourseListItem, LessonBrief, ModuleOut
from fastapi import APIRouter, Depends
from app.database import get_db
from app.dependencies import get_optional_user
from app.models import User

router = APIRouter(prefix="/api/courses", tags=["courses"])


def _lesson_brief(lesson: Lesson, completed_ids: set[int]) -> LessonBrief:
    return LessonBrief(
        id=lesson.id,
        title=lesson.title,
        lesson_type=lesson.lesson_type,
        order_index=lesson.order_index,
        duration_minutes=lesson.duration_minutes,
        completed=lesson.id in completed_ids,
    )


@router.get("", response_model=list[CourseListItem])
def list_courses(db: Session = Depends(get_db)):
    return db.query(Course).all()


@router.get("/{slug}", response_model=CourseDetail)
def get_course(slug: str, db: Session = Depends(get_db), user: User | None = Depends(get_optional_user)):
    course = (
        db.query(Course)
        .options(joinedload(Course.modules).joinedload(Module.lessons))
        .filter(Course.slug == slug)
        .first()
    )
    if not course:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Course not found")

    completed_ids: set[int] = set()
    if user:
        rows = db.query(UserProgress.lesson_id).filter(UserProgress.user_id == user.id).all()
        completed_ids = {r[0] for r in rows}

    modules_out = []
    for mod in sorted(course.modules, key=lambda m: m.order_index):
        lessons = sorted(mod.lessons, key=lambda l: l.order_index)
        modules_out.append(
            ModuleOut(
                id=mod.id,
                title=mod.title,
                order_index=mod.order_index,
                lessons=[_lesson_brief(l, completed_ids) for l in lessons],
            )
        )

    return CourseDetail(
        id=course.id,
        slug=course.slug,
        title=course.title,
        description=course.description,
        duration=course.duration,
        format=course.format,
        audience=course.audience,
        goal=course.goal,
        modules=modules_out,
    )
