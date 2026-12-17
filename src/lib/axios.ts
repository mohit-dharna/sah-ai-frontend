import axios, { AxiosError, type AxiosInstance } from "axios";

export interface ApiErrorPayload {
  message?: string;
  error?: string;
  [key: string]: unknown;
}

export const axiosInstance: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorPayload>) => Promise.reject(error),
);

export function getAxiosErrorMessage(
  error: unknown,
  fallback = "An unexpected error occurred.",
): string {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    return (
      error.response?.data?.message ??
      error.response?.data?.error ??
      (error.message || fallback)
    );
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
