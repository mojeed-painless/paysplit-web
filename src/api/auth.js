import { apiClient } from './client';

/**
 * @typedef {Object} SignupPayload
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} email
 */

/**
 * @typedef {Object} VerifyOtpPayload
 * @property {string} email
 * @property {string} code
 */

/**
 * @typedef {Object} SetPasswordPayload
 * @property {string} password
 * @property {string} confirmPassword
 */

export const authApi = {
  /** @param {SignupPayload} payload */
  signup(payload) {
    return apiClient.post('/auth/signup', {
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      email: payload.email.trim().toLowerCase(),
    });
  },

  /** @param {VerifyOtpPayload} payload */
  verifyEmail(payload) {
    return apiClient.post('/auth/email/verify', {
      email: payload.email.trim().toLowerCase(),
      code: payload.code.trim(),
    });
  },

  /** @param {{ email: string }} payload */
  resendEmailCode(payload) {
    return apiClient.post('/auth/email/resend', {
      email: payload.email.trim().toLowerCase(),
    });
  },

  /**
   * Sets password using the short-lived setupToken returned after OTP verification.
   * @param {SetPasswordPayload} payload
   * @param {string} setupToken
   */
  setPassword(payload, setupToken) {
    return apiClient.post(
      '/auth/password/set',
      {
        password: payload.password,
        confirmPassword: payload.confirmPassword,
      },
      { _token: setupToken }
    );
  },

  /** @param {{ email: string, password: string, rememberMe?: boolean }} payload */
  login(payload) {
    return apiClient.post('/auth/login', {
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      rememberMe: payload.rememberMe ?? false,
    });
  },

  getMe() {
    return apiClient.get('/auth/me');
  },

  me() {
    return apiClient.get('/auth/me');
  },

  /** @param {{ email: string }} payload */
  requestPasswordReset(payload) {
    return apiClient.post('/auth/password/forgot', {
      email: payload.email.trim().toLowerCase(),
    });
  },

  /** @param {{ email: string, code: string }} payload */
  verifyPasswordResetCode(payload) {
    return apiClient.post('/auth/password/verify-code', {
      email: payload.email.trim().toLowerCase(),
      code: payload.code.trim(),
    });
  },

  /** @param {{ email: string, newPassword: string }} payload */
  resetPassword(payload) {
    return apiClient.post('/auth/password/reset', {
      email: payload.email.trim().toLowerCase(),
      newPassword: payload.newPassword,
    });
  },

  /** @param {{ email: string, code: string, password: string }} payload */
  confirmPasswordReset(payload) {
    return authApi.verifyPasswordResetCode(payload)
      .then(() => authApi.resetPassword({
        email: payload.email,
        newPassword: payload.password,
      }));
  },

  logout() {
    return apiClient.post('/auth/logout');
  },
};