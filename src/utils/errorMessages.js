// src/utils/errorMessages.js
const ERROR_CODE_MESSAGES = {
  WALLET_NAME_TAKEN:
    'A wallet with that name already exists.',
  INVALID_CATEGORY:
    'Choose a valid category and try again.',
  INSUFFICIENT_BALANCE:
    'The wallet does not have enough available balance for this move.',
  ACCOUNT_NOT_FOUND:
    'We could not find an account with those details.',
  UNKNOWN_BANK:
    'Choose a valid bank and try again.',
  BANK_LOOKUP_UNAVAILABLE:
    'Bank account lookup is temporarily unavailable. Please try again.',
  BENEFICIARY_EXISTS:
    'This beneficiary has already been added.',
  DESTINATION_HAS_RULE:
    'This destination still has an active split rule attached. Remove or update the rule first.',
  DESTINATION_NOT_FOUND:
    'The selected destination could not be found. Choose another destination and try again.',
  INVALID_RULE_VALUE:
    'Enter a valid split rule amount or percentage and try again.',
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