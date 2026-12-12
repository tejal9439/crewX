import api from './api';
import { mapTaskFromApi, mapTeamFromApi, mapUserFromApi } from './mappers';

export const dashboardService = {
  async getDashboard() {
    const response = await api.get('/dashboard/');
    const data = response.data || {};
    return {
      summary: data.summary || {
        activeSquads: 0,
        pendingTasks: 0,
        inProgressTasks: 0,
        completedTasks: 0,
        talentPoolCount: 0,
        reliabilityScore: 95,
        overallScore: 90,
      },
      activeSquads: Array.isArray(data.activeSquads)
        ? data.activeSquads.map(mapTeamFromApi)
        : [],
      topMatches: Array.isArray(data.topMatches)
        ? data.topMatches.map(mapUserFromApi)
        : [],
      sprintTasks: Array.isArray(data.sprintTasks)
        ? data.sprintTasks.map(mapTaskFromApi)
        : [],
    };
  },
};

