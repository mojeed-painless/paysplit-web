import { useEffect, useRef, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { ONBOARDING_STEPS } from '../data.js';
import SetupWizard from '../setup-checklist/components/SetupWizard.jsx';
import { getKycStatusLabel } from '../../../utils/kycHelpers.js';
import './Modals.css';

function copyTextFallback(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  try {
    textarea.focus();
    textarea.select();
    if (!document.execCommand('copy')) {
      throw new Error('The browser rejected the clipboard copy request.');
    }
  } finally {
    textarea.remove();
  }
}

async function copyTextToClipboard(text) {
  if (typeof globalThis.navigator?.clipboard?.writeText === 'function') {
    try {
      await globalThis.navigator.clipboard.writeText(text);
      return;
    } catch {
      copyTextFallback(text);
      return;
    }
  }

  copyTextFallback(text);
}

function Overlay({
  children,
  onClose,
  label,
  className = '',
  overlayClassName = '',
  closeOnBackdrop = true,
}) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className={`overlay ${overlayClassName}`}
      onMouseDownCapture={(event) => {
        if (!closeOnBackdrop && event.target === event.currentTarget) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      onMouseDown={(event) => {
        if (event.target !== event.currentTarget) {
          return;
        }
        if (closeOnBackdrop) {
          onClose();
        } else {
          event.stopPropagation();
        }
      }}
      onClickCapture={(event) => {
        if (!closeOnBackdrop && event.target === event.currentTarget) {
          event.stopPropagation();
        }
      }}
    >
      <div className={`modal ${className}`} role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
    </div>
  );
}

export function ProfileModal({ onClose, onLogout, user = {} }) {
  const [copyFeedback, setCopyFeedback] = useState('');
  const [copyFailed, setCopyFailed] = useState(false);
  const [copyFeedbackVisible, setCopyFeedbackVisible] = useState(false);
  const copyFeedbackTimer = useRef(null);
  const fullName = user.fullName || [user.firstName, user.lastName].filter(Boolean).join(' ') || user.name || '—';
  const firstFundingAccount = Array.isArray(user.fundingAccounts)
    ? user.fundingAccounts[0]
    : null;
  const accountNumber =
    user.accountNumber ||
    (typeof firstFundingAccount === 'string'
      ? firstFundingAccount
      : firstFundingAccount?.accountNumber) ||
    '—';

  useEffect(() => () => {
    if (copyFeedbackTimer.current) {
      clearTimeout(copyFeedbackTimer.current);
    }
  }, []);

  const showCopyFeedback = (message, failed = false) => {
    setCopyFeedback(message);
    setCopyFailed(failed);
    setCopyFeedbackVisible(true);
    if (copyFeedbackTimer.current) {
      clearTimeout(copyFeedbackTimer.current);
    }
    copyFeedbackTimer.current = setTimeout(() => {
      setCopyFeedbackVisible(false);
    }, 2000);
  };

  const handleCopyAccountNumber = async () => {
    const accountNumberToCopy = String(accountNumber).trim();

    if (!accountNumberToCopy || accountNumberToCopy === '—') {
      showCopyFeedback('Account number is unavailable.', true);
      return;
    }

    try {
      await copyTextToClipboard(accountNumberToCopy);
      showCopyFeedback('Account number copied.');
    } catch {
      showCopyFeedback('Could not copy account number. Please copy it manually.', true);
    }
  };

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
          <p className="modal__tier">{user.tier || 'Tier 1'}</p>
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
            onClick={handleCopyAccountNumber}
            disabled={!accountNumber || accountNumber === '—'}
          >
            <Copy size={18} strokeWidth={2.25} />
          </button>
          <p
            className={[
              'modal__copy-feedback',
              copyFeedbackVisible && 'modal__copy-feedback--visible',
              copyFailed && 'modal__copy-feedback--error',
            ].filter(Boolean).join(' ')}
            role={copyFeedbackVisible ? (copyFailed ? 'alert' : 'status') : undefined}
            aria-hidden={!copyFeedbackVisible}
          >
            {copyFeedback}
          </p>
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

export function OnboardingModal({
  onClose,
  onStartKyc,
  onRefreshDashboard,
  setupChecklistCompleted = false,
  onSetupChecklistComplete,
  progress,
  user = {},
}) {
  const [checklistOpen, setChecklistOpen] = useState(false);
  const R = 50;
  const C = 2 * Math.PI * R;
  const onboarding =
    user.onboarding && typeof user.onboarding === 'object' ? user.onboarding : {};
  const kycStep = Array.isArray(onboarding.steps)
    ? onboarding.steps.find((step) => /kyc|verify|identity/i.test(`${step.key || ''} ${step.title || ''}`))
    : null;
  const verificationStatusValue =
    user.kycStatus ??
    onboarding.kycStatus ??
    user.verificationStatus ??
    onboarding.verificationStatus ??
    user.providerStatus ??
    onboarding.providerStatus ??
    user.kyc?.status ??
    onboarding.kyc?.status ??
    user.verification?.status ??
    onboarding.verification?.status ??
    kycStep?.status ??
    user.overallStatus ??
    onboarding.overallStatus;
  const verificationStatus = getKycStatusLabel({ kycStatus: verificationStatusValue });
  const kycVerified =
    verificationStatus === 'Approved' ||
    user.kycVerified === true ||
    user.isKycVerified === true ||
    onboarding.kycVerified === true ||
    onboarding.isKycVerified === true ||
    kycStep?.completed === true ||
    kycStep?.done === true;
  const sourceSteps = progress?.steps?.length
    ? progress.steps
    : ONBOARDING_STEPS.map((step) => ({
        key: step.title,
        title: step.title,
        description: step.body,
        completed: step.done,
      }));
  const steps = sourceSteps.map((step) =>
    kycVerified && /kyc|verify|identity/i.test(`${step.key} ${step.title}`)
      ? { ...step, completed: true }
      : setupChecklistCompleted &&
          /checklist|setup|income|salary|wallet|recipient|beneficiar|split|rule/i.test(
            `${step.key || ''} ${step.title || ''}`
          )
        ? { ...step, completed: true }
      : step
  );
  const stepsPercentage = Math.round(
    (steps.filter((step) => step.completed).length / steps.length) * 100
  );
  const rawPercentage = progress?.percentage == null
    ? stepsPercentage
    : kycVerified
      ? Math.max(Number(progress.percentage) || 0, stepsPercentage)
      : progress.percentage;
  const percentage = Math.min(100, Math.max(0, rawPercentage));
  const handleChecklistClose = () => {
    setChecklistOpen(false);
    onClose();
  };
  const handleChecklistComplete = () => {
    onSetupChecklistComplete?.();
    handleChecklistClose();
  };

  return (
    <>
      {!checklistOpen && (
        <Overlay
          onClose={onClose}
          label="Complete Onboarding"
          className="modal--onboarding"
        >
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
              <div
                className="onb__ring"
                role="img"
                aria-label={`${percentage} percent complete`}
              >
                <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
                  <circle cx="60" cy="60" r={R} fill="none" stroke="#e9f5fe" strokeWidth="22" />
                  <circle
                    cx="60"
                    cy="60"
                    r={R}
                    fill="none"
                    stroke="#35a8fa"
                    strokeWidth="22"
                    strokeDasharray={`${C * Math.min(100, Math.max(0, percentage)) / 100} ${C}`}
                    transform="rotate(-90 60 60)"
                  />
                </svg>
                <span className="onb__pct">{percentage}%</span>
              </div>
            </section>

            <ul className="onb__steps">
              {steps.map((step) => {
                const isKycStep = /kyc|verify|identity/i.test(`${step.key} ${step.title}`);
                return (
                  <li key={step.key} className="onb__step">
                    <div>
                      <p className="onb__step-title">{step.title}</p>
                      <p className="onb__step-body">{step.description}</p>
                    </div>
                    {step.completed ? (
                      <span className="onb__done">
                        <span className="onb__done-icon"><Check size={10} strokeWidth={3.5} /></span>
                        Done
                      </span>
                    ) : (
                      isKycStep ? (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm onb__start"
                          onClick={onStartKyc}
                        >
                          Start
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm onb__start"
                          onClick={() => setChecklistOpen(true)}
                        >
                          Start
                        </button>
                      )
                    )
                  }
                  </li>
                );
              })}
            </ul>
          </div>
        </Overlay>
      )}

      {checklistOpen && (
        <Overlay
          onClose={handleChecklistClose}
          label="Configure your Salary Partitions"
          className="modal--setup-checklist"
          overlayClassName="overlay--checklist"
          closeOnBackdrop={false}
        >
          <SetupWizard
            onComplete={handleChecklistComplete}
            onRefreshDashboard={onRefreshDashboard}
          />
        </Overlay>
      )}
    </>
  );
}
