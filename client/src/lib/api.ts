import axios from 'axios';

const baseURL = (import.meta as any).env?.VITE_API_URL || 'http://127.0.0.1:5003';

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
});

function getAccessToken() {
  return localStorage.getItem('accessToken') || '';
}

function getRefreshToken() {
  return localStorage.getItem('refreshToken') || '';
}

let refreshing: Promise<string> | null = null;

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error?.response?.status;

    if (status === 401 && !original?._retry) {
      original._retry = true;

      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        return Promise.reject(error);
      }

      if (!refreshing) {
        refreshing = api
          .post('/auth/refresh', { refreshToken })
          .then((r) => {
            const accessToken = r.data.accessToken as string;
            localStorage.setItem('accessToken', accessToken);
            return accessToken;
          })
          .finally(() => {
            refreshing = null;
          });
      }

      const newAccess = await refreshing;
      original.headers = original.headers ?? {};
      original.headers.Authorization = `Bearer ${newAccess}`;
      return api(original);
    }

    return Promise.reject(error);
  }
);
