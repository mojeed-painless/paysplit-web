import { ChevronDown } from 'lucide-react';
import StepShell from '../StepShell';

export default function ProfileStep({ data, onChange, onNext, onPrevious, onSkip }) {
  return (
    <StepShell
      title="Profile Basics"
      subtitle="Select your operating region and default currency for salary processing."
      onPrevious={onPrevious}
      onSkip={onSkip}
      footer={
        <button type="button" className="kyc__btn" onClick={onNext}>Continue</button>
      }
    >
      <div className="kyc__field">
        <label className="kyc__label" htmlFor="kyc-country">Country</label>
        <div className="kyc__control">
          <select
            id="kyc-country"
            className="kyc__control-select"
            value={data.country}
            onChange={(e) => onChange({ country: e.target.value })}
          >
            <option>Nigeria</option>
            <option>Ghana</option>
            <option>Kenya</option>
          </select>
          <ChevronDown size={12} />
        </div>
      </div>

      <div className="kyc__field">
        <label className="kyc__label" htmlFor="kyc-phone">Mobile Phone Number</label>
        <div className="kyc__control">
          <span className="kyc__control-prefix">+234 <ChevronDown size={10} /></span>
          <input
            id="kyc-phone"
            className="kyc__control-input"
            type="tel"
            inputMode="tel"
            placeholder="803 456 7890"
            value={data.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
          />
        </div>
      </div>
    </StepShell>
  );
}
