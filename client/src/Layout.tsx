import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import './Layout.css';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="layout">
      <header className="header">
        <Link to="/" className="logo">
          psychology<span>++</span>
        </Link>
        <nav className="nav">
          <NavLink to="/">Главная</NavLink>
          <NavLink to="/catalog">Каталог</NavLink>
          <NavLink to="/about">О платформе</NavLink>
          <NavLink to="/forum">Форум</NavLink>
          <NavLink to="/diary">Дневник</NavLink>
          <NavLink to="/contacts">Контакты</NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard">Личный кабинет</NavLink>
              <button type="button" className="btn-link" onClick={handleLogout}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Вход</NavLink>
              <NavLink to="/register" className="btn-primary-nav">
                Регистрация
              </NavLink>
            </>
          )}
        </nav>
      </header>
      <main className="main">{children}</main>
      <footer className="footer">
        <p>© 2026 psychology++ — платформа онлайн-курсов по психологии</p>
      </footer>
    </div>
  );
}
