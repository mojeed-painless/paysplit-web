import { apiClient } from './client';
import { toKobo } from '../utils/money';

/**
 * @typedef {Object} UpsertIncomeInput
 * @property {string} employerName - Max 120 chars
 * @property {number|string} monthlySalaryNaira - Salary in NGN (converted to integer kobo for `monthlyAmount`)
 * @property {number} paydayDay - Day of month (1-31)
 */

export const setupApi = {
  /** GET /api/v1/setup/progress */
  getProgress() {
    return apiClient.get('/setup/progress');
  },

  /** GET /api/v1/setup/income */
  getIncome() {
    return apiClient.get('/setup/income');
  },

  /**
   * PUT /api/v1/setup/income (UpsertIncomeDto)
   * @param {UpsertIncomeInput} input
   */
  upsertIncome({ employerName, monthlySalaryNaira, paydayDay }) {
    return apiClient.put('/setup/income', {
      employerName: String(employerName).trim(),
      monthlyAmount: toKobo(monthlySalaryNaira),
      paydayDay: Number(paydayDay),
    });
  },
};