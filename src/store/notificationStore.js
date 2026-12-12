import { create } from 'zustand';
import { getAccessToken } from '../services/api';
import { notificationService } from '../services/notificationService';

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  isLoading: false,

  getUnreadCount: () => {
    return get().notifications.filter((n) => !n.read).length;
  },

  fetchNotifications: async (params = {}) => {
    if (!getAccessToken()) {
      set({ notifications: [] });
      return [];
    }
    set({ isLoading: true });
    try {
      const items = await notificationService.getNotifications(params);
      set({ notifications: items, isLoading: false });
      return items;
    } catch {
      set({ isLoading: false });
      return [];
    }
  },

  markAsRead: async (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true, is_read: true } : n
      ),
    }));
    if (getAccessToken() && typeof id === 'number') {
      try {
        await notificationService.markAsRead(id);
      } catch {
        // Keep optimistic state if network fails temporarily
      }
    }
  },

  markAllAsRead: async () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({
        ...n,
        read: true,
        is_read: true,
      })),
    }));
    if (getAccessToken()) {
      try {
        await notificationService.markAllAsRead();
      } catch {
        // Ignore transient failure
      }
    }
  },

  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        {
          id: `ntf_${Date.now()}`,
          timestamp: 'Just now',
          read: false,
          actionable: false,
          accent: '#2563eb',
          ...notification,
        },
        ...state.notifications,
      ],
    })),

  acceptInvitation: async (id) => {
    if (getAccessToken() && typeof id === 'number') {
      await notificationService.acceptNotification(id);
    }
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id
          ? {
            ...n,
            read: true,
            is_read: true,
            actionable: false,
            message: `${n.message} (ACCEPTED)`,
          }
          : n
      ),
    }));
  },

  declineInvitation: async (id) => {
    if (getAccessToken() && typeof id === 'number') {
      await notificationService.declineNotification(id);
    }
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id
          ? {
            ...n,
            read: true,
            is_read: true,
            actionable: false,
            message: `${n.message} (DECLINED)`,
          }
          : n
      ),
    }));
  },
}));
