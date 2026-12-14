import { apiClient } from './client.js';

const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export function validateProfileImageFile(file) {
  if (!file) return 'Select an image file first.';
  if (file.type && !ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    return 'Profile photo must be a PNG, JPG, or WebP image.';
  }
  if (typeof file.size === 'number' && file.size > MAX_PROFILE_IMAGE_BYTES) {
    return 'Profile photo must be 5MB or smaller.';
  }
  return '';
}

export const usersApi = {
  getProfile() {
    return apiClient.get('/users/me/profile');
  },

  updatePersonalDetails(payload = {}) {
    const body = {};
    if (payload.firstName !== undefined) body.firstName = String(payload.firstName).trim();
    if (payload.lastName !== undefined) body.lastName = String(payload.lastName).trim();
    if (payload.phoneNumber !== undefined) body.phoneNumber = String(payload.phoneNumber).trim();
    return apiClient.patch('/users/me', body);
  },

  getNotificationPreferences() {
    return apiClient.get('/users/me/notification-preferences');
  },

  updateNotificationPreferences(preferences) {
    return apiClient.put('/users/me/notification-preferences', preferences);
  },

  uploadProfileImage(imageFile) {
    const formData = new FormData();
    formData.append('image', imageFile);
    return apiClient.put('/users/me/profile-image', formData);
  },
};
