import axios, { AxiosError, type AxiosInstance } from "axios";

export interface ApiErrorPayload {
  message?: string | string[];
  error?: string;
  [key: string]: unknown;
}

export const SERVICE_BASE_URLS = {
  api: process.env.NEXT_PUBLIC_API_BASE ?? "/api",
  auth:
    process.env.NEXT_PUBLIC_AUTH_BASE_URL ??
    process.env.NEXT_AUTH_BASE_URL ??
    "/api",
  complaints: process.env.NEXT_PUBLIC_COMPLAINTS_BASE_URL ?? "/api",
} as const;

export type ApiService = keyof typeof SERVICE_BASE_URLS;

function attachInterceptors(instance: AxiosInstance): AxiosInstance {
  instance.interceptors.request.use(
    (config) => config,
    (error) => Promise.reject(error),
  );

  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiErrorPayload>) => Promise.reject(error),
  );

  return instance;
}

export function createApiClient(baseURL: string): AxiosInstance {
  const instance = axios.create({
    baseURL,
    timeout: 15000,
    headers: {
      "Content-Type": "application/json",
    },
  });

  return attachInterceptors(instance);
}

export const apiClient: AxiosInstance = createApiClient(SERVICE_BASE_URLS.api);
export const authClient: AxiosInstance = createApiClient(SERVICE_BASE_URLS.auth);
export const complaintsClient: AxiosInstance = createApiClient(
  SERVICE_BASE_URLS.complaints,
);

export const axiosInstance: AxiosInstance = apiClient;
export const authAxiosInstance: AxiosInstance = authClient;

export function getAxiosErrorMessage(
  error: unknown,
  fallback = "An unexpected error occurred.",
): string {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const rawMessage = error.response?.data?.message;
    if (Array.isArray(rawMessage) && rawMessage.length > 0) {
      return rawMessage.join(", ");
    }
    if (typeof rawMessage === "string" && rawMessage.trim().length > 0) {
      return rawMessage;
    }
    return error.response?.data?.error ?? (error.message || fallback);
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
