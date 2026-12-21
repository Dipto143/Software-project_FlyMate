import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('flymate_token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('flymate_token')) {
      localStorage.removeItem('flymate_token');
      localStorage.removeItem('flymate_user');
      if (!window.location.pathname.startsWith('/login') && window.location.pathname !== '/') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export function getApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.error) {
    const { message, details } = error.response.data.error;
    if (details?.length) return `${message}: ${details.map((d) => d.message).join('; ')}`;
    return message || fallback;
  }
  return error?.message || fallback;
}

export default api;
