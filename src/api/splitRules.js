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
    const query = {};
    if (params.page) query.page = Number(params.page);
    if (params.limit) query.limit = Number(params.limit);
    if (params.status) query.status = params.status;
    if (params.search && String(params.search).trim()) {
      query.search = String(params.search).trim();
    }
    return apiClient.get('/split-rules', { params: query });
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

  /** GET /api/v1/split-rules/{id} */
  getById(id) {
    return apiClient.get(`/split-rules/${encodeURIComponent(id)}`);
  },

  /**
   * PATCH /api/v1/split-rules/{id}
   * Supply method and rawValue together when changing allocation.
   */
  update(id, input = {}) {
    const payload = {};
    if (input.name !== undefined) payload.name = String(input.name).trim();
    if (input.priority !== undefined) payload.priority = Number(input.priority);
    if (input.destinationType !== undefined) {
      payload.destinationType = input.destinationType;
      if (input.destinationType === 'wallet' && input.walletId) {
        payload.walletId = input.walletId;
      } else if (input.destinationType === 'beneficiary' && input.beneficiaryId) {
        payload.beneficiaryId = input.beneficiaryId;
      }
    } else {
      if (input.walletId !== undefined) payload.walletId = input.walletId;
      if (input.beneficiaryId !== undefined) payload.beneficiaryId = input.beneficiaryId;
    }
    if (input.method !== undefined || input.rawValue !== undefined) {
      if (input.method === undefined || input.rawValue === undefined) {
        throw new TypeError('Method and rawValue must be provided together.');
      }
      payload.method = input.method;
      payload.value = input.method === 'fixed' ? toKobo(input.rawValue) : Number(input.rawValue);
    }
    if (input.status !== undefined) payload.status = input.status;
    return apiClient.patch(`/split-rules/${encodeURIComponent(id)}`, payload);
  },

  /** DELETE /api/v1/split-rules/{id} */
  remove(id) {
    return apiClient.delete(`/split-rules/${encodeURIComponent(id)}`);
  },
};
