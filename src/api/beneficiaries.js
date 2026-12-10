import { apiClient } from './client';

export const beneficiariesApi = {
  /** GET /api/v1/beneficiaries */
  list() {
    return apiClient.get('/beneficiaries');
  },

  /** GET /api/v1/banks */
  getBanks() {
    return apiClient.get('/banks');
  },

  /**
   * POST /api/v1/beneficiaries/resolve
   * @param {{ bankCode: string, accountNumber: string }} input
   */
  resolveAccount({ bankCode, accountNumber }) {
    return apiClient.post('/beneficiaries/resolve', { bankCode, accountNumber });
  },

  /**
   * POST /api/v1/beneficiaries
   * @param {{ bankCode: string, accountNumber: string, categoryId: string, narration?: string }} input
   */
  create({ bankCode, accountNumber, categoryId, narration }) {
    return apiClient.post('/beneficiaries', {
      bankCode,
      accountNumber,
      categoryId,
      narration: String(narration || '').trim(),
    });
  },
};
