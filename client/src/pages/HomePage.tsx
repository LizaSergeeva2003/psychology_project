import { Link } from 'react-router-dom';
import './HomePage.css';

export function HomePage() {
  return (
    <>
      <section className="hero card">
        <h1>psychology++</h1>
        <p className="hero-sub">
          Платформа онлайн-курсов по психологическому благополучию для студентов.
          Короткие модули, практические упражнения и поддержка на пути к балансу.
        </p>
        <p className="hero-actions">
          <Link to="/catalog" className="btn btn-primary">Смотреть курсы</Link>
          {' '}
          <Link to="/register" className="btn btn-secondary">Начать обучение</Link>
        </p>
      </section>

      <section className="features grid-2" style={{ marginTop: '2rem' }}>
        <article className="card">
          <h3>Микролернинг</h3>
          <p>Уроки по 15–20 минут — удобно совмещать с учёбой в вузе.</p>
        </article>
        <article className="card">
          <h3>Практика</h3>
          <p>Упражнения, кейсы и техники, которые можно применять сразу.</p>
        </article>
        <article className="card">
          <h3>Самодиагностика</h3>
          <p>Тесты для отслеживания уровня благополучия и прогресса.</p>
        </article>
        <article className="card">
          <h3>Конфиденциальность</h3>
          <p>Дневник рефлексии и личный кабинет — только для вас.</p>
        </article>
      </section>

      <section className="card" style={{ marginTop: '2rem' }}>
        <h2>Флагманский курс</h2>
        <p>
          <strong>Основы психологического благополучия и стресс-менеджмента для студентов</strong> —
          6 недель, 8 модулей, видеолекции, медитации и итоговый сертификат.
        </p>
        <Link to="/courses/stress-management" className="btn btn-primary">Подробнее о курсе</Link>
      </section>
    </>
  );
}
