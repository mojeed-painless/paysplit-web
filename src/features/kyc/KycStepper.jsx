import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleDot,
  FileText,
  Menu,
  RefreshCw,
  Search,
  UploadCloud,
  User,
  X,
} from 'lucide-react';
import './KycStepper.css';

const STEPS = ['Profile Basics', 'Identity Verification', 'Biometrics Liveness'];

function KycNavbar() {
  const [open, setOpen] = useState(false);
  const { user: authUser } = useAuth();
  const user = authUser?.user || authUser?.data?.user || authUser || {};
  const firstName = user.firstName || user.name || 'Account';
  const links = ['Dashboard', 'Transactions', 'My Wallet', 'Split Rules'];

  return (
    <header className="kyc-navbar">
      <div className="kyc-navbar__brand">
        <span className="kyc-navbar__logo" aria-hidden="true"><Check size={12} strokeWidth={3} /></span>
        Paysplit
      </div>
      <nav id="kyc-primary-nav" className={`kyc-navbar__menu${open ? ' kyc-navbar__menu--open' : ''}`} aria-label="Primary">
        {links.map((label, index) => (
          index === 0 ? (
            <Link key={label} to="/dashboard" className="kyc-navbar__link kyc-navbar__link--active">
              {label}
            </Link>
          ) : (
            <span key={label} className="kyc-navbar__link" aria-disabled="true">
              {label}
            </span>
          )
        ))}
      </nav>
      <div className="kyc-navbar__actions">
        <button type="button" className="kyc-navbar__icon" aria-label="Refresh"><RefreshCw size={14} /></button>
        <button type="button" className="kyc-navbar__icon" aria-label="Search"><Search size={14} /></button>
        <div className="kyc-navbar__user"><User size={14} /><span>{firstName}</span><ChevronDown size={12} /></div>
        <button
          type="button"
          className="kyc-navbar__toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="kyc-primary-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>
    </header>
  );
}

function Stepper({ current }) {
  return (
    <aside className="kyc-stepper" aria-label="KYC progress">
      <div className="kyc-stepper__illustration" aria-hidden="true"><FileText size={28} strokeWidth={1.25} /></div>
      <ol className="kyc-stepper__list">
        {STEPS.map((label, index) => {
          const state = index < current ? 'done' : index === current ? 'current' : 'upcoming';
          return (
            <li key={label} className={`kyc-stepper__item kyc-stepper__item--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="kyc-stepper__marker" aria-hidden="true">
                {state === 'done' ? <Check size={10} strokeWidth={3} /> : state === 'current' ? <span className="kyc-stepper__dot" /> : null}
              </span>
              <span className="kyc-stepper__label">{label}</span>
            </li>
          );
        })}
      </ol>
      <p className="kyc-stepper__note">We’ll use this number for verification and messages about your account.</p>
    </aside>
  );
}

function Field({ id, label, hint, children }) {
  return (
    <div className="kyc-field">
      {label && <label className="kyc-field__label" htmlFor={id}>{label}</label>}
      {children}
      {hint && <p className="kyc-field__hint">{hint}</p>}
    </div>
  );
}

function WizardCard({ title, subtitle, actionLabel, onAction, onPrevious, onSkip, children }) {
  return (
    <section className="kyc-wizard">
      <div className="kyc-wizard__bar">
        <button type="button" className="kyc-button kyc-button--link" onClick={onPrevious}><ChevronLeft size={10} /> Previous</button>
        <button type="button" className="kyc-button kyc-button--link kyc-button--accent" onClick={onSkip}>Skip step <ChevronRight size={10} /></button>
      </div>
      <div className="kyc-wizard__body">
        <h2 className="kyc-wizard__title">{title}</h2>
        <p className="kyc-wizard__subtitle">{subtitle}</p>
        <div className="kyc-wizard__content">{children}</div>
        <div className="kyc-wizard__footer">
          <button type="button" className="kyc-button kyc-button--primary kyc-button--block" onClick={onAction}>{actionLabel}</button>
        </div>
      </div>
    </section>
  );
}

function Choice({ selected, title, description, onClick }) {
  const Radio = selected ? CircleDot : Circle;
  return (
    <button type="button" className={`kyc-choice${selected ? ' kyc-choice--selected' : ''}`} aria-pressed={selected} onClick={onClick}>
      <span><span className="kyc-choice__title">{title}</span><span className="kyc-choice__description">{description}</span></span>
      <Radio className="kyc-choice__radio" size={12} aria-hidden="true" />
    </button>
  );
}

function Segmented({ options, value, onChange }) {
  return (
    <div className="kyc-segmented" role="group">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          className={`kyc-segmented__option${value === option ? ' kyc-segmented__option--selected' : ''}`}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export default function KycStepper({ onComplete }) {
  const [step, setStep] = useState(0);
  const [otpOpen, setOtpOpen] = useState(false);
  const [approved, setApproved] = useState(false);
  const [data, setData] = useState({
    country: 'Nigeria',
    phone: '',
    region: 'ng',
    idNumber: '',
    localMethod: 'Bank Verification Number (BVN)',
    internationalMethod: 'Passport',
  });

  const patch = (changes) => setData((current) => ({ ...current, ...changes }));
  const next = () => setStep((current) => Math.min(current + 1, 2));
  const previous = () => setStep((current) => Math.max(current - 1, 0));
  const local = data.region === 'ng';

  return (
    <div className="kyc-page">
      <KycNavbar />
      <main className="kyc">
        <div className="kyc__header">
          <h1 className="kyc__title">Complete KYC</h1>
          <p className="kyc__crumbs"><a href="#" onClick={(event) => { event.preventDefault(); onComplete(); }}>Dashboard</a> / Onboarding</p>
        </div>
        <div className="kyc__layout">
          <Stepper current={step} />

          {step === 0 && (
            <WizardCard title="Profile Basics" subtitle="Select your operating region and default currency for salary processing." actionLabel="Continue" onAction={next} onPrevious={previous} onSkip={next}>
              <Field id="kyc-country" label="Country">
                <div className="kyc-field__control">
                  <select id="kyc-country" className="kyc-field__select" value={data.country} onChange={(event) => patch({ country: event.target.value })}>
                    <option>Nigeria</option>
                    <option>Ghana</option>
                    <option>Kenya</option>
                  </select>
                  <ChevronDown size={12} aria-hidden="true" />
                </div>
              </Field>
              <Field id="kyc-phone" label="Mobile Phone Number" hint="We’ll use this number for verification and messages about your account.">
                <div className="kyc-field__control">
                  <span className="kyc-field__prefix">+234 <ChevronDown size={10} aria-hidden="true" /></span>
                  <input id="kyc-phone" className="kyc-field__input" type="tel" placeholder="803 456 7890" value={data.phone} onChange={(event) => patch({ phone: event.target.value })} />
                </div>
              </Field>
            </WizardCard>
          )}

          {step === 1 && (
            <WizardCard
              title="Select Verification Region"
              subtitle="Provide government identification credentials corresponding to your country."
              actionLabel={local ? `Verify ${data.localMethod === 'National ID (NIN)' ? 'NIN' : 'BVN'}` : 'Submit for verification'}
              onAction={local ? () => setOtpOpen(true) : next}
              onPrevious={previous}
              onSkip={next}
            >
              <div className="kyc-choice-group">
                <Choice selected={local} title="Nigeria Identity" description="BVN + NIN" onClick={() => patch({ region: 'ng' })} />
                <Choice selected={!local} title="International ID" description="Passport / Driver's License" onClick={() => patch({ region: 'intl' })} />
              </div>
              <Field label="Select Identity Verification Method *">
                {local ? (
                  <Segmented options={['Bank Verification Number (BVN)', 'National ID (NIN)']} value={data.localMethod} onChange={(value) => patch({ localMethod: value })} />
                ) : (
                  <Segmented options={['Passport', 'Driver’s License']} value={data.internationalMethod} onChange={(value) => patch({ internationalMethod: value })} />
                )}
              </Field>
              {local ? (
                <Field id="kyc-id-number" hint="Dial *565*0# on your registered mobile number to check BVN. Your identifier is strictly encrypted and transmitted via secure TLS to the approved verification provider.">
                  <div className="kyc-field__control">
                    <input id="kyc-id-number" aria-label="Identification number" className="kyc-field__input" inputMode="numeric" placeholder="e.g. 22234918239" value={data.idNumber} onChange={(event) => patch({ idNumber: event.target.value })} />
                  </div>
                </Field>
              ) : (
                <label className="kyc-dropzone">
                  <span className="kyc-dropzone__icon"><UploadCloud size={12} aria-hidden="true" /></span>
                  <span className="kyc-dropzone__title">Click to upload or drag and drop</span>
                  <span className="kyc-dropzone__meta">PNG, JPG (up to 2MB)</span>
                  <input type="file" accept="image/png,image/jpeg" className="visually-hidden" />
                </label>
              )}
            </WizardCard>
          )}

          {step === 2 && (
            <WizardCard title="Biometric Liveness Verification" subtitle="Ensure you are in good lighting. Look directly into the camera frame." actionLabel="Take shot" onAction={() => setApproved(true)} onPrevious={previous} onSkip={onComplete}>
              <div className="kyc-camera">
                <div className="kyc-camera__frame">
                  <div className="kyc-camera__placeholder" aria-label="Live camera preview placeholder" />
                </div>
                <p className="kyc-camera__caption">Position your face inside the oval</p>
              </div>
            </WizardCard>
          )}
        </div>
      </main>

      {otpOpen && (
        <div className="kyc-modal" role="dialog" aria-modal="true" aria-labelledby="otp-title">
          <div className="kyc-modal__dialog">
            <h2 id="otp-title" className="kyc-modal__title">Verify BVN</h2>
            <p className="kyc-modal__text">We’ve sent a code to ********78</p>
            <div className="kyc-otp">
              {['1', '8', '4', '2', '6', '9'].map((digit, index) => (
                <input key={index} className="kyc-otp__digit" inputMode="numeric" maxLength={1} defaultValue={digit} aria-label={`Digit ${index + 1}`} />
              ))}
            </div>
            <p className="kyc-modal__resend">Didn’t get a code? <button type="button" className="kyc-button kyc-button--link kyc-button--accent">Click to resend.</button></p>
            <button type="button" className="kyc-button kyc-button--primary kyc-button--block" onClick={() => { setOtpOpen(false); next(); }}>Verify BVN phone number</button>
          </div>
        </div>
      )}

      {approved && (
        <div className="kyc-modal" role="dialog" aria-modal="true" aria-labelledby="approved-title">
          <div className="kyc-modal__dialog">
            <div className="kyc-modal__badge"><Check size={20} strokeWidth={3} aria-hidden="true" /></div>
            <h2 id="approved-title" className="kyc-modal__title">Identity Approved</h2>
            <p className="kyc-modal__text">Your BVN and liveness check have been authenticated by the provider.</p>
            <button type="button" className="kyc-button kyc-button--primary kyc-button--block" onClick={() => { setApproved(false); onComplete(); }}>Continue to Setup Checklist</button>
          </div>
        </div>
      )}
    </div>
  );
}
