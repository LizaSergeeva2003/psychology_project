import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, LessonNavigation, TestResult } from '../api';
import './LessonPage.css';

const TYPE_LABELS: Record<string, string> = {
  text: 'Текст',
  video: 'Видео',
  audio: 'Аудио',
  test: 'Тест',
  exercise: 'Упражнение',
  case: 'Кейс',
  project: 'Проект',
};

export function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [nav, setNav] = useState<LessonNavigation | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [exerciseText, setExerciseText] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () => {
    if (id) api.lesson(Number(id)).then((data) => {
      setNav(data);
      setExerciseText(data.current.submission || '');
      setTestResult(null);
      setAnswers({});
      setMsg('');
    });
  };

  useEffect(load, [id]);

  if (!nav) return <p>Загрузка…</p>;

  const { current, previous_id, next_id, all_lessons, progress_percent } = nav;

  const handleComplete = async () => {
    await api.completeLesson(current.id);
    load();
  };

  const handleTestSubmit = async () => {
    if (!current.test) return;
    const result = await api.submitTest(current.test.id, answers);
    setTestResult(result);
    load();
  };

  const handleExerciseSubmit = async () => {
    setSaving(true);
    try {
      await api.submitExercise(current.id, exerciseText);
      setMsg('Ответ сохранён');
      load();
    } finally {
      setSaving(false);
    }
  };

  let currentModule = '';
  const grouped: { title: string; items: typeof all_lessons }[] = [];
  all_lessons.forEach((l) => {
    if (l.module_title !== currentModule) {
      currentModule = l.module_title;
      grouped.push({ title: l.module_title, items: [] });
    }
    grouped[grouped.length - 1].items.push(l);
  });

  return (
    <section className="lesson-layout">
      <aside className="lesson-sidebar card">
        <h3>Навигация</h3>
        <div className="progress-bar-wrap">
          <div className="progress-bar" style={{ width: `${progress_percent}%` }} />
        </div>
        <p className="progress-label">{progress_percent}% пройдено</p>
        {grouped.map((g) => (
          <div key={g.title} className="sidebar-module">
            <h4>{g.title}</h4>
            <ul>
              {g.items.map((l) => (
                <li key={l.id}>
                  <Link
                    to={`/lesson/${l.id}`}
                    className={l.id === current.id ? 'active' : ''}
                  >
                    <span className="type-tag">{TYPE_LABELS[l.lesson_type] || l.lesson_type}</span>
                    {l.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </aside>

      <article className="lesson-main card">
        <header className="lesson-header">
          <span className="badge">{TYPE_LABELS[current.lesson_type]}</span>
          <h1>{current.title}</h1>
          <p className="duration">~{current.duration_minutes} мин</p>
        </header>

        {current.embed_url && (
          <figure className="embed-wrap">
            <iframe src={current.embed_url} title={current.title} allowFullScreen />
          </figure>
        )}

        {current.body && (
          <section className="lesson-content" dangerouslySetInnerHTML={{ __html: current.body }} />
        )}

        {current.test && (
          <section className="test-block">
            <h2>{current.test.title}</h2>
            {current.test.questions.map((q) => (
              <fieldset key={q.id} className="test-question">
                <legend>{q.question}</legend>
                {q.answers.map((a) => (
                  <label key={a.id} className="test-option">
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      checked={answers[q.id] === a.id}
                      onChange={() => setAnswers({ ...answers, [q.id]: a.id })}
                    />
                    {a.text}
                  </label>
                ))}
              </fieldset>
            ))}
            <button type="button" className="btn btn-primary" onClick={handleTestSubmit}>
              Отправить ответы
            </button>
            {testResult && (
              <aside className="test-result">
                <strong>Результат: {testResult.score}/{testResult.max_score} ({testResult.percent}%)</strong>
                <p>{testResult.message}</p>
              </aside>
            )}
          </section>
        )}

        {['exercise', 'case', 'project'].includes(current.lesson_type) && (
          <section className="exercise-block">
            <textarea
              value={exerciseText}
              onChange={(e) => setExerciseText(e.target.value)}
              placeholder="Ваш ответ…"
              rows={8}
            />
            <button type="button" className="btn btn-primary" disabled={saving} onClick={handleExerciseSubmit}>
              {saving ? 'Сохранение…' : 'Сохранить ответ'}
            </button>
            {msg && <p className="success">{msg}</p>}
          </section>
        )}

        <footer className="lesson-nav-buttons">
          {previous_id ? (
            <button type="button" className="btn btn-secondary" onClick={() => navigate(`/lesson/${previous_id}`)}>
              ← Предыдущий
            </button>
          ) : <span />}
          {!current.completed && ['text', 'video', 'audio'].includes(current.lesson_type) && (
            <button type="button" className="btn btn-primary" onClick={handleComplete}>
              Отметить пройденным
            </button>
          )}
          {next_id ? (
            <button type="button" className="btn btn-primary" onClick={() => navigate(`/lesson/${next_id}`)}>
              Следующий →
            </button>
          ) : (
            <Link to="/dashboard" className="btn btn-primary">В личный кабинет</Link>
          )}
        </footer>
      </article>
    </section>
  );
}