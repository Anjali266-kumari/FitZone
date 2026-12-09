import axios from 'axios';

export function resolveApiBaseUrl(rawEnvUrl, isDev = Boolean(import.meta.env?.DEV)) {
  const trimmed = typeof rawEnvUrl === 'string' ? rawEnvUrl.trim().replace(/\/+$/, '') : '';
  if (!trimmed) {
    return isDev ? 'http://localhost:5000/api' : '/api';
  }
  return /\/api$/i.test(trimmed) ? trimmed : `${trimmed}/api`;
}

const baseURL = resolveApiBaseUrl(
  import.meta.env?.VITE_API_BASE_URL,
  Boolean(import.meta.env?.DEV)
);

const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

export default api;
