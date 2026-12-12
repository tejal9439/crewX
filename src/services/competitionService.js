import api from './api';
import { mapCompetitionFromApi, mapTeamFromApi, unwrapPaginated } from './mappers';

export const competitionService = {
  async getCompetitions(params = {}) {
    const response = await api.get('/competitions/', {
      params: { page_size: 50, ...params },
    });
    return unwrapPaginated(response.data).map(mapCompetitionFromApi);
  },

  async getCompetitionById(id) {
    const response = await api.get(`/competitions/${id}/`);
    return mapCompetitionFromApi(response.data);
  },

  async getCompetitionTeams(id, params = {}) {
    const response = await api.get(`/competitions/${id}/teams/`, { params });
    return unwrapPaginated(response.data).map(mapTeamFromApi);
  },
};

