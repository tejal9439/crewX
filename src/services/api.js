import axios from 'axios';

const RAW_API_BASE = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'
).replace(/\/+$/, '');

export const API_BASE_URL = RAW_API_BASE.endsWith('/api')
  ? `${RAW_API_BASE}/v1`
  : RAW_API_BASE;

export const TOKEN_KEY = 'crewx_token';
export const REFRESH_KEY = 'crewx_refresh';

export function getAccessToken() {
  return typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
}

export function getRefreshToken() {
  return typeof window !== 'undefined' ? localStorage.getItem(REFRESH_KEY) : null;
}

export function setAuthTokens({ access, token, refresh } = {}) {
  if (typeof window === 'undefined') return;
  const accessToken = access || token;
  if (accessToken) {
    localStorage.setItem(TOKEN_KEY, accessToken);
  }
  if (refresh) {
    localStorage.setItem(REFRESH_KEY, refresh);
  }
}

export function clearAuthTokens() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export function extractApiError(error, fallback = 'Request failed.') {
  const data = error?.response?.data;
  if (data && typeof data === 'object') {
    const message = data.detail || data.message || data.error || fallback;
    const enriched = new Error(typeof message === 'string' ? message : fallback);
    enriched.status = error.response?.status;
    enriched.fields = data.fields || {};
    enriched.data = data;
    return enriched;
  }
  return error instanceof Error ? error : new Error(fallback);
}

/**
 * Configured Axios instance with JWT authorization & single-flight refresh interceptor
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

let refreshPromise = null;

export async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) {
    clearAuthTokens();
    throw new Error('No refresh token available.');
  }

  if (!refreshPromise) {
    refreshPromise = axios
      .post(
        `${API_BASE_URL}/auth/refresh/`,
        { refresh },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000,
        }
      )
      .then((res) => {
        const nextAccess = res.data?.access || res.data?.token;
        const nextRefresh = res.data?.refresh;
        if (!nextAccess) {
          throw new Error('Refresh response did not contain an access token.');
        }
        setAuthTokens({ access: nextAccess, refresh: nextRefresh });
        return nextAccess;
      })
      .catch((err) => {
        clearAuthTokens();
        throw err;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

// Request interceptor: attach Bearer access token
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: refresh once on 401 and retry; never loop on auth login/refresh calls
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const url = originalRequest?.url || '';

    const isAuthSkipRoute =
      url.includes('/auth/login/') ||
      url.includes('/auth/refresh/') ||
      url.includes('/auth/register/') ||
      url.includes('/auth/github/');

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthSkipRoute
    ) {
      originalRequest._retry = true;
      try {
        const newAccessToken = await refreshAccessToken();
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        clearAuthTokens();
        return Promise.reject(extractApiError(refreshError, 'Session expired. Please sign in again.'));
      }
    }

    if (status === 401 && url.includes('/auth/refresh/')) {
      clearAuthTokens();
    }

    return Promise.reject(extractApiError(error));
  }
);

export default api;
