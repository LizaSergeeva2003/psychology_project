import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, CourseListItem } from '../api';

export function CatalogPage() {
  const [courses, setCourses] = useState<CourseListItem[]>([]);

  useEffect(() => {
    api.courses().then(setCourses);
  }, []);

  return (
    <>
      <header className="page-header">
        <h1>Каталог курсов</h1>
        <p>Выберите курс для начала или продолжения обучения.</p>
      </header>
      <section className="course-grid">
        {courses.map((c) => (
          <article key={c.id} className="card course-card">
            <span className="badge">Психология</span>
            <h2>{c.title}</h2>
            <p>{c.description.slice(0, 180)}…</p>
            <p className="meta">{c.duration} · {c.audience}</p>
            <Link to={`/courses/${c.slug}`} className="btn btn-primary">Открыть курс</Link>
          </article>
        ))}
      </section>
    </>
  );
}
