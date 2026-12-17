import { useState } from 'react';
import { LEGAL_TEXTS } from '../legalTexts';
import './footer.css';

const NAV = [
  { label: 'О проекте', href: '#about' },
  { label: 'Как это работает', href: '#how' },
  { label: 'Вопросы и ответы', href: '#faq' },
  { label: 'Контакты', href: '#contacts' },
];

const LINKS = [
  { label: 'Каталог мер поддержки', href: '#' },
  { label: 'Новости и обновления', href: '#' },
  { label: 'Истории успеха', href: '#' },
  { label: 'Обратная связь', href: '#' },
];

export default function Footer() {
  // Состояние: null (закрыто), 'privacy' (политика) или 'terms' (соглашение)
  const [modalType, setModalType] = useState(null);

  const openModal = (type) => setModalType(type);
  const closeModal = () => setModalType(null);

  return (
    <footer className="footer" id="contacts">
      <div className="container footer__grid">
        <div className="footer__brand">
          <div className="logo logo--light">
            <span className="logo__mark" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 2 3 6.5v6c0 5 3.8 8.7 9 9.5 5.2-.8 9-4.5 9-9.5v-6L12 2Z" fill="#2563EB" />
                <path d="M8.5 12.2l2.3 2.3L16 9.3" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="logo__text">
              Меры поддержки
              <br />
              бизнеса
            </span>
          </div>
          <p>Ваш надёжный помощник в поиске мер поддержки для развития бизнеса</p>
          <div className="footer__social" aria-label="Социальные сети">
            <a href="#" aria-label="ВКонтакте">
              VK
            </a>
            <a href="#" aria-label="Telegram">
              TG
            </a>
            <a href="#" aria-label="YouTube">
              YT
            </a>
          </div>
        </div>

        <div>
          <h3>Навигация</h3>
          <ul>
            {NAV.map((l) => (
              <li key={l.label}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3>Полезные ссылки</h3>
          <ul>
            {LINKS.map((l) => (
              <li key={l.label}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3>Контакты</h3>
          <ul className="footer__contacts">
            <li>8 800 123-45-67</li>
            <li>support@business-support.ru</li>
            <li>Пн–Пт: 9:00–18:00</li>
          </ul>
        </div>
      </div>

      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} Меры поддержки бизнеса. Все права защищены.</span>
        <div className="footer__legal">
          {/* Ссылки заменены на кнопки для вызова модального окна */}
          <button 
            type="button" 
            onClick={() => openModal('privacy')} 
            className="footer__legal-btn"
          >
            Политика конфиденциальности
          </button>
          <button 
            type="button" 
            onClick={() => openModal('terms')} 
            className="footer__legal-btn"
          >
            Пользовательское соглашение
          </button>
        </div>
      </div>

      {/* Модальное окно (рендерится только когда modalType не равен null) */}
      {modalType && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close" 
              onClick={closeModal} 
              aria-label="Закрыть"
            >
              &times;
            </button>
            <h2>{LEGAL_TEXTS[modalType].title}</h2>
            <div className="modal-text">
              {LEGAL_TEXTS[modalType].content}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}