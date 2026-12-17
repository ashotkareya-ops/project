import './App.css'

const features = [
  {
    id: 'support',
    number: '01',
    title: 'Меры поддержки',
    description:
      'Поиск грантов, субсидий и других программ с учётом особенностей вашего бизнеса.',
    action: 'Подобрать поддержку',
  },
  {
    id: 'applications',
    number: '02',
    title: 'Подготовка заявок',
    description:
      'Информация о необходимых документах, требованиях и этапах подачи заявки.',
    action: 'Подготовить документы',
  },
  {
    id: 'taxes',
    number: '03',
    title: 'Налоги и отчётность',
    description:
      'Справочные материалы и консультации по налогам и отчётности для предпринимателей.',
    action: 'Открыть консультации',
  },
  {
    id: 'assistant',
    number: '04',
    title: 'ИИ-помощник',
    description:
      'Помощь с вопросами о ведении бизнеса и взаимодействии с государственными сервисами.',
    action: 'Задать вопрос',
  },
]

function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Центр поддержки бизнеса — главная">
          <span className="brand-mark">ЦПБ</span>
          <span className="brand-name">Центр поддержки бизнеса</span>
        </a>

        <nav className="main-nav" aria-label="Основная навигация">
          <a href="#services">Возможности</a>
          <a href="#about">О проекте</a>
        </nav>

        <a className="header-link" href="#services">
          Начать <span aria-hidden="true">→</span>
        </a>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-dot" />
              Поддержка предпринимателей в одном месте
            </p>
            <h1>
              Развивайте бизнес.
              <br />
              <span>Находите поддержку.</span>
            </h1>
            <p className="hero-description">
              Помогаем разобраться в мерах государственной поддержки, подготовке
              заявок, налогах и отчётности.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#services">
                Возможности платформы <span aria-hidden="true">→</span>
              </a>
              <a className="button button-secondary" href="#about">
                О проекте
              </a>
            </div>
            <p className="hero-note">
              Информационная платформа для малого и среднего бизнеса
            </p>
          </div>

          <aside className="hero-panel" aria-label="Направления поддержки">
            <div className="panel-topline">
              <span>ЦПБ / НАВИГАЦИЯ</span>
              <span className="panel-status">MVP</span>
            </div>
            <div className="panel-heading">
              <span className="panel-icon" aria-hidden="true">✳</span>
              <div>
                <strong>Всё важное для бизнеса</strong>
                <p>Основные направления платформы</p>
              </div>
            </div>
            <div className="panel-list">
              <a href="#support"><span>01</span> Государственная поддержка <b>↗</b></a>
              <a href="#applications"><span>02</span> Подготовка заявок <b>↗</b></a>
              <a href="#taxes"><span>03</span> Налоги и отчётность <b>↗</b></a>
              <a href="#assistant"><span>04</span> ИИ-помощник <b>↗</b></a>
            </div>
            <div className="panel-footnote">
              <span className="status-dot" />
              Структура платформы
            </div>
          </aside>
        </section>

        <section className="services-section" id="services">
          <div className="section-heading">
            <div>
              <p className="section-kicker">ЧЕМ МЫ ПОМОГАЕМ</p>
              <h2>Инструменты для вашего дела</h2>
            </div>
            <p>
              Основные направления, которые объединяют информацию и поддержку
              предпринимателей.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature-card" id={feature.id} key={feature.id}>
                <div className="feature-card-top">
                  <span className="feature-number">{feature.number}</span>
                  <span className="feature-arrow" aria-hidden="true">↗</span>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <span className="feature-action">{feature.action}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="about-section" id="about">
          <div>
            <p className="section-kicker">О ПРОЕКТЕ</p>
            <h2>Бизнесу проще, когда нужная информация рядом.</h2>
          </div>
          <p>
            «Центр поддержки бизнеса» — учебный проект веб-платформы для МСП,
            индивидуальных предпринимателей и стартапов. Платформа разрабатывается
            поэтапно: от базового интерфейса к поиску мер поддержки и консультационным
            инструментам.
          </p>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#top">ЦПБ</a>
        <span>Центр поддержки бизнеса</span>
        <span>Учебный проект</span>
      </footer>
    </div>
  )
}

export default App
