import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, ForumTopic } from '../api';
import { useAuth } from '../AuthContext';

export function ForumTopicPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [topic, setTopic] = useState<ForumTopic | null>(null);
  const [reply, setReply] = useState('');

  const load = () => {
    if (id) api.forumTopic(Number(id)).then(setTopic);
  };

  useEffect(load, [id]);

  const handleReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    await api.createPost(Number(id), reply);
    setReply('');
    load();
  };

  if (!topic) return <p>Загрузка…</p>;

  return (
    <>
      <p><Link to="/forum">← К форуму</Link></p>
      <header className="page-header">
        <h1>{topic.title}</h1>
        <p className="muted">{topic.author_name} · {new Date(topic.created_at).toLocaleString('ru-RU')}</p>
      </header>

      <section>
        {(topic.posts || []).map((p) => (
          <article key={p.id} className="card" style={{ marginBottom: '1rem' }}>
            <p className="muted">{p.author_name} · {new Date(p.created_at).toLocaleString('ru-RU')}</p>
            <p style={{ whiteSpace: 'pre-wrap' }}>{p.content}</p>
          </article>
        ))}
      </section>

      {user && (
        <section className="card">
          <h2>Ответить</h2>
          <form onSubmit={handleReply}>
            <p className="form-group">
              <textarea value={reply} onChange={(e) => setReply(e.target.value)} required rows={4} />
            </p>
            <button type="submit" className="btn btn-primary">Отправить</button>
          </form>
        </section>
      )}
    </>
  );
}
