import { createApi } from "@reduxjs/toolkit/query/react";
import { apiClient, authClient, complaintsClient } from "@/lib/axios";
import { axiosBaseQuery } from "@/store/axiosBaseQuery";

/**
 * Root RTK Query API slice for `/api` routes (`NEXT_PUBLIC_API_BASE`).
 * Feature modules extend this via `baseApi.injectEndpoints`.
 */
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: axiosBaseQuery({ client: apiClient }),
  tagTypes: [],
  endpoints: () => ({}),
});

/**
 * RTK Query API slice for the auth microservice (`NEXT_PUBLIC_AUTH_BASE_URL`).
 * Auth feature modules extend this via `authBaseApi.injectEndpoints`.
 */
export const authBaseApi = createApi({
  reducerPath: "authApi",
  baseQuery: axiosBaseQuery({ client: authClient }),
  tagTypes: [],
  endpoints: () => ({}),
});

/**
 * RTK Query API slice for the complaints microservice (`NEXT_PUBLIC_COMPLAINTS_BASE_URL`).
 * Complaints feature modules extend this via `complaintsBaseApi.injectEndpoints`.
 */
export const complaintsBaseApi = createApi({
  reducerPath: "complaintsApi",
  baseQuery: axiosBaseQuery({ client: complaintsClient }),
  tagTypes: ["Complaints"],
  endpoints: () => ({}),
});
