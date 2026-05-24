import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { extractErrorMessage } from '@/@common/utils/extract-error-message';

const ACCESS_TOKEN_KEY = 'gaia_at';
const SESSION_EXPIRED_DEBOUNCE_MS = 2000;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const API_URL = process.env.NEXT_PUBLIC_API_URL;

let lastSessionExpiredDispatch = 0;

const isNetworkOrTimeoutError = (error: AxiosError): boolean => {
  if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') return true;
  return !error.response;
};

const dispatchSessionExpired = (): void => {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  if (now - lastSessionExpiredDispatch < SESSION_EXPIRED_DEBOUNCE_MS) return;
  lastSessionExpiredDispatch = now;
  window.dispatchEvent(new CustomEvent('session:expired'));
};

const createApiClient = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: `${API_URL}/api/v1`,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
    timeout: 15_000,
    paramsSerializer: (params: Record<string, unknown>) => {
      const sp = new URLSearchParams();
      for (const [key, value] of Object.entries(params)) {
        if (Array.isArray(value)) {
          value.forEach((v) => sp.append(key, String(v)));
        } else if (value !== undefined && value !== null) {
          sp.append(key, String(value));
        }
      }
      return sp.toString();
    },
  });

  instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(ACCESS_TOKEN_KEY);
      if (stored) {
        try {
          const { token } = JSON.parse(stored) as { token: string };
          if (token) config.headers.set('Authorization', `Bearer ${token}`);
        } catch {
          localStorage.removeItem(ACCESS_TOKEN_KEY);
        }
      }
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => {
      if (response.data && typeof response.data === 'object' && 'data' in response.data) {
        return { ...response, data: response.data.data };
      }
      return response;
    },
    (error: AxiosError) => {
      const hadToken = !!error.config?.headers?.['Authorization'];
      const status = error.response?.status;

      // Only signal "session expired" for a real 401 against an authenticated
      // request. Network errors and timeouts must NOT log the user out — they
      // are transient and the cached session stays valid.
      if (
        status === 401 &&
        hadToken &&
        !isNetworkOrTimeoutError(error)
      ) {
        dispatchSessionExpired();
      }

      const message = extractErrorMessage(error);
      return Promise.reject(new ApiError(status ?? 0, message));
    },
  );

  return instance;
};

export const apiClient = createApiClient();
