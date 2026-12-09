// src/utils/errorMessages.js
const ERROR_CODE_MESSAGES = {
  DESTINATION_HAS_RULE:
    'This destination still has an active split rule attached. Remove or update the rule first.',
  ALLOCATION_EXCEEDS_SALARY:
    'Total split allocations exceed your available salary amount.',
  WALLET_NOT_EMPTY:
    'Move remaining funds out of this wallet before deleting it.',
  ACCOUNT_SETUP_INCOMPLETE:
    'Complete your account setup and verification steps to continue.',
};

export function getFriendlyErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.code && ERROR_CODE_MESSAGES[err.code]) {
    return ERROR_CODE_MESSAGES[err.code];
  }
  return err?.message || fallback;
}