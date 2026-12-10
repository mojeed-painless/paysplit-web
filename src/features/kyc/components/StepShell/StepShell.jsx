import { ChevronLeft, ChevronRight } from 'lucide-react';
import './StepShell.css';

export default function StepShell({
  title,
  subtitle,
  onPrevious,
  onSkip,
  footer,
  children,
  disabled = false,
}) {
  return (
    <section className="kyc__step">
      <div className="kyc__step-bar">
        <button type="button" className="kyc__step-nav" onClick={onPrevious} disabled={disabled}>
          <ChevronLeft size={12} /> Previous
        </button>
        <button type="button" className="kyc__step-nav" onClick={onSkip} disabled={disabled}>
          Skip step <ChevronRight size={12} />
        </button>
      </div>

      <div className="kyc__step-body">
        <h2 className="kyc__step-title">{title}</h2>
        <p className="kyc__step-subtitle">{subtitle}</p>
        <div className="kyc__step-content">{children}</div>
        {footer && <div className="kyc__step-footer">{footer}</div>}
      </div>

    </section>
  );
}
