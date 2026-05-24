import { FormEvent, useEffect, useState } from 'react';
import { api, DiaryEntry } from '../api';
import { useAuth } from '../AuthContext';

export function DiaryPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api.diary().then(setEntries);

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await api.createDiary({ title, content });
    setTitle('');
    setContent('');
    setMsg('Запись сохранена');
    load();
  };

  return (
    <>
      <header className="page-header">
        <h1>Дневник рефлексии</h1>
        <p>Конфиденциальное пространство для ваших мыслей и наблюдений, {user?.name}.</p>
      </header>

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2>Новая запись</h2>
        {msg && <p className="success">{msg}</p>}
        <form onSubmit={handleSubmit}>
          <p className="form-group">
            <label>Заголовок</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </p>
          <p className="form-group">
            <label>Запись</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={6} />
          </p>
          <button type="submit" className="btn btn-primary">Сохранить</button>
        </form>
      </section>

      <section>
        <h2>Мои записи</h2>
        {entries.length === 0 ? (
          <p className="muted">Пока нет записей</p>
        ) : (
          entries.map((e) => (
            <article key={e.id} className="card" style={{ marginBottom: '1rem' }}>
              <h3>{e.title}</h3>
              <p className="muted">{new Date(e.created_at).toLocaleString('ru-RU')}</p>
              <p style={{ whiteSpace: 'pre-wrap' }}>{e.content}</p>
            </article>
          ))
        )}
      </section>
    </>
  );
}
