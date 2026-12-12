import api from './api';
import { mapUserFromApi, unwrapPaginated } from './mappers';

export const matchingService = {
  async getMyRecommendations() {
    const response = await api.get('/recommendations/');
    return unwrapPaginated(response.data).map(mapUserFromApi);
  },

  async getTeamRecommendations(teamId) {
    const response = await api.get(`/teams/${teamId}/recommendations/`);
    return unwrapPaginated(response.data).map(mapUserFromApi);
  },

  async getSynergyScore(teamId, userId) {
    const response = await api.get('/matching/score/', {
      params: { team: teamId, user: userId },
    });
    return response.data;
  },
};

