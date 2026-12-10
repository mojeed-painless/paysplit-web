import { ChevronDown } from 'lucide-react';
import StepShell from '../StepShell';

function countryCode(country) {
  return String(
    country.countryCode || country.country_code || country.code || country.iso2 ||
    country.isoCode || country.iso_code || country.iso_3166_1_alpha_2 || ''
  ).toUpperCase();
}

function countryName(country) {
  return country.name || country.countryName || country.country_name || country.label || countryCode(country);
}

function callingCode(country) {
  return String(
    country.dialCode || country.dial_code || country.callingCode || country.calling_code || country.phoneCode || country.phone_code || ''
  ).replace(/^\+/, '');
}

export default function ProfileStep({
  data,
  countries = [],
  onChange,
  onNext,
  onPrevious,
  submitting = false,
}) {
  const selectedCountry = countries.find((country) => countryCode(country) === data.countryCode);
  const dialCode = selectedCountry ? callingCode(selectedCountry) : '';

  return (
    <StepShell
      title="Profile Basics"
      subtitle="Select your country and enter your mobile number to begin verification."
      onPrevious={onPrevious}
      disabled={submitting}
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
            value={data.countryCode}
            onChange={(event) => onChange({ countryCode: event.target.value })}
            required
          >
            <option value="">Select a country</option>
            {countries.map((country) => (
              <option key={countryCode(country)} value={countryCode(country)}>
                {countryName(country)}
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
            {dialCode ? `+${dialCode}` : '+—'} <ChevronDown size={10} />
          </span>
          <input
            id="kyc-phone"
            className="kyc__control-input"
            type="tel"
            inputMode="tel"
            placeholder="803 456 7890"
            value={String(data.phoneNumber || '')}
            onChange={(e) => onChange({ phoneNumber: e.target.value })}
            required
          />
        </div>
      </div>

    </StepShell>
  );
}
