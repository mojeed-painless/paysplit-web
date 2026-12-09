import { apiClient } from './client';

/**
 * @typedef {Object} CashFlowQuery
 * @property {string} [from] - Inclusive start date (YYYY-MM-DD, Lagos time)
 * @property {string} [to] - Inclusive end date (YYYY-MM-DD, Lagos time)
 */

export const dashboardApi = {
  /** GET /api/v1/dashboard/summary */
  getSummary() {
    return apiClient.get('/dashboard/summary');
  },

  /**
   * GET /api/v1/dashboard/cash-flow
   * @param {CashFlowQuery} [params]
   */
  getCashFlow(params = {}) {
    const query = {};
    if (params.from) query.from = params.from;
    if (params.to) query.to = params.to;
    return apiClient.get('/dashboard/cash-flow', { params: query });
  },
};