import axios from 'axios';

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://paysplit-be-dev-14573850302.europe-west1.run.app/api/v1';

export class ApiError extends Error {
  constructor(message, { status, code, details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

function getStoredToken() {
  return sessionStorage.getItem('ps_token') || localStorage.getItem('ps_token');
}

apiClient.interceptors.request.use((config) => {
  config.headers = config.headers || {};

  if (!config.headers.Authorization) {
    const token = config._token || getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response.config.responseType === 'blob' ? response : response.data,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    let message = 'Unable to reach the server. Please check your connection and try again.';
    if (error.code === 'ECONNABORTED') {
      message = 'Request timed out. The sandbox server may be waking up—please retry.';
    } else if (data && (data.message || data.error)) {
      const raw = data.message || data.error;
      message = Array.isArray(raw) ? raw.join(', ') : raw;
    } else if (status) {
      message = `Request failed with status ${status}.`;
    }

    return Promise.reject(
      new ApiError(message, {
        status,
        code: data?.code,
        details: data,
      })
    );
  }
);