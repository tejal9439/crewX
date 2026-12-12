import api from './api';
import { competitionService } from './competitionService';
import { matchingService } from './matchingService';
import {
  mapTeamFromApi,
  mapTeamMemberFromApi,
  mapTeamRequestFromApi,
  mapUserFromApi,
  unwrapPaginated,
} from './mappers';

export const teamService = {
  // SQUADS / TEAMS
  async getSquads(params = {}) {
    const res = await api.get('/teams/', {
      params: { page_size: 50, ...params },
    });
    return unwrapPaginated(res.data).map(mapTeamFromApi);
  },

  async getMySquads(params = {}) {
    const res = await api.get('/teams/mine/', {
      params: { page_size: 50, ...params },
    });
    return unwrapPaginated(res.data).map(mapTeamFromApi);
  },

  async getSquadById(id) {
    const res = await api.get(`/teams/${id}/`);
    return mapTeamFromApi(res.data);
  },

  async getSquadRoster(id) {
    const res = await api.get(`/teams/${id}/roster/`);
    return unwrapPaginated(res.data).map(mapTeamMemberFromApi);
  },

  async createTeam(teamData) {
    const res = await api.post('/teams/', teamData);
    return mapTeamFromApi(res.data);
  },

  async updateTeam(id, updates) {
    const res = await api.patch(`/teams/${id}/`, updates);
    return mapTeamFromApi(res.data);
  },

  async deleteTeam(id) {
    await api.delete(`/teams/${id}/`);
  },

  // ROLES
  async getTeamRoles(teamId) {
    const res = await api.get(`/teams/${teamId}/roles/`);
    return unwrapPaginated(res.data);
  },

  async createTeamRole(teamId, roleData) {
    const res = await api.post(`/teams/${teamId}/roles/`, roleData);
    return res.data;
  },

  async updateTeamRole(teamId, roleId, updates) {
    const res = await api.patch(`/teams/${teamId}/roles/${roleId}/`, updates);
    return res.data;
  },

  async deleteTeamRole(teamId, roleId) {
    await api.delete(`/teams/${teamId}/roles/${roleId}/`);
  },

  // INVITES / JOIN REQUESTS / MEMBERSHIP
  async inviteMember(teamId, memberId, role = '', message = '', roleId = null) {
    const payload = {
      user_id: Number(memberId),
      memberId: Number(memberId),
      role: role || '',
      message: message || '',
    };
    if (roleId) payload.role_id = Number(roleId);
    const res = await api.post(`/teams/${teamId}/invite/`, payload);
    return {
      success: true,
      request: mapTeamRequestFromApi(res.data),
      message: `Invitation sent to ${res.data.to_user_name || 'teammate'} for ${res.data.team_name || 'squad'}.`,
    };
  },

  async joinTeam(teamId, { role = '', roleId = null, message = '' } = {}) {
    const payload = { role, message };
    if (roleId) payload.role_id = Number(roleId);
    const res = await api.post(`/teams/${teamId}/join/`, payload);
    return {
      autoAccepted: Boolean(res.data.auto_accepted),
      request: mapTeamRequestFromApi(res.data.request),
      message: res.data.auto_accepted
        ? 'Joined open squad automatically!'
        : `Application submitted to ${res.data.request?.team_name || 'squad'}.`,
    };
  },

  async removeMember(teamId, memberId) {
    await api.delete(`/teams/${teamId}/members/${memberId}/`);
  },

  async getRequests(params = {}) {
    const res = await api.get('/requests/', {
      params: { page_size: 50, ...params },
    });
    return unwrapPaginated(res.data).map(mapTeamRequestFromApi);
  },

  async acceptRequest(requestId) {
    const res = await api.post(`/requests/${requestId}/accept/`);
    return mapTeamMemberFromApi(res.data);
  },

  async declineRequest(requestId) {
    const res = await api.post(`/requests/${requestId}/decline/`);
    return mapTeamRequestFromApi(res.data);
  },

  // COMPETITIONS (delegated for backward compatibility)
  getCompetitions: (params) => competitionService.getCompetitions(params),
  getCompetitionById: (id) => competitionService.getCompetitionById(id),
  getCompetitionTeams: (id, params) => competitionService.getCompetitionTeams(id, params),

  // TEAMMATES / USERS DIRECTORY
  async getTeammates(filters = {}) {
    const params = { page_size: 100 };
    if (filters.search) params.search = filters.search;
    if (filters.skill && filters.skill !== 'All') params.skill = filters.skill;
    if (filters.role && filters.role !== 'All') params.role = filters.role;
    if (filters.availability && filters.availability !== 'All') {
      params.availability = filters.availability;
    }
    if (filters.experience && filters.experience !== 'All') {
      params.experience = filters.experience;
    }
    if (filters.gender) params.gender = filters.gender;
    if (filters.ordering) params.ordering = filters.ordering;

    const res = await api.get('/users/', { params });
    let list = unwrapPaginated(res.data).map(mapUserFromApi);
    if (filters.minReliability) {
      list = list.filter(
        (u) => (u.reliabilityScore || 0) >= Number(filters.minReliability)
      );
    }
    return list;
  },

  async getUserById(userId) {
    const res = await api.get(`/users/${userId}/`);
    return mapUserFromApi(res.data);
  },

  // RECOMMENDED TEAMMATES WITH SYNERGY SCORING
  async getRecommendedTeammates(teamId) {
    if (teamId) {
      return matchingService.getTeamRecommendations(teamId);
    }
    return matchingService.getMyRecommendations();
  },
};
