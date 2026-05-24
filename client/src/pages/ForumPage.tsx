import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ForumTopic } from '../api';

export function ForumPage() {
  const [topics, setTopics] = useState<ForumTopic[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [showForm, setShowForm] = useState(false);

  const load = () => api.forumTopics().then(setTopics);

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await api.createTopic({ title, content, course_id: 1 });
    setTitle('');
    setContent('');
    setShowForm(false);
    load();
  };

  return (
    <>
      <header className="page-header">
        <h1>Форум курса</h1>
        <p>Обсуждение тем психологического благополучия. Будьте уважительны друг к другу.</p>
      </header>

      <button type="button" className="btn btn-primary" style={{ marginBottom: '1.5rem' }} onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Отмена' : 'Новая тема'}
      </button>

      {showForm && (
        <section className="card" style={{ marginBottom: '1.5rem' }}>
          <form onSubmit={handleCreate}>
            <p className="form-group">
              <label>Тема</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </p>
            <p className="form-group">
              <label>Сообщение</label>
              <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={4} />
            </p>
            <button type="submit" className="btn btn-primary">Опубликовать</button>
          </form>
        </section>
      )}

      <section className="topic-list">
        {topics.map((t) => (
          <article key={t.id} className="card" style={{ marginBottom: '1rem' }}>
            <h2><Link to={`/forum/${t.id}`}>{t.title}</Link></h2>
            <p className="muted">{t.author_name} · {new Date(t.created_at).toLocaleString('ru-RU')} · {t.posts_count} сообщ.</p>
          </article>
        ))}
      </section>
    </>
  );
}
