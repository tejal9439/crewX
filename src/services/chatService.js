import api from './api';
import { mapMessageFromApi, unwrapPaginated } from './mappers';

export const chatService = {
  async getMessages(teamId, params = {}) {
    const response = await api.get(`/teams/${teamId}/messages/`, {
      params: { page_size: 100, ...params },
    });
    return unwrapPaginated(response.data).map(mapMessageFromApi);
  },

  async sendMessage(teamId, { text, content, isNudge = false }) {
    const response = await api.post(`/teams/${teamId}/messages/`, {
      content: content || text,
      is_nudge: Boolean(isNudge),
    });
    return mapMessageFromApi(response.data);
  },
};

