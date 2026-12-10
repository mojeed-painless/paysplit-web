import { apiClient } from './client';
import { toKobo } from '../utils/money';

/**
 * @typedef {Object} CreateSplitRuleInput
 * @property {string} name - Max 80 chars (e.g. "Payment for gbese")
 * @property {number} priority - 1 to 100 (lower runs first, default 10)
 * @property {'wallet'|'beneficiary'} destinationType
 * @property {string} [walletId] - Required when destinationType === 'wallet'
 * @property {string} [beneficiaryId] - Required when destinationType === 'beneficiary'
 * @property {'fixed'|'percentage'} method
 * @property {number|string} rawValue - Naira amount for 'fixed', or percentage for 'percentage'
 * @property {'active'|'paused'} [status]
 */

export const splitRulesApi = {
  /** GET /api/v1/split-rules/summary */
  getSummary() {
    return apiClient.get('/split-rules/summary');
  },

  /**
   * GET /api/v1/split-rules
   * @param {{ page?: number, limit?: number, status?: 'all'|'active'|'paused', search?: string }} [params]
   */
  list(params = {}) {
    return apiClient.get('/split-rules', { params });
  },

  /**
   * POST /api/v1/split-rules (CreateSplitRuleDto)
   * @param {CreateSplitRuleInput} input
   */
  create({
    name,
    priority = 10,
    destinationType,
    walletId,
    beneficiaryId,
    method,
    rawValue,
    status = 'active',
  }) {
    const value = method === 'fixed' ? toKobo(rawValue) : Number(rawValue);
    const payload = {
      name: String(name).trim(),
      priority: Number(priority),
      destinationType,
      method,
      value,
      status,
    };

    if (destinationType === 'wallet') {
      payload.walletId = walletId;
    } else if (destinationType === 'beneficiary') {
      payload.beneficiaryId = beneficiaryId;
    }

    return apiClient.post('/split-rules', payload);
  },
};
