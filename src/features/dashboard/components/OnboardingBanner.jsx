import { ArrowRight, FileText } from 'lucide-react';
import './OnboardingBanner.css';

export default function OnboardingBanner({ onOpen }) {
  return (
    <section className="onboard-banner" aria-label="Onboarding">
      <span className="onboard-banner__icon" aria-hidden="true">
        <FileText size={28} strokeWidth={1.5} />
      </span>
      <div className="onboard-banner__copy">
        <h2 className="onboard-banner__title">
          <span className="onboard-banner__title-accent">Complete</span> Onboarding
        </h2>
        <p className="onboard-banner__text">
          Verify your account to unlock splitting and get a dedicated account number
        </p>
      </div>
      <button type="button" className="btn btn--primary onboard-banner__cta" onClick={onOpen}>
        Complete Onboarding <ArrowRight size={16} strokeWidth={1.75} />
      </button>
    </section>
  );
}
