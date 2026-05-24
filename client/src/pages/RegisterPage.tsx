import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, ApiError } from '../AuthContext';
import './AuthPage.css';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register(email, name, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка регистрации');
    }
  };

  return (
    <article className="card auth-card">
      <h1>Регистрация</h1>
      {error && <p className="error">{error}</p>}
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
          <label>Пароль (мин. 6 символов)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        </p>
        <button type="submit" className="btn btn-primary">Зарегистрироваться</button>
      </form>
      <p className="auth-footer">Уже есть аккаунт? <Link to="/login">Вход</Link></p>
    </article>
  );
}
