import { useEffect } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { ONBOARDING_STEPS } from '../data.js';
import './Modals.css';

function Overlay({ children, onClose, label, className = '' }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${className}`} role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
    </div>
  );
}

export function ProfileModal({ onClose, onLogout, user = {} }) {
  const fullName = user.fullName || [user.firstName, user.lastName].filter(Boolean).join(' ') || user.name || '—';
  const accountNumber = user.accountNumber || '—';

  return (
    <Overlay onClose={onClose} label="Profile" className="modal--profile">
      <header className="modal__head">
        {user.profileImageUrl ? (
          <img className="modal__avatar" src={user.profileImageUrl} alt={`${fullName} profile`} />
        ) : (
          <span className="modal__avatar" aria-hidden="true">{fullName.charAt(0).toUpperCase()}</span>
        )}
        <div className="modal__who">
          <p className="modal__name">{fullName}</p>
          <p className="modal__tier">{user.tier || 'PaySplit account'}</p>
        </div>
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
          <X size={20} strokeWidth={1.75} />
        </button>
      </header>

      <dl className="modal__details">
        <div className="modal__field">
          <dt className="modal__label">Account Number:</dt>
          <dd className="modal__big">{accountNumber}</dd>
          <button
            type="button"
            className="modal__copy"
            aria-label="Copy account number"
            onClick={() => accountNumber !== '—' && navigator.clipboard?.writeText(accountNumber)}
          >
            <Copy size={18} strokeWidth={2.25} />
          </button>
        </div>
        <div className="modal__field">
          <dt className="modal__label">Account Name:</dt>
          <dd className="modal__value">{fullName}</dd>
        </div>
        <div className="modal__field">
          <dt className="modal__label">Bank Name:</dt>
          <dd className="modal__value">{user.bankName || '—'}</dd>
        </div>
      </dl>

      <footer className="modal__foot">
        <button type="button" className="btn btn--outline modal__btn" onClick={onLogout}>
          Log Out
        </button>
        <button type="button" className="btn btn--primary modal__btn">
          View Profile
        </button>
      </footer>
    </Overlay>
  );
}

export function SignOutModal({ onClose, onConfirm }) {
  return (
    <Overlay onClose={onClose} label="Sign out" className="modal--signout">
      <div className="modal__body">
        <h2 className="modal__title">Sign out of Paysplit?</h2>
        <p className="modal__text">
          If you sign out You’ll need to sign in again to access your account.
        </p>
      </div>
      <footer className="modal__foot">
        <button type="button" className="btn btn--outline modal__btn" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn btn--primary modal__btn" onClick={onConfirm}>
          Sign out
        </button>
      </footer>
    </Overlay>
  );
}

export function OnboardingModal({ onClose, onStartKyc }) {
  const R = 50;
  const C = 2 * Math.PI * R;

  return (
    <Overlay onClose={onClose} label="Complete Onboarding" className="modal--onboarding">
      <header className="modal__bar">
        <h2 className="modal__bar-title">Complete Onboarding</h2>
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
          <X size={20} strokeWidth={1.75} />
        </button>
      </header>

      <div className="onb">
        <section className="onb__intro">
          <div>
            <h3 className="onb__title">Complete your account setup</h3>
            <p className="onb__text">
              Verify your account to upgrade to a Tier 2. Unlock splitting and get a dedicated account number
            </p>
          </div>
          <div className="onb__ring" role="img" aria-label="34 percent complete">
            <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
              <circle cx="60" cy="60" r={R} fill="none" stroke="#e9f5fe" strokeWidth="22" />
              <circle
                cx="60"
                cy="60"
                r={R}
                fill="none"
                stroke="#35a8fa"
                strokeWidth="22"
                strokeDasharray={`${C * 0.25} ${C}`}
                transform="rotate(-90 60 60)"
              />
            </svg>
            <span className="onb__pct">34%</span>
          </div>
        </section>

        <ul className="onb__steps">
          {ONBOARDING_STEPS.map((s) => (
            <li key={s.title} className="onb__step">
              <div>
                <p className="onb__step-title">{s.title}</p>
                <p className="onb__step-body">{s.body}</p>
              </div>
              {s.done ? (
                <span className="onb__done">
                  <span className="onb__done-icon"><Check size={10} strokeWidth={3.5} /></span>
                  Done
                </span>
              ) : (
                s.title === 'Complete KYC' ? (
                  <button type="button" className="btn btn--primary btn--sm onb__start" onClick={onStartKyc}>Start</button>
                ) : (
                  <span className="onb__pending">Coming soon</span>
                )
              )}
            </li>
          ))}
        </ul>
      </div>
    </Overlay>
  );
}
