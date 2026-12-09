const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
  return '';
}

export function validatePassword(value) {
  if (!value) return 'Password is required.';
  if (value.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Z]/.test(value)) return 'Include at least one uppercase letter.';
  if (!/[a-z]/.test(value)) return 'Include at least one lowercase letter.';
  if (!/\d/.test(value)) return 'Include at least one number.';
  if (!/[^A-Za-z0-9]/.test(value)) return 'Include at least one special character.';
  return '';
}

export function extractAuthToken(response) {
  return (
    response?.accessToken ||
    response?.token ||
    response?.data?.accessToken ||
    response?.data?.token ||
    ''
  );
}

export function extractSetupToken(response) {
  return (
    response?.setupToken ||
    response?.data?.setupToken ||
    ''
  );
}

export function extractUser(response) {
  return response?.user || response?.data?.user || response || null;
}