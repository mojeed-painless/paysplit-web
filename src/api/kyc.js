import { apiClient } from './client';

/**
 * @typedef {Object} UpdateKycProfilePayload
 * @property {string} countryCode - ISO 3166-1 alpha-2 code (e.g. "NG", "GH", "KE", "ZA", "GB", "US")
 * @property {string} phoneNumber - Mobile number in local or international format
 */

/**
 * @typedef {Object} NigeriaIdentityPayload
 * @property {'bvn'|'nin'} method - Identity verification method
 * @property {string} idNumber - 11-digit BVN or NIN
 */

/**
 * @typedef {Object} InternationalIdentityPayload
 * @property {'passport'|'drivers_license'} documentType
 * @property {File|Blob} front - Front of document (PNG/JPG, max 2MB)
 * @property {File|Blob} [back] - Back of document if applicable (PNG/JPG, max 2MB)
 */

export const kycApi = {
  /** GET /api/v1/kyc/countries */
  getCountries() {
    return apiClient.get('/kyc/countries');
  },

  /** GET /api/v1/kyc/status */
  getStatus() {
    return apiClient.get('/kyc/status');
  },

  /**
   * PUT /api/v1/kyc/profile
   * @param {UpdateKycProfilePayload} payload
   */
  updateProfile({ countryCode, phoneNumber }) {
    return apiClient.put('/kyc/profile', {
      countryCode: String(countryCode).trim().toUpperCase(),
      phoneNumber: String(phoneNumber).trim(),
    });
  },

  /**
   * POST /api/v1/kyc/identity/nigeria
   * @param {NigeriaIdentityPayload} payload
   */
  verifyNigeriaIdentity({ method, idNumber }) {
    return apiClient.post('/kyc/identity/nigeria', {
      method,
      idNumber: String(idNumber).replace(/\s+/g, '').trim(),
    });
  },

  /**
   * POST /api/v1/kyc/identity/international (multipart/form-data)
   * @param {InternationalIdentityPayload} payload
   */
  verifyInternationalIdentity({ documentType, front, back }) {
    const formData = new FormData();
    formData.append('documentType', documentType);
    if (front) {
      formData.append('front', front);
    }
    if (back) {
      formData.append('back', back);
    }
    return apiClient.post('/kyc/identity/international', formData);
  },

  /**
   * POST /api/v1/kyc/liveness (multipart/form-data)
   * @param {File|Blob} selfie - Selfie image (PNG/JPG, max 2MB)
   */
  verifyLiveness(selfie) {
    const formData = new FormData();
    if (selfie) {
      formData.append('selfie', selfie);
    }
    return apiClient.post('/kyc/liveness', formData);
  },

  /**
   * POST /api/v1/salary-account/identity
   * @param {NigeriaIdentityPayload} payload
   */
  addSalaryAccountIdentity({ method, idNumber }) {
    return apiClient.post('/salary-account/identity', {
      method,
      idNumber: String(idNumber).replace(/\s+/g, '').trim(),
    });
  },
};