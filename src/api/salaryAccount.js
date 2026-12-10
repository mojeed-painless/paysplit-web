import { apiClient } from './client';

export const salaryAccountApi = {
  /** GET /api/v1/salary-account */
  getSalaryAccount() {
    return apiClient.get('/salary-account');
  },
};
