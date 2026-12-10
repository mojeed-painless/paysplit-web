const MAX_KYC_FILE_BYTES = 2 * 1024 * 1024; // 2MB per OpenAPI schema
const ALLOWED_KYC_MIME_TYPES = ['image/png', 'image/jpeg'];

const KYC_ERROR_MESSAGES = {
  IDENTITY_NOT_FOUND: 'We could not find a record matching that ID number. Double-check and try again.',
  NAME_MISMATCH: 'The name on your ID does not match your PaySplit account name.',
  DOB_MISMATCH: 'Your date of birth did not match the verification record.',
  ATTEMPTS_EXCEEDED: 'You have reached the verification attempt limit for today.',
  ID_ALREADY_USED: 'This ID number is already linked to another account.',
  PROVIDER_UNAVAILABLE: 'Identity verification is temporarily unavailable. Please try again shortly.',
  SALARY_ACCOUNT_IDENTITY_NOT_NEEDED: 'Your salary account does not currently require an extra ID submission.',
};

const DEFAULT_KYC_COUNTRIES = [
  { countryCode: 'NG', name: 'Nigeria', dialCode: '+234' },
  { countryCode: 'GH', name: 'Ghana', dialCode: '+233' },
  { countryCode: 'KE', name: 'Kenya', dialCode: '+254' },
];

export function normalizeKycCountries(countries) {
  if (!Array.isArray(countries) || countries.length === 0) {
    return DEFAULT_KYC_COUNTRIES;
  }

  const normalized = countries.map((country) => {
    if (typeof country === 'string') {
      const value = country.trim();
      const knownCountry = DEFAULT_KYC_COUNTRIES.find(
        (item) => item.countryCode.toLowerCase() === value.toLowerCase()
          || item.name.toLowerCase() === value.toLowerCase()
      );
      return knownCountry || (/^[a-z]{2}$/i.test(value)
        ? { countryCode: value.toUpperCase(), name: value.toUpperCase(), dialCode: '' }
        : null);
    }

    if (!country || typeof country !== 'object') {
      return null;
    }

    const countryCode = String(
      country.countryCode || country.code || country.isoCode || country.alpha2 || ''
    ).trim().toUpperCase();
    const name = String(country.name || country.countryName || country.label || countryCode).trim();
    const knownCountry = DEFAULT_KYC_COUNTRIES.find((item) => item.countryCode === countryCode);
    const rawDialCode = String(
      country.dialCode || country.phoneCode || country.callingCode || knownCountry?.dialCode || ''
    ).trim();

    if (!countryCode || !name) {
      return null;
    }

    return {
      countryCode,
      name,
      dialCode: rawDialCode && !rawDialCode.startsWith('+') ? `+${rawDialCode}` : rawDialCode,
    };
  }).filter(Boolean);

  return normalized.length ? normalized : DEFAULT_KYC_COUNTRIES;
}

export function getKycStepIndex(currentStep) {
  if (Number.isInteger(currentStep) && currentStep >= 0 && currentStep <= 2) {
    return currentStep;
  }

  if (typeof currentStep !== 'string') {
    return null;
  }

  const step = currentStep.toLowerCase().replace(/[\s-]+/g, '_');
  if (step.includes('profile')) return 0;
  if (step.includes('identity') || step.includes('document')) return 1;
  if (step.includes('liveness') || step.includes('biometric')) return 2;
  return null;
}

export function validateNigeriaIdNumber(idNumber) {
  const digitsOnly = String(idNumber || '').replace(/\s+/g, '');
  if (!/^\d{11}$/.test(digitsOnly)) {
    return 'Enter a valid 11-digit BVN or NIN.';
  }
  return '';
}

export function validateKycImageFile(file, { required = true, label = 'Image' } = {}) {
  if (!file) {
    return required ? `${label} is required.` : '';
  }

  if (file.type && !ALLOWED_KYC_MIME_TYPES.includes(file.type)) {
    return `${label} must be a PNG or JPG file.`;
  }

  if (typeof file.size === 'number' && file.size > MAX_KYC_FILE_BYTES) {
    return `${label} must be 2MB or smaller.`;
  }

  return '';
}

export function getKycErrorMessage(err, fallback = 'KYC verification failed. Please try again.') {
  if (err?.code && KYC_ERROR_MESSAGES[err.code]) {
    return KYC_ERROR_MESSAGES[err.code];
  }
  if (err?.status === 429) {
    return KYC_ERROR_MESSAGES.ATTEMPTS_EXCEEDED;
  }
  if (err?.status === 503) {
    return KYC_ERROR_MESSAGES.PROVIDER_UNAVAILABLE;
  }
  return err?.message || fallback;
}