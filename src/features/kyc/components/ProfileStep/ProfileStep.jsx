import { ChevronDown } from 'lucide-react';
import StepShell from '../StepShell';
import { normalizeKycCountries } from '../../../../utils/kycHelpers.js';

export default function ProfileStep({
  data,
  countries,
  submitting,
  onChange,
  onNext,
  onPrevious,
  onSkip,
}) {
  const countryOptions = normalizeKycCountries(countries);
  const selectedCountry = countryOptions.find(
    (country) => country.countryCode === data.countryCode
  ) || countryOptions[0];

  return (
    <StepShell
      title="Profile Basics"
      subtitle="Select your operating region and default currency for salary processing."
      disabled={submitting}
      onPrevious={onPrevious}
      onSkip={onSkip}
      footer={
        <button type="button" className="kyc__btn" onClick={onNext} disabled={submitting}>
          {submitting ? 'Saving…' : 'Continue'}
        </button>
      }
    >
      <div className="kyc__field">
        <label className="kyc__label" htmlFor="kyc-country">Country</label>
        <div className="kyc__control">
          <select
            id="kyc-country"
            className="kyc__control-select"
            value={selectedCountry.countryCode}
            onChange={(e) => onChange({ countryCode: e.target.value })}
          >
            {countryOptions.map((country) => (
              <option key={country.countryCode} value={country.countryCode}>
                {country.name}
              </option>
            ))}
          </select>
          <ChevronDown size={12} />
        </div>
      </div>

      <div className="kyc__field">
        <label className="kyc__label" htmlFor="kyc-phone">Mobile Phone Number</label>
        <div className="kyc__control">
          <span className="kyc__control-prefix">
            {selectedCountry.dialCode} <ChevronDown size={10} />
          </span>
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
