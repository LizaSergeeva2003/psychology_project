from app.database import Base, SessionLocal, engine
from app.models import Course, Lesson, Module, Test, TestAnswer, TestQuestion
from app.seed_data import COURSE, MODULES


def _add_test(db, lesson_id: int, test_data: dict):
    test = Test(lesson_id=lesson_id, title=test_data["title"])
    db.add(test)
    db.flush()
    for i, q in enumerate(test_data["questions"]):
        question = TestQuestion(test_id=test.id, question=q["q"], order_index=i)
        db.add(question)
        db.flush()
        for text, is_correct in q["answers"]:
            db.add(TestAnswer(question_id=question.id, text=text, is_correct=is_correct))


def seed():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        course = Course(
            slug=COURSE["slug"],
            title=COURSE["title"],
            description=COURSE["description"],
            duration=COURSE["duration"],
            format=COURSE["format"],
            audience=COURSE["audience"],
            goal=COURSE["goal"],
        )
        db.add(course)
        db.flush()

        for mod_idx, mod_data in enumerate(MODULES):
            module = Module(course_id=course.id, title=mod_data["title"], order_index=mod_idx)
            db.add(module)
            db.flush()
            for les_idx, les in enumerate(mod_data["lessons"]):
                lesson = Lesson(
                    module_id=module.id,
                    title=les["title"],
                    lesson_type=les["type"],
                    order_index=les_idx,
                    body=les.get("body", ""),
                    embed_url=les.get("embed"),
                    duration_minutes=15,
                )
                db.add(lesson)
                db.flush()
                if "test" in les:
                    _add_test(db, lesson.id, les["test"])

        db.commit()
        lesson_count = db.query(Lesson).count()
        print(f"Seed complete: 1 course, {len(MODULES)} modules, {lesson_count} lessons")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
