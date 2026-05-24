import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, ApiError } from '../AuthContext';
import './AuthPage.css';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка входа');
    }
  };

  return (
    <article className="card auth-card">
      <h1>Вход</h1>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <p className="form-group">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </p>
        <p className="form-group">
          <label>Пароль</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </p>
        <button type="submit" className="btn btn-primary">Войти</button>
      </form>
      <p className="auth-footer">Нет аккаунта? <Link to="/register">Регистрация</Link></p>
    </article>
  );
}
