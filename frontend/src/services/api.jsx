import axios from 'axios';

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api'),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('airbnb_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    config.headers.delete?.('Content-Type');
  }
  return config;
});

let refreshPromise;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const url = original?.url || '';

    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      url.includes('/users/refresh') ||
      url.includes('/users/login')
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      refreshPromise = refreshPromise || api.post('/users/refresh', {}, { _retry: true });
      const { data } = await refreshPromise;
      localStorage.setItem('airbnb_token', data.token);
      localStorage.setItem('airbnb_user', JSON.stringify(data.user));
      original.headers.Authorization = `Bearer ${data.token}`;
      window.dispatchEvent(new CustomEvent('airbnb:session', { detail: data }));
      return api(original);
    } catch (refreshError) {
      localStorage.removeItem('airbnb_token');
      localStorage.removeItem('airbnb_user');
      window.dispatchEvent(new Event('airbnb:session-expired'));
      return Promise.reject(refreshError);
    } finally {
      refreshPromise = undefined;
    }
  }
);

export default api;
