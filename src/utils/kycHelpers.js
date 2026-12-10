const MAX_KYC_FILE_BYTES = 2 * 1024 * 1024;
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

export function getKycStatusLabel(statusData) {
  const rawStatus = [
    statusData?.overallStatus,
    statusData?.kycStatus,
    statusData?.verificationStatus,
    statusData?.providerStatus,
    statusData?.kyc?.status,
    statusData?.verification?.status,
    statusData?.status,
  ].find((value) => typeof value === 'string' && value.trim());

  if (!rawStatus) {
    return '';
  }

  const key = rawStatus
    .trim()
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  const labels = {
    not_started: 'Not started',
    in_progress: 'In progress',
    pending: 'Pending review',
    pending_review: 'Pending review',
    under_review: 'Pending review',
    waiting_for_provider: 'Pending review',
    manual_review: 'Pending review',
    submitted: 'Pending review',
    action_required: 'Action required',
    requires_action: 'Action required',
    needs_action: 'Action required',
    approved: 'Approved',
    verified: 'Approved',
    complete: 'Approved',
    completed: 'Approved',
    rejected: 'Rejected',
    declined: 'Rejected',
    failed: 'Rejected',
    re_verification_required: 'Re-verification required',
    reverification_required: 'Re-verification required',
  };

  return labels[key] || rawStatus;
}

export function getKycCurrentStepIndex(statusData) {
  const rawValue = statusData?.currentStep ?? statusData?.nextStep;
  const value = rawValue && typeof rawValue === 'object'
    ? rawValue.name || rawValue.key || rawValue.step
    : rawValue;
  const numericValue = typeof value === 'number' ? value : Number(value);
  if (
    (typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value.trim()))) &&
    Number.isInteger(numericValue)
  ) {
    return Math.max(0, Math.min(2, numericValue >= 1 ? numericValue - 1 : numericValue));
  }

  const key = String(value || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  const stepNumber = key.match(/^step_?([123])$/);
  if (stepNumber) return Number(stepNumber[1]) - 1;
  if (/profile|basic|contact/.test(key)) return 0;
  if (/identity|document|bvn|nin/.test(key)) return 1;
  if (/liveness|biometric|selfie/.test(key)) return 2;
  return null;
}
