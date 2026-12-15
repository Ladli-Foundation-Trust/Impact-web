import axios from 'axios';
import { API_BASE_URL } from '@/config/site';

// Ported from LmsWeb/src/api/client.js: bearer token in memory, silent
// refresh-then-retry on 401 using the HttpOnly refresh cookie.
const apiClient = axios.create({ baseURL: API_BASE_URL, timeout: 15000, withCredentials: true });

let authToken = null;
let onUnauthorized = null;
let onTokenRefreshed = null;
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve(token)));
  failedQueue = [];
};

export const setAuthToken = (token) => { authToken = token || null; };
export const setUnauthorizedHandler = (fn) => { onUnauthorized = typeof fn === 'function' ? fn : null; };
export const setTokenRefreshHandler = (fn) => { onTokenRefreshed = typeof fn === 'function' ? fn : null; };

apiClient.interceptors.request.use((config) => {
  if (authToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

const toFriendlyError = (error) => {
  const data = error.response?.data;
  const out = new Error(data?.error?.message || data?.message || error.message || 'Network error');
  out.status = error.response?.status;
  out.code = data?.code;
  // Raw body, e.g. a Blob for file downloads (api/impact.js reads its message).
  out.data = data;
  return out;
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config || {};
    const status = error.response?.status;
    if (!error.response || status !== 401) return Promise.reject(toFriendlyError(error));

    const isRefreshCall = (original.url || '').includes('/auth/refresh-token');
    // A wrong password is a 401 too; never try to refresh around a login.
    const isLoginCall = (original.url || '').includes('/auth/login');
    if (isRefreshCall || isLoginCall || original._retry) {
      if (!isLoginCall && onUnauthorized) onUnauthorized();
      return Promise.reject(toFriendlyError(error));
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => failedQueue.push({ resolve, reject })).then((token) => {
        original.headers = { ...(original.headers || {}), Authorization: `Bearer ${token}` };
        original._retry = true;
        return apiClient(original);
      });
    }

    original._retry = true;
    isRefreshing = true;
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {}, { withCredentials: true });
      const token = res.data?.accessToken;
      if (!token) throw new Error('Refresh returned no token');
      setAuthToken(token);
      if (onTokenRefreshed) onTokenRefreshed(token);
      processQueue(null, token);
      original.headers = { ...(original.headers || {}), Authorization: `Bearer ${token}` };
      return apiClient(original);
    } catch (refreshErr) {
      processQueue(refreshErr, null);
      setAuthToken(null);
      if (onUnauthorized) onUnauthorized();
      return Promise.reject(toFriendlyError(refreshErr));
    } finally {
      isRefreshing = false;
    }
  },
);

export default apiClient;
