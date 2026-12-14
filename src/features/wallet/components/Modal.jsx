import { useEffect } from 'react';
import { X } from 'lucide-react';
import './Modal.css';

export default function Modal({
  title,
  subtitle,
  hideClose = false,
  footerLayout,
  onClose,
  children,
  footer,
}) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal__backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header className={`modal__header${subtitle ? ' modal__header--subtitle' : ''}`}>
          <h2 id="modal-title" className="modal__title">{title}</h2>
          {subtitle && <p className="modal__subtitle">{subtitle}</p>}
          {!hideClose && (
            <button className="modal__close" aria-label="Close" onClick={onClose}>
              <X size={22} strokeWidth={1.75} />
            </button>
          )}
        </header>
        <div className="modal__body">{children}</div>
        <footer className={`modal__footer${footerLayout === 'single' ? ' modal__footer--single' : ''}`}>
          {footer}
        </footer>
      </div>
    </div>
  );
}

export function Field({ label, htmlFor, children, className = '' }) {
  return (
    <div className={`field ${className}`}>
      <label className="field__label" htmlFor={htmlFor}>{label}</label>
      {children}
    </div>
  );
}
