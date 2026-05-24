import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, CourseDetail } from '../api';
import { useAuth } from '../AuthContext';
import './CoursePage.css';

export function CoursePage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [course, setCourse] = useState<CourseDetail | null>(null);

  useEffect(() => {
    if (slug) api.course(slug).then(setCourse);
  }, [slug]);

  if (!course) return <p>Загрузка…</p>;

  const firstLesson = course.modules[0]?.lessons[0];

  return (
    <>
      <header className="page-header">
        <h1>{course.title}</h1>
        <p>{course.description}</p>
      </header>

      <section className="grid-2">
        <article className="card">
          <h2>О курсе</h2>
          <ul className="info-list">
            <li><strong>Длительность:</strong> {course.duration}</li>
            <li><strong>Формат:</strong> {course.format}</li>
            <li><strong>Аудитория:</strong> {course.audience}</li>
          </ul>
          <h3>Цель</h3>
          <p>{course.goal}</p>
          {user && firstLesson ? (
            <Link to={`/lesson/${firstLesson.id}`} className="btn btn-primary">
              {course.modules.some((m) => m.lessons.some((l) => l.completed)) ? 'Продолжить' : 'Начать курс'}
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary">Войти для начала</Link>
          )}
        </article>

        <article className="card">
          <h2>Программа</h2>
          <ol className="program-list">
            {course.modules.map((m) => (
              <li key={m.id}>
                <strong>{m.title}</strong>
                <span className="lesson-count">{m.lessons.length} уроков</span>
              </li>
            ))}
          </ol>
        </article>
      </section>
    </>
  );
}
