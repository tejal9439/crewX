import { create } from 'zustand';
import { getAccessToken } from '../services/api';
import { competitionService } from '../services/competitionService';
import { taskService } from '../services/taskService';
import { teamService } from '../services/teamService';

export const useTeamStore = create((set, get) => ({
  squads: [],
  allTeams: [],
  activeSquad: null,
  competitions: [],
  teammates: [],
  tasks: [],
  requests: [],
  isLoading: false,
  error: null,

  filters: {
    skill: '',
    role: '',
    availability: '',
    minReliability: 0,
    search: '',
  },

  setActiveSquad: (squad) => set({ activeSquad: squad }),

  setActiveSquadById: (id) => {
    const numericId = Number(id);
    const squad =
      get().squads.find((s) => s.id === id || s.id === numericId) ||
      get().allTeams.find((s) => s.id === id || s.id === numericId);
    if (squad) set({ activeSquad: squad });
  },

  fetchSquads: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = getAccessToken()
        ? await teamService.getMySquads()
        : await teamService.getSquads();
      const prevActiveId = get().activeSquad?.id;
      const nextActive =
        data.find((s) => s.id === prevActiveId) || data[0] || null;
      set({ squads: data, activeSquad: nextActive, isLoading: false });
      return data;
    } catch (e) {
      set({ isLoading: false, error: e.message });
      return [];
    }
  },

  fetchAllTeams: async (params = {}) => {
    try {
      const data = await teamService.getSquads(params);
      set({ allTeams: data });
      return data;
    } catch (e) {
      set({ error: e.message });
      return [];
    }
  },

  fetchCompetitions: async (params = {}) => {
    try {
      const data = await competitionService.getCompetitions(params);
      set({ competitions: data });
      return data;
    } catch (e) {
      set({ error: e.message });
      return [];
    }
  },

  fetchTeammates: async (filters = {}) => {
    try {
      const data = await teamService.getTeammates(filters);
      set({ teammates: data });
      return data;
    } catch (e) {
      set({ error: e.message });
      return [];
    }
  },

  fetchTasks: async (teamId) => {
    const targetId = teamId || get().activeSquad?.id || get().squads[0]?.id;
    if (!targetId) return [];
    try {
      const data = await taskService.getTeamTasks(targetId);
      set({ tasks: data });
      return data;
    } catch (e) {
      set({ error: e.message });
      return [];
    }
  },

  fetchRequests: async (params = {}) => {
    if (!getAccessToken()) return [];
    try {
      const data = await teamService.getRequests(params);
      set({ requests: data });
      return data;
    } catch (e) {
      set({ error: e.message });
      return [];
    }
  },

  createSquad: async (squadData) => {
    set({ isLoading: true, error: null });
    try {
      const newSquad = await teamService.createTeam(squadData);
      set((state) => ({
        squads: [newSquad, ...state.squads],
        activeSquad: newSquad,
        isLoading: false,
      }));
      return newSquad;
    } catch (e) {
      set({ isLoading: false, error: e.message });
      throw e;
    }
  },

  inviteMember: async (teamId, user, role, message = '', roleId = null) => {
    const userId = typeof user === 'object' ? user.id : user;
    return teamService.inviteMember(teamId, userId, role, message, roleId);
  },

  applyToSquad: async (teamId, noteOrPayload = '', noteFallback = '') => {
    const payload =
      typeof noteOrPayload === 'object' && noteOrPayload !== null && !noteOrPayload.email
        ? noteOrPayload
        : { message: typeof noteOrPayload === 'string' ? noteOrPayload : noteFallback };
    return teamService.joinTeam(teamId, payload);
  },

  acceptRequest: async (requestId) => {
    const member = await teamService.acceptRequest(requestId);
    await Promise.all([get().fetchSquads(), get().fetchRequests()]);
    return member;
  },

  declineRequest: async (requestId) => {
    const updated = await teamService.declineRequest(requestId);
    set((state) => ({
      requests: state.requests.filter((r) => r.id !== requestId),
    }));
    return updated;
  },

  removeMember: async (teamId, memberId) => {
    await teamService.removeMember(teamId, memberId);
    await get().fetchSquads();
  },

  addTask: async (task) => {
    const teamId = task.teamId || get().activeSquad?.id || get().squads[0]?.id;
    if (!teamId) throw new Error('Select a squad before creating tasks.');
    const created = await taskService.createTask(teamId, task);
    set((state) => ({ tasks: [...state.tasks, created] }));
    return created;
  },

  updateTask: async (taskId, updates) => {
    const updated = await taskService.updateTask(taskId, updates);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
    }));
    return updated;
  },

  updateTaskStatus: async (taskId, newStatus, order = null) => {
    const moved = await taskService.moveTask(taskId, newStatus, order);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === taskId ? moved : t)),
    }));
    return moved;
  },

  deleteTask: async (taskId) => {
    await taskService.deleteTask(taskId);
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== taskId),
    }));
  },

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  resetFilters: () =>
    set({
      filters: {
        skill: '',
        role: '',
        availability: '',
        minReliability: 0,
        search: '',
      },
    }),
}));
