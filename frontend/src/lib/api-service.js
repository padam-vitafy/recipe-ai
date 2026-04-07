import axios from 'axios';
import { getAuthToken } from '../utils/auth-token';

function resolveDefaultApiBase() {
  if (typeof window === 'undefined') {
    return 'http://localhost:8001';
  }

  if (import.meta.env.DEV) {
    const host = window.location.hostname || 'localhost';
    return `http://${host}:8001`;
  }

  return window.location.origin;
}

export const API_BASE = import.meta.env.VITE_API_BASE_URL || resolveDefaultApiBase();

const apiService = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiService.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiService.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.detail ||
      error?.response?.data?.message ||
      error?.message ||
      'Request failed';

    return Promise.reject(new Error(message));
  }
);

export default apiService;
