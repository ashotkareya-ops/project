// components/LegalModal.jsx
import React, { useEffect } from 'react';
import { LEGAL_TEXTS } from './legalTexts';

export default function LegalModal({ type, onClose }) {
  const data = LEGAL_TEXTS[type];

  // Блокируем прокрутку страницы при открытом модальном окне
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  if (!data) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-window" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{data.title}</h2>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Закрыть">
            &times;
          </button>
        </div>
        <div className="modal-body">
          {data.content}
        </div>
      </div>
    </div>
  );
}