import api from './api';
import { mapTaskFromApi, unwrapPaginated } from './mappers';

function normalizeStatusForApi(statusValue) {
  if (!statusValue) return 'todo';
  return String(statusValue).trim().toLowerCase().replace(/-/g, '_');
}

function normalizePriorityForApi(priorityValue) {
  if (!priorityValue) return 'medium';
  return String(priorityValue).trim().toLowerCase();
}

export const taskService = {
  async getTeamTasks(teamId, params = {}) {
    const response = await api.get(`/teams/${teamId}/tasks/`, {
      params: { page_size: 100, ...params },
    });
    return unwrapPaginated(response.data).map(mapTaskFromApi);
  },

  async createTask(teamId, taskData) {
    const payload = {
      title: taskData.title,
      description: taskData.description || '',
      status: normalizeStatusForApi(taskData.status),
      priority: normalizePriorityForApi(taskData.priority),
      deadline: taskData.deadline || null,
      tags: Array.isArray(taskData.tags) ? taskData.tags : [],
    };
    const assigneeId = taskData.assigneeId ?? taskData.assignee_id;
    if (assigneeId !== undefined && assigneeId !== null && !Number.isNaN(Number(assigneeId))) {
      payload.assignee = Number(assigneeId);
    } else if (typeof taskData.assignee === 'number') {
      payload.assignee = taskData.assignee;
    }

    const response = await api.post(`/teams/${teamId}/tasks/`, payload);
    return mapTaskFromApi(response.data);
  },

  async updateTask(taskId, updates) {
    const payload = {};
    if (updates.title !== undefined) payload.title = updates.title;
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.status !== undefined) payload.status = normalizeStatusForApi(updates.status);
    if (updates.priority !== undefined) {
      payload.priority = normalizePriorityForApi(updates.priority);
    }
    if (updates.deadline !== undefined) payload.deadline = updates.deadline;
    if (updates.tags !== undefined) payload.tags = updates.tags;
    if (updates.assigneeId !== undefined) {
      payload.assignee = updates.assigneeId ? Number(updates.assigneeId) : null;
    } else if (typeof updates.assignee === 'number' || updates.assignee === null) {
      payload.assignee = updates.assignee;
    }

    const response = await api.patch(`/tasks/${taskId}/`, payload);
    return mapTaskFromApi(response.data);
  },

  async moveTask(taskId, status, order = null) {
    const payload = {
      status: normalizeStatusForApi(status),
    };
    if (order !== null && order !== undefined) {
      payload.order = order;
    }
    const response = await api.patch(`/tasks/${taskId}/move/`, payload);
    return mapTaskFromApi(response.data);
  },

  async deleteTask(taskId) {
    await api.delete(`/tasks/${taskId}/`);
  },
};

