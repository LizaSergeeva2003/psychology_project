import { FormEvent, useState } from 'react';
import { api } from '../api';

export function ContactsPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [result, setResult] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await api.contact({ name, email, message });
    setResult(res.message);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <>
      <header className="page-header">
        <h1>Контакты</h1>
        <p>Есть вопросы о курсах или платформе? Напишите нам.</p>
      </header>
      <section className="grid-2">
        <article className="card">
          <h2>Обратная связь</h2>
          {result && <p className="success">{result}</p>}
          <form onSubmit={handleSubmit}>
            <p className="form-group">
              <label>Имя</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </p>
            <p className="form-group">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </p>
            <p className="form-group">
              <label>Сообщение</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} required rows={5} />
            </p>
            <button type="submit" className="btn btn-primary">Отправить</button>
          </form>
        </article>
        <article className="card">
          <h2>psychology++</h2>
          <p>Email: hello@psychology-plus.local</p>
          <p>Платформа работает в демо-режиме на localhost.</p>
        </article>
      </section>
    </>
  );
}
