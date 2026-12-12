import { create } from 'zustand';
import { clearAuthTokens, getAccessToken } from '../services/api';
import { authService } from '../services/authService';

const GUEST_USER = {
  id: 'guest_user',
  name: 'Guest Innovator',
  role: 'Observer',
  avatarSeed: 'Guest',
  email: 'guest@crewx.app',
  isGuest: true,
};

const hasToken = typeof window !== 'undefined' && Boolean(getAccessToken());

export const useAuthStore = create((set, get) => ({
  user: hasToken ? null : GUEST_USER,
  isAuthenticated: hasToken,
  isGuest: !hasToken,
  isLoading: false,
  error: null,

  setUser: (user) =>
    set({
      user: user || GUEST_USER,
      isAuthenticated: Boolean(user && !user.isGuest),
      isGuest: !user || Boolean(user.isGuest),
      error: null,
    }),

  bootstrapSession: async () => {
    if (!getAccessToken()) {
      set({
        user: GUEST_USER,
        isAuthenticated: false,
        isGuest: true,
        isLoading: false,
      });
      return null;
    }

    set({ isLoading: true, error: null });
    try {
      const currentUser = await authService.getCurrentUser();
      set({
        user: currentUser,
        isAuthenticated: true,
        isGuest: false,
        isLoading: false,
      });
      return currentUser;
    } catch {
      clearAuthTokens();
      set({
        user: GUEST_USER,
        isAuthenticated: false,
        isGuest: true,
        isLoading: false,
      });
      return null;
    }
  },

  loginAsGuest: () => {
    clearAuthTokens();
    if (typeof window !== 'undefined') {
      localStorage.setItem('crewx_guest', 'true');
    }
    set({
      user: GUEST_USER,
      isAuthenticated: false,
      isGuest: true,
      isLoading: false,
      error: null,
    });
  },

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authService.login(credentials);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('crewx_guest');
      }
      set({
        user: data.user,
        isAuthenticated: true,
        isGuest: false,
        isLoading: false,
      });
      return data;
    } catch (err) {
      set({
        error: err.message || 'Login failed',
        isLoading: false,
      });
      throw err;
    }
  },

  loginWithGitHub: async (payload = {}) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authService.loginWithGitHub(payload);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('crewx_guest');
      }
      set({
        user: data.user,
        isAuthenticated: true,
        isGuest: false,
        isLoading: false,
      });
      return data;
    } catch (err) {
      set({
        error: err.message || 'GitHub login failed',
        isLoading: false,
      });
      throw err;
    }
  },

  register: async (formData) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authService.register(formData);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('crewx_guest');
      }
      set({
        user: data.user,
        isAuthenticated: true,
        isGuest: false,
        isLoading: false,
      });
      return data;
    } catch (err) {
      set({
        error: err.message || 'Registration failed',
        isLoading: false,
      });
      throw err;
    }
  },

  logout: async () => {
    await authService.logout();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('crewx_guest');
    }
    set({
      user: GUEST_USER,
      isAuthenticated: false,
      isGuest: true,
      error: null,
    });
  },

  updateProfile: async (updates) => {
    const { user, isGuest } = get();
    if (isGuest || !user) return null;
    const saved = await authService.updateProfile(updates);
    set({ user: saved });
    return saved;
  },

  toggleAvailability: async () => {
    const { user, isGuest } = get();
    if (isGuest || !user) return null;
    const nextAvailable = !(user.is_available ?? user.availability === 'Looking for Squad');
    const saved = await authService.updateAvailability(nextAvailable);
    set({ user: saved });
    return saved;
  },

  canInvite: () => {
    const { isAuthenticated, isGuest } = get();
    return isAuthenticated && !isGuest;
  },

  canJoinTeam: () => {
    const { isAuthenticated, isGuest } = get();
    return isAuthenticated && !isGuest;
  },
}));
