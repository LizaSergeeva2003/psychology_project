from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Course, ExerciseSubmission, Lesson, Module, Test, TestAnswer, TestQuestion, User, UserProgress
from app.schemas import (
    ExerciseSubmit,
    LessonDetail,
    LessonNavItem,
    LessonNavigation,
    TestAnswerOut,
    TestOut,
    TestQuestionOut,
    TestResultOut,
    TestSubmit,
)

router = APIRouter(prefix="/api/lessons", tags=["lessons"])


def _all_lessons_ordered(db: Session, course_id: int = 1) -> list[tuple[Lesson, str, int]]:
    modules = (
        db.query(Module)
        .options(joinedload(Module.lessons))
        .filter(Module.course_id == course_id)
        .order_by(Module.order_index)
        .all()
    )
    result = []
    for mod in modules:
        for lesson in sorted(mod.lessons, key=lambda l: l.order_index):
            result.append((lesson, mod.title, mod.order_index))
    return result


def _build_lesson_detail(lesson: Lesson, user: User, db: Session) -> LessonDetail:
    completed = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == user.id, UserProgress.lesson_id == lesson.id)
        .first()
        is not None
    )
    submission = (
        db.query(ExerciseSubmission)
        .filter(ExerciseSubmission.user_id == user.id, ExerciseSubmission.lesson_id == lesson.id)
        .first()
    )
    test_out = None
    if lesson.test:
        test_out = TestOut(
            id=lesson.test.id,
            title=lesson.test.title,
            questions=[
                TestQuestionOut(
                    id=q.id,
                    question=q.question,
                    order_index=q.order_index,
                    answers=[TestAnswerOut(id=a.id, text=a.text) for a in q.answers],
                )
                for q in sorted(lesson.test.questions, key=lambda x: x.order_index)
            ],
        )
    return LessonDetail(
        id=lesson.id,
        module_id=lesson.module_id,
        title=lesson.title,
        lesson_type=lesson.lesson_type,
        order_index=lesson.order_index,
        body=lesson.body,
        embed_url=lesson.embed_url,
        duration_minutes=lesson.duration_minutes,
        test=test_out,
        completed=completed,
        submission=submission.content if submission else None,
    )


@router.get("/{lesson_id}", response_model=LessonNavigation)
def get_lesson(lesson_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    lesson = (
        db.query(Lesson)
        .options(
            joinedload(Lesson.test)
            .joinedload(Test.questions)
            .joinedload(TestQuestion.answers)
        )
        .filter(Lesson.id == lesson_id)
        .first()
    )
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    ordered = _all_lessons_ordered(db)
    ids = [l[0].id for l in ordered]
    idx = ids.index(lesson_id)
    prev_id = ids[idx - 1] if idx > 0 else None
    next_id = ids[idx + 1] if idx < len(ids) - 1 else None

    total = len(ids)
    completed_count = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == user.id, UserProgress.lesson_id.in_(ids))
        .count()
    )
    progress_percent = round(completed_count / total * 100, 1) if total else 0

    nav_items = [
        LessonNavItem(
            id=l.id,
            title=l.title,
            lesson_type=l.lesson_type,
            module_title=mod_title,
            module_order=mod_order,
            order_index=l.order_index,
        )
        for l, mod_title, mod_order in ordered
    ]

    return LessonNavigation(
        current=_build_lesson_detail(lesson, user, db),
        previous_id=prev_id,
        next_id=next_id,
        all_lessons=nav_items,
        progress_percent=progress_percent,
    )


@router.post("/{lesson_id}/complete")
def complete_lesson(lesson_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    lesson = db.get(Lesson, lesson_id)
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    existing = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == user.id, UserProgress.lesson_id == lesson_id)
        .first()
    )
    if not existing:
        db.add(UserProgress(user_id=user.id, lesson_id=lesson_id))
        db.commit()
    return {"ok": True}


@router.post("/{lesson_id}/exercise")
def submit_exercise(
    lesson_id: int,
    data: ExerciseSubmit,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    lesson = db.get(Lesson, lesson_id)
    if not lesson or lesson.lesson_type not in ("exercise", "case", "project"):
        raise HTTPException(status_code=400, detail="Invalid exercise lesson")
    sub = (
        db.query(ExerciseSubmission)
        .filter(ExerciseSubmission.user_id == user.id, ExerciseSubmission.lesson_id == lesson_id)
        .first()
    )
    if sub:
        sub.content = data.content
    else:
        db.add(ExerciseSubmission(user_id=user.id, lesson_id=lesson_id, content=data.content))
    progress = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == user.id, UserProgress.lesson_id == lesson_id)
        .first()
    )
    if not progress:
        db.add(UserProgress(user_id=user.id, lesson_id=lesson_id))
    db.commit()
    return {"ok": True}


@router.post("/tests/{test_id}/submit", response_model=TestResultOut)
def submit_test(
    test_id: int,
    data: TestSubmit,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    import json

    from app.models import TestResult

    test = (
        db.query(Test)
        .options(joinedload(Test.questions).joinedload(TestQuestion.answers))
        .filter(Test.id == test_id)
        .first()
    )
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")

    score = 0
    max_score = len(test.questions)
    for q in test.questions:
        chosen = data.answers.get(q.id)
        if chosen is None:
            continue
        correct = next((a for a in q.answers if a.is_correct), None)
        if correct and chosen == correct.id:
            score += 1

    percent = round(score / max_score * 100, 1) if max_score else 0
    if percent >= 80:
        message = "Отличный результат! Вы хорошо усвоили материал."
    elif percent >= 60:
        message = "Хороший результат. Рекомендуем повторить ключевые темы."
    else:
        message = "Есть над чем поработать. Перечитайте материал модуля и попробуйте снова."

    db.add(
        TestResult(
            user_id=user.id,
            test_id=test_id,
            score=score,
            max_score=max_score,
            answers_json=json.dumps({str(k): v for k, v in data.answers.items()}),
        )
    )
    lesson = db.query(Lesson).filter(Lesson.id == test.lesson_id).first()
    if lesson:
        existing = (
            db.query(UserProgress)
            .filter(UserProgress.user_id == user.id, UserProgress.lesson_id == lesson.id)
            .first()
        )
        if not existing:
            db.add(UserProgress(user_id=user.id, lesson_id=lesson.id))
    db.commit()
    return TestResultOut(score=score, max_score=max_score, percent=percent, message=message)
