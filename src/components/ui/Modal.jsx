import { useEffect, useRef } from 'react';
import { CloseIcon } from './Icons.jsx';
import './Modal.css';

/**
 * Dialog shell shared by every auth step.
 * `size` is "default" (540px) or "wide" (802px, onboarding).
 * `shift` offsets the dialog from true centre to match the design at 1440×900.
 */
export default function Modal({
  titleId,
  title,
  subtitle,
  size = 'default',
  shift = 0,
  showLogo = true,
  dismissible = true,
  hero,
  initialFocusRef,
  onClose,
  children,
  footer,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    (initialFocusRef?.current || dialogRef.current)?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="modal"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={`modal__dialog modal__dialog--${size}`}
        style={{ '--modal-shift': `${shift}px` }}
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {dismissible && (
          <button type="button" className="modal__close" aria-label="Close dialog" onClick={onClose}>
            <CloseIcon size={20} />
          </button>
        )}

        {hero ? (
          hero
        ) : (
          showLogo && (
            <div className="modal__logo">
              <img className="modal__logo-image" src="/assets/paysplit-logo-dark.png" alt="" />
            </div>
          )
        )}

        <header className="modal__header">
          <h2 id={titleId} className="modal__title">
            {title}
          </h2>
          {subtitle && <p className="modal__subtitle">{subtitle}</p>}
        </header>

        <div className="modal__body">{children}</div>

        {footer && <footer className="modal__footer">{footer}</footer>}
      </div>
    </div>
  );
}
