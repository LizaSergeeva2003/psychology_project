from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class UserRegister(BaseModel):
    email: EmailStr
    name: str = Field(min_length=2, max_length=255)
    password: str = Field(min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    email: EmailStr
    name: str
    created_at: datetime

    model_config = {"from_attributes": True}


class CourseListItem(BaseModel):
    id: int
    slug: str
    title: str
    description: str
    duration: str
    audience: str

    model_config = {"from_attributes": True}


class LessonBrief(BaseModel):
    id: int
    title: str
    lesson_type: str
    order_index: int
    duration_minutes: int
    completed: bool = False

    model_config = {"from_attributes": True}


class ModuleOut(BaseModel):
    id: int
    title: str
    order_index: int
    lessons: list[LessonBrief]

    model_config = {"from_attributes": True}


class CourseDetail(BaseModel):
    id: int
    slug: str
    title: str
    description: str
    duration: str
    format: str
    audience: str
    goal: str
    modules: list[ModuleOut]

    model_config = {"from_attributes": True}


class TestAnswerOut(BaseModel):
    id: int
    text: str

    model_config = {"from_attributes": True}


class TestQuestionOut(BaseModel):
    id: int
    question: str
    order_index: int
    answers: list[TestAnswerOut]

    model_config = {"from_attributes": True}


class TestOut(BaseModel):
    id: int
    title: str
    questions: list[TestQuestionOut]

    model_config = {"from_attributes": True}


class LessonDetail(BaseModel):
    id: int
    module_id: int
    title: str
    lesson_type: str
    order_index: int
    body: str
    embed_url: str | None
    duration_minutes: int
    test: TestOut | None = None
    completed: bool = False
    submission: str | None = None

    model_config = {"from_attributes": True}


class LessonNavItem(BaseModel):
    id: int
    title: str
    lesson_type: str
    module_title: str
    module_order: int
    order_index: int


class LessonNavigation(BaseModel):
    current: LessonDetail
    previous_id: int | None
    next_id: int | None
    all_lessons: list[LessonNavItem]
    progress_percent: float


class TestSubmit(BaseModel):
    answers: dict[int, int]


class TestResultOut(BaseModel):
    score: int
    max_score: int
    percent: float
    message: str


class ExerciseSubmit(BaseModel):
    content: str = Field(min_length=1)


class ProgressOut(BaseModel):
    course_slug: str
    completed_lessons: list[int]
    total_lessons: int
    progress_percent: float
    test_results: list[dict]
    modules_completed: int
    total_modules: int


class DiaryEntryCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    content: str = Field(min_length=1)


class DiaryEntryOut(BaseModel):
    id: int
    title: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ForumTopicCreate(BaseModel):
    title: str = Field(min_length=3, max_length=500)
    content: str = Field(min_length=1)
    course_id: int = 1


class ForumPostCreate(BaseModel):
    content: str = Field(min_length=1)


class ForumPostOut(BaseModel):
    id: int
    content: str
    created_at: datetime
    author_name: str

    model_config = {"from_attributes": True}


class ForumTopicOut(BaseModel):
    id: int
    title: str
    created_at: datetime
    author_name: str
    posts_count: int
    posts: list[ForumPostOut] = []


class CertificateOut(BaseModel):
    certificate_number: str
    issued_at: datetime
    course_title: str
    user_name: str


class ContactCreate(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    email: EmailStr
    message: str = Field(min_length=5)
