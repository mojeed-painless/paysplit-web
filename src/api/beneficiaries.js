import { apiClient } from './client';

export const beneficiariesApi = {
  /** GET /api/v1/banks */
  getBanks() {
    return apiClient.get('/banks');
  },

  /**
   * POST /api/v1/beneficiaries/resolve
   * @param {{ bankCode: string, accountNumber: string }} input
   */
  resolveAccount({ bankCode, accountNumber }) {
    return apiClient.post('/beneficiaries/resolve', {
      bankCode: String(bankCode).trim(),
      accountNumber: String(accountNumber).replace(/\D/g, '').slice(0, 10),
    });
  },

  /**
   * GET /api/v1/beneficiaries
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
    return apiClient.get('/beneficiaries', { params: query });
  },

  /**
   * POST /api/v1/beneficiaries
   * @param {{ bankCode: string, accountNumber: string, categoryId: string, narration?: string }} input
   */
  create({ bankCode, accountNumber, categoryId, narration }) {
    const body = {
      bankCode: String(bankCode).trim(),
      accountNumber: String(accountNumber).replace(/\D/g, '').slice(0, 10),
      categoryId,
    };
    if (narration && String(narration).trim()) {
      body.narration = String(narration).trim();
    }
    return apiClient.post('/beneficiaries', body);
  },

  /** GET /api/v1/beneficiaries/{id} */
  getById(id) {
    return apiClient.get(`/beneficiaries/${encodeURIComponent(id)}`);
  },

  /**
   * PATCH /api/v1/beneficiaries/{id}
   * @param {{ categoryId?: string, narration?: string|null, status?: 'active'|'paused' }} payload
   */
  update(id, payload = {}) {
    const body = {};
    if (payload.categoryId !== undefined) body.categoryId = payload.categoryId;
    if ('narration' in payload) {
      body.narration =
        payload.narration === null || String(payload.narration).trim() === ''
          ? null
          : String(payload.narration).trim();
    }
    if (payload.status !== undefined) body.status = payload.status;
    return apiClient.patch(`/beneficiaries/${encodeURIComponent(id)}`, body);
  },

  /** DELETE /api/v1/beneficiaries/{id} */
  remove(id) {
    return apiClient.delete(`/beneficiaries/${encodeURIComponent(id)}`);
  },

  /**
   * GET /api/v1/beneficiaries/{id}/transactions
   * @param {string} id
   * @param {{ page?: number, limit?: number, search?: string }} [params]
   */
  getTransactions(id, params = {}) {
    const query = {};
    if (params.page) query.page = Number(params.page);
    if (params.limit) query.limit = Number(params.limit);
    if (params.search && String(params.search).trim()) {
      query.search = String(params.search).trim();
    }
    return apiClient.get(`/beneficiaries/${encodeURIComponent(id)}/transactions`, {
      params: query,
    });
  },
};
