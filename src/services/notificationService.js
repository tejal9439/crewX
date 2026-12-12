import api from './api';
import {
  mapNotificationFromApi,
  mapTeamMemberFromApi,
  mapTeamRequestFromApi,
  unwrapPaginated,
} from './mappers';

export const notificationService = {
  async getNotifications(params = {}) {
    const response = await api.get('/notifications/', {
      params: { page_size: 50, ...params },
    });
    return unwrapPaginated(response.data).map(mapNotificationFromApi);
  },

  async markAsRead(id) {
    const response = await api.post(`/notifications/${id}/mark-read/`);
    return mapNotificationFromApi(response.data);
  },

  async markAllAsRead() {
    const response = await api.post('/notifications/mark-all-read/');
    return response.data;
  },

  async acceptNotification(id) {
    const response = await api.post(`/notifications/${id}/accept/`);
    return mapTeamMemberFromApi(response.data);
  },

  async declineNotification(id) {
    const response = await api.post(`/notifications/${id}/decline/`);
    return mapTeamRequestFromApi(response.data);
  },
};

