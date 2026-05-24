import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Progress, Certificate } from '../api';
import { ApiError } from '../AuthContext';
import './DashboardPage.css';

const COURSE_SLUG = 'stress-management';

export function DashboardPage() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [cert, setCert] = useState<Certificate | null>(null);
  const [certError, setCertError] = useState('');

  useEffect(() => {
    api.progress(COURSE_SLUG).then(setProgress);
  }, []);

  const tryCertificate = async () => {
    setCertError('');
    try {
      const c = await api.certificate(COURSE_SLUG);
      setCert(c);
    } catch (err) {
      setCertError(err instanceof ApiError ? err.message : 'Курс не завершён');
    }
  };

  if (!progress) return <p>Загрузка…</p>;

  const barStyle = { width: `${progress.progress_percent}%` };

  return (
    <>
      <header className="page-header">
        <h1>Личный кабинет</h1>
        <p>Ваш прогресс и результаты обучения.</p>
      </header>

      <section className="grid-2">
        <article className="card">
          <h2>Прогресс курса</h2>
          <div className="progress-bar-wrap large">
            <div className="progress-bar" style={barStyle} />
          </div>
          <p><strong>{progress.progress_percent}%</strong> — {progress.completed_lessons.length} из {progress.total_lessons} уроков</p>
          <p>Модулей завершено: {progress.modules_completed} / {progress.total_modules}</p>
          <Link to={`/courses/${COURSE_SLUG}`} className="btn btn-primary">К курсу</Link>
        </article>

        <article className="card">
          <h2>Результаты тестов</h2>
          {progress.test_results.length === 0 ? (
            <p className="muted">Пока нет результатов</p>
          ) : (
            <ul className="results-list">
              {progress.test_results.map((t, i) => (
                <li key={i}>Тест #{t.test_id}: {t.score}/{t.max_score} ({t.percent}%)</li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <section className="card cert-section">
        <h2>Сертификат</h2>
        {cert ? (
          <div className="certificate">
            <p className="cert-title">Сертификат о прохождении</p>
            <p className="cert-course">{cert.course_title}</p>
            <p>Выдан: {cert.user_name}</p>
            <p className="cert-number">№ {cert.certificate_number}</p>
            <p className="cert-date">{new Date(cert.issued_at).toLocaleDateString('ru-RU')}</p>
          </div>
        ) : (
          <>
            <p>Завершите все уроки курса, чтобы получить сертификат.</p>
            {certError && <p className="error">{certError}</p>}
            <button type="button" className="btn btn-secondary" onClick={tryCertificate}>
              Получить сертификат
            </button>
          </>
        )}
      </section>
    </>
  );
}


