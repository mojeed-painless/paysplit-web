import { apiClient } from './client';

export const categoriesApi = {
  /** GET /api/v1/categories */
  list() {
    return apiClient.get('/categories');
  },
};
