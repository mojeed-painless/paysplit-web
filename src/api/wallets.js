import { apiClient } from './client';
import { toKobo } from '../utils/money';

function normalizeTargetAmount(targetAmountNaira, noTarget = false) {
  if (noTarget) return null;
  if (
    targetAmountNaira === null ||
    targetAmountNaira === undefined ||
    String(targetAmountNaira).trim() === ''
  ) {
    return null;
  }

  const numeric = Number(String(targetAmountNaira).replace(/,/g, '').trim());
  if (!Number.isFinite(numeric) || numeric <= 0) {
    throw new TypeError('Target amount must be a positive number.');
  }
  return toKobo(numeric);
}

export const walletsApi = {
  /** GET /api/v1/wallets */
  list() {
    return apiClient.get('/wallets');
  },

  /** GET /api/v1/wallets/accent-colors */
  getAccentColors() {
    return apiClient.get('/wallets/accent-colors');
  },

  /**
   * GET /api/v1/wallets/activity
   * @param {{ page?: number, limit?: number, direction?: 'all'|'in'|'out', search?: string }} [params]
   */
  getActivity(params = {}) {
    const query = {};
    if (params.page) query.page = Number(params.page);
    if (params.limit) query.limit = Number(params.limit);
    if (params.direction) query.direction = params.direction;
    if (params.search && String(params.search).trim()) {
      query.search = String(params.search).trim();
    }
    return apiClient.get('/wallets/activity', { params: query });
  },

  /**
   * POST /api/v1/wallets
   * @param {{ name: string, categoryId: string, accentColor: string, targetAmountNaira?: number|string|null, noTarget?: boolean }} input
   */
  create({ name, categoryId, targetAmountNaira, noTarget = false, accentColor }) {
    return apiClient.post('/wallets', {
      name: String(name).trim(),
      categoryId,
      targetAmount: normalizeTargetAmount(targetAmountNaira, noTarget),
      accentColor: String(accentColor).trim().toLowerCase(),
    });
  },

  /** GET /api/v1/wallets/{id} */
  getById(id) {
    return apiClient.get(`/wallets/${encodeURIComponent(id)}`);
  },

  /**
   * PATCH /api/v1/wallets/{id}
   * @param {{ name?: string, categoryId?: string, accentColor?: string, targetAmountNaira?: number|string|null, noTarget?: boolean }} payload
   */
  update(id, payload = {}) {
    const body = {};
    if (payload.name !== undefined) body.name = String(payload.name).trim();
    if (payload.categoryId !== undefined) body.categoryId = payload.categoryId;
    if (payload.accentColor !== undefined) {
      body.accentColor = String(payload.accentColor).trim().toLowerCase();
    }
    if ('targetAmountNaira' in payload || 'noTarget' in payload) {
      body.targetAmount = normalizeTargetAmount(payload.targetAmountNaira, payload.noTarget);
    }
    return apiClient.patch(`/wallets/${encodeURIComponent(id)}`, body);
  },

  /** DELETE /api/v1/wallets/{id} */
  remove(id) {
    return apiClient.delete(`/wallets/${encodeURIComponent(id)}`);
  },

  /**
   * GET /api/v1/wallets/{id}/transactions
   * @param {string} id
   * @param {{ page?: number, limit?: number, filter?: 'all'|'allocated'|'moved', search?: string }} [params]
   */
  getTransactions(id, params = {}) {
    const query = {};
    if (params.page) query.page = Number(params.page);
    if (params.limit) query.limit = Number(params.limit);
    if (params.filter) query.filter = params.filter;
    if (params.search && String(params.search).trim()) {
      query.search = String(params.search).trim();
    }
    return apiClient.get(`/wallets/${encodeURIComponent(id)}/transactions`, { params: query });
  },

  /**
   * POST /api/v1/wallets/{id}/move
   * @param {{ amountNaira: number|string }} payload
   */
  moveFunds(id, { amountNaira }) {
    const amount = Number(String(amountNaira).replace(/,/g, '').trim());
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new TypeError('Move amount must be a positive number.');
    }
    return apiClient.post(`/wallets/${encodeURIComponent(id)}/move`, {
      amount: toKobo(amount),
    });
  },
};
