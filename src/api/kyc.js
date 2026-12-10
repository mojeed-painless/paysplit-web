import { apiClient } from './client';

let countriesCache;
let hasCountriesCache = false;
let countriesRequest;
let statusRequest;

function getCachedCountries() {
  if (hasCountriesCache) {
    return Promise.resolve(countriesCache);
  }

  if (!countriesRequest) {
    const request = apiClient.get('/kyc/countries');
    countriesRequest = request.then(
      (response) => {
        countriesCache = response;
        hasCountriesCache = true;
        countriesRequest = null;
        return response;
      },
      (error) => {
        countriesRequest = null;
        throw error;
      }
    );
  }

  return countriesRequest;
}

function getInFlightStatus() {
  if (!statusRequest) {
    const request = apiClient.get('/kyc/status');
    statusRequest = request.then(
      (response) => {
        statusRequest = null;
        return response;
      },
      (error) => {
        statusRequest = null;
        throw error;
      }
    );
  }

  return statusRequest;
}

/**
 * @typedef {Object} UpdateKycProfilePayload
 * @property {string} countryCode
 * @property {string} phoneNumber
 */

/**
 * @typedef {Object} NigeriaIdentityPayload
 * @property {'bvn'|'nin'} method
 * @property {string} idNumber
 */

/**
 * @typedef {Object} InternationalIdentityPayload
 * @property {'passport'|'drivers_license'} documentType
 * @property {File|Blob} front
 * @property {File|Blob} [back]
 */

export const kycApi = {
  /** GET /api/v1/kyc/countries */
  getCountries() {
    return getCachedCountries();
  },

  /** GET /api/v1/kyc/status */
  getStatus() {
    return getInFlightStatus();
  },

  /** @param {UpdateKycProfilePayload} payload */
  updateProfile({ countryCode, phoneNumber }) {
    return apiClient.put('/kyc/profile', {
      countryCode: String(countryCode).trim().toUpperCase(),
      phoneNumber: String(phoneNumber).trim(),
    });
  },

  /** @param {NigeriaIdentityPayload} payload */
  verifyNigeriaIdentity({ method, idNumber }) {
    return apiClient.post('/kyc/identity/nigeria', {
      method,
      idNumber: String(idNumber).replace(/\s+/g, '').trim(),
    });
  },

  /** @param {InternationalIdentityPayload} payload */
  verifyInternationalIdentity({ documentType, front, back }) {
    const formData = new FormData();
    formData.append('documentType', documentType);
    formData.append('front', front);
    if (back) {
      formData.append('back', back);
    }
    return apiClient.post('/kyc/identity/international', formData);
  },

  /** @param {File|Blob} selfie */
  verifyLiveness(selfie) {
    const formData = new FormData();
    formData.append('selfie', selfie);
    return apiClient.post('/kyc/liveness', formData);
  },

  /** @param {NigeriaIdentityPayload} payload */
  addSalaryAccountIdentity({ method, idNumber }) {
    return apiClient.post('/salary-account/identity', {
      method,
      idNumber: String(idNumber).replace(/\s+/g, '').trim(),
    });
  },
};
