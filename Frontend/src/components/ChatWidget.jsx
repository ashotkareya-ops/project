import { useEffect, useRef, useState } from 'react';
import { IconBot, IconRefresh, IconDots, IconSend, IconGrant, IconExport, IconCredit, IconChevron } from './Icons';

const INITIAL_MESSAGES = [
  {
    id: 'm1',
    from: 'bot',
    time: '10:30',
    text: 'Здравствуйте! Я ИИ-помощник по мерам поддержки бизнеса. Расскажите о вашем бизнесе, и я подберу для вас доступные программы и меры поддержки.',
  },
  {
    id: 'm2',
    from: 'user',
    time: '10:32',
    text: 'Мы IT-компания на стадии роста, разрабатываем SaaS-продукт. Ищем поддержку для масштабирования и выхода на новые рынки.',
  },
  {
    id: 'm3',
    from: 'bot',
    time: '10:33',
    text: 'На основе вашей информации я нашёл несколько подходящих мер поддержки:',
    cards: [
      {
        icon: IconGrant,
        tint: 'green',
        title: 'Гранты на разработку и внедрение ПО',
        desc: 'До 500 млн ₽ на создание и развитие отечественного ПО',
        link: 'https://rfrit.ru/support-measure/grants/grant-na-razrabotku-otechestvennykh-it-reshenii/',
      },
      {
        icon: IconExport,
        tint: 'purple',
        title: 'Экспортный акселератор',
        desc: 'Поддержка выхода на зарубежные рынки и поиск партнёров',
        link: 'https://www.exportcenter.ru/',
      },
      {
        icon: IconCredit,
        tint: 'orange',
        title: 'Льготные кредиты для IT-компаний',
        desc: 'Ставка от 1 до 5% годовых на развитие и масштабирование',
        link: 'https://digital.gov.ru/ru/activity/directions/942/',
      },
    ],
  },
];

// В деплое (Netlify) относительный путь "/api/chat" ведёт на сам Netlify,
// а не на бэкенд — там прокси нет (он есть только у Vite в dev-режиме).
// Поэтому берём адрес бэкенда из переменной окружения VITE_API_URL,
// а на локальной разработке используем относительный путь через прокси Vite.
const API_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api/chat`
  : '/api/chat';

const ICON_PALETTE = [
  { icon: IconGrant, tint: 'green' },
  { icon: IconExport, tint: 'purple' },
  { icon: IconCredit, tint: 'orange' },
];

// Ответ бэкенда содержит только title/desc — подставляем иконку и цвет по порядку карточки.
function decorateCards(cards) {
  return cards.map((card, i) => ({
    ...card,
    icon: ICON_PALETTE[i % ICON_PALETTE.length].icon,
    tint: ICON_PALETTE[i % ICON_PALETTE.length].tint,
  }));
}

function formatTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function ChatWidget() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [value, setValue] = useState('');
  const [typing, setTyping] = useState(false);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, typing]);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = value.trim();
    if (!text) return;

    const userMsg = { id: `u-${Date.now()}`, from: 'user', time: formatTime(), text };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setValue('');
    setTyping(true);

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map(({ from, text: t }) => ({ from, text: t })),
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `Сервер вернул ошибку ${res.status}`);
      }

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          from: 'bot',
          time: formatTime(),
          text: data.reply,
          cards: data.cards && data.cards.length ? decorateCards(data.cards) : undefined,
          links: data.links && data.links.length ? data.links : undefined,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          from: 'bot',
          time: formatTime(),
          text: 'Не удалось получить ответ от ИИ-помощника. Проверьте, что Python-бэкенд запущен, и попробуйте ещё раз.',
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const handleReset = () => {
    setMessages(INITIAL_MESSAGES);
    setValue('');
    setTyping(false);
  };

  return (
    <div className="chat">
      <div className="chat__header">
        <div className="chat__who">
          <span className="chat__avatar">
            <IconBot size={20} />
          </span>
          <div>
            <div className="chat__name">ИИ-помощник</div>
            <div className="chat__status">
              <span className="dot" /> Онлайн
            </div>
          </div>
        </div>
        <div className="chat__tools">
          <button type="button" aria-label="Начать заново" onClick={handleReset}>
            <IconRefresh />
          </button>
          <button type="button" aria-label="Ещё">
            <IconDots />
          </button>
        </div>
      </div>

      <div className="chat__body" ref={bodyRef}>
        {messages.map((m) => (
          <div key={m.id} className={`bubble bubble--${m.from}`}>
            {m.from === 'bot' && (
              <span className="bubble__avatar">
                <IconBot size={16} />
              </span>
            )}
            <div className="bubble__content">
              <p>{m.text}</p>

              {m.cards && (
                <div className="cards">
                  {m.cards.map((card) =>
                    card.link ? (
                      <a
                        href={card.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`card card--${card.tint}`}
                        key={card.title}
                      >
                        <span className="card__icon">
                          <card.icon size={18} />
                        </span>
                        <span className="card__text">
                          <span className="card__title">{card.title}</span>
                          <span className="card__desc">{card.desc}</span>
                        </span>
                        <IconChevron size={16} color="#94A3B8" />
                      </a>
                    ) : (
                      <div className={`card card--${card.tint}`} key={card.title}>
                        <span className="card__icon">
                          <card.icon size={18} />
                        </span>
                        <span className="card__text">
                          <span className="card__title">{card.title}</span>
                          <span className="card__desc">{card.desc}</span>
                        </span>
                      </div>
                    )
                  )}
                </div>
              )}

              {m.links && (
                <div className="ref-links">
                  {m.links.map((link) => (
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="ref-link" key={link.url}>
                      🔗 {link.title}
                    </a>
                  ))}
                </div>
              )}

              <span className="bubble__time">
                {m.time}
                {m.from === 'user' && ' ✓✓'}
              </span>
            </div>
          </div>
        ))}

        {typing && (
          <div className="bubble bubble--bot">
            <span className="bubble__avatar">
              <IconBot size={16} />
            </span>
            <div className="bubble__content">
              <span className="typing">
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>
        )}
      </div>

      <form className="chat__input" onSubmit={handleSend}>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Опишите ваш бизнес или задайте вопрос..."
          aria-label="Сообщение ИИ-помощнику"
        />
        <button type="submit" aria-label="Отправить" disabled={!value.trim()}>
          <IconSend />
        </button>
      </form>
      <p className="chat__disclaimer">ИИ может допускать неточности. Рекомендуем проверять информацию.</p>
    </div>
  );
}