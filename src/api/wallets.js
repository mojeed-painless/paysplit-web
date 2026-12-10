import { apiClient } from './client';
import { toKobo } from '../utils/money';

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
   * POST /api/v1/wallets
   * @param {{ name: string, categoryId: string, targetAmountNaira?: number|string, noTarget?: boolean, accentColor: string }} input
   */
  create({ name, categoryId, targetAmountNaira, noTarget = false, accentColor }) {
    return apiClient.post('/wallets', {
      name: String(name).trim(),
      categoryId,
      targetAmount: noTarget ? null : toKobo(targetAmountNaira),
      accentColor: String(accentColor).toLowerCase(),
    });
  },
};
