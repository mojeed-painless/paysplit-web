import { apiClient } from './client';
import { toKobo } from '../utils/money';

export const salaryAccountApi = {
  /** GET /api/v1/salary-account */
  getSalaryAccount() {
    return apiClient.get('/salary-account');
  },

  /**
   * POST /api/v1/salary-account/simulate-credit (Dev/QA only)
   * @param {{ amountNaira: number|string, senderName?: string, narration?: string }} payload
   */
  simulateCredit({ amountNaira, senderName, narration }) {
    const amount = toKobo(amountNaira);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new RangeError('Credit amount must convert to a positive amount in kobo.');
    }

    const body = { amount };
    const normalizedSenderName = String(senderName ?? '').trim();
    const normalizedNarration = String(narration ?? '').trim();
    if (normalizedSenderName) body.senderName = normalizedSenderName;
    if (normalizedNarration) body.narration = normalizedNarration;

    return apiClient.post('/salary-account/simulate-credit', body);
  },
};
