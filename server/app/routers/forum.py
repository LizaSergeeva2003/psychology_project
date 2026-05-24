from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.dependencies import get_current_user
from app.models import ForumPost, ForumTopic, User
from app.schemas import ForumPostCreate, ForumPostOut, ForumTopicCreate, ForumTopicOut

router = APIRouter(prefix="/api/forum", tags=["forum"])


@router.get("/topics", response_model=list[ForumTopicOut])
def list_topics(db: Session = Depends(get_db)):
    topics = db.query(ForumTopic).order_by(ForumTopic.created_at.desc()).all()
    result = []
    for t in topics:
        author = db.get(User, t.user_id)
        posts_count = db.query(ForumPost).filter(ForumPost.topic_id == t.id).count()
        result.append(
            ForumTopicOut(
                id=t.id,
                title=t.title,
                created_at=t.created_at,
                author_name=author.name if author else "Аноним",
                posts_count=posts_count,
            )
        )
    return result


@router.get("/topics/{topic_id}", response_model=ForumTopicOut)
def get_topic(topic_id: int, db: Session = Depends(get_db)):
    topic = (
        db.query(ForumTopic)
        .options(joinedload(ForumTopic.posts))
        .filter(ForumTopic.id == topic_id)
        .first()
    )
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    author = db.get(User, topic.user_id)
    posts_out = []
    for p in sorted(topic.posts, key=lambda x: x.created_at):
        pa = db.get(User, p.user_id)
        posts_out.append(
            ForumPostOut(id=p.id, content=p.content, created_at=p.created_at, author_name=pa.name if pa else "?")
        )
    return ForumTopicOut(
        id=topic.id,
        title=topic.title,
        created_at=topic.created_at,
        author_name=author.name if author else "?",
        posts_count=len(posts_out),
        posts=posts_out,
    )


@router.post("/topics", response_model=ForumTopicOut)
def create_topic(data: ForumTopicCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    topic = ForumTopic(user_id=user.id, course_id=data.course_id, title=data.title)
    db.add(topic)
    db.flush()
    db.add(ForumPost(topic_id=topic.id, user_id=user.id, content=data.content))
    db.commit()
    db.refresh(topic)
    return ForumTopicOut(
        id=topic.id,
        title=topic.title,
        created_at=topic.created_at,
        author_name=user.name,
        posts_count=1,
        posts=[ForumPostOut(id=0, content=data.content, created_at=topic.created_at, author_name=user.name)],
    )


@router.post("/topics/{topic_id}/posts", response_model=ForumPostOut)
def create_post(
    topic_id: int,
    data: ForumPostCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    topic = db.get(ForumTopic, topic_id)
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    post = ForumPost(topic_id=topic_id, user_id=user.id, content=data.content)
    db.add(post)
    db.commit()
    db.refresh(post)
    return ForumPostOut(id=post.id, content=post.content, created_at=post.created_at, author_name=user.name)
