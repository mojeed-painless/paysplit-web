import { apiClient } from './client.js';

export function buildTransactionFilterQuery(params = {}) {
  const query = {};
  const filters = ['type', 'direction', 'status'];

  for (const key of filters) {
    if (params[key]) query[key] = params[key];
  }
  if (params.search && String(params.search).trim()) {
    query.search = String(params.search).trim();
  }
  if (params.from) query.from = String(params.from).trim();
  if (params.to) query.to = String(params.to).trim();
  return query;
}

export const transactionsApi = {
  /**
   * GET /api/v1/transactions
   * @param {{ page?: number, limit?: number, type?: 'all'|'wallet'|'beneficiary'|'salary', direction?: 'all'|'in'|'out', status?: 'pending'|'success'|'failed'|'reversed', search?: string, from?: string, to?: string }} [params]
   */
  list(params = {}) {
    const query = buildTransactionFilterQuery(params);
    if (params.page) query.page = Number(params.page);
    if (params.limit) query.limit = Number(params.limit);
    return apiClient.get('/transactions', { params: query });
  },

  /**
   * GET /api/v1/transactions/export
   * @param {{ type?: 'all'|'wallet'|'beneficiary'|'salary', direction?: 'all'|'in'|'out', status?: 'pending'|'success'|'failed'|'reversed', search?: string, from?: string, to?: string }} [params]
   */
  exportCsv(params = {}) {
    return apiClient.get('/transactions/export', {
      params: buildTransactionFilterQuery(params),
      responseType: 'blob',
    });
  },

  /** GET /api/v1/transactions/{id} */
  getById(id) {
    return apiClient.get(`/transactions/${encodeURIComponent(id)}`);
  },
};
