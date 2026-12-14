import { apiClient } from './client.js';

export const securityApi = {
  changePassword({ currentPassword, newPassword, confirmPassword }) {
    return apiClient.post('/auth/password/change', {
      currentPassword,
      newPassword,
      confirmPassword,
    });
  },
};
