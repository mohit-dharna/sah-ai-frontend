import type { BaseQueryFn } from "@reduxjs/toolkit/query";
import axios, { type AxiosInstance, type AxiosRequestConfig } from "axios";
import { axiosInstance, getAxiosErrorMessage } from "@/lib/axios";

export interface AxiosBaseQueryArgs {
  url: string;
  method?: AxiosRequestConfig["method"];
  data?: AxiosRequestConfig["data"];
  params?: AxiosRequestConfig["params"];
  headers?: AxiosRequestConfig["headers"];
}

export interface AxiosBaseQueryError {
  status: number | string;
  data: unknown;
  message: string;
}

/**
 * RTK Query baseQuery powered by a provided Axios instance (defaults to `axiosInstance`).
 */
export const axiosBaseQuery =
  (
    {
      client = axiosInstance,
      baseUrl = "",
    }: { client?: AxiosInstance; baseUrl?: string } = {},
  ): BaseQueryFn<AxiosBaseQueryArgs, unknown, AxiosBaseQueryError> =>
  async ({ url, method = "GET", data, params, headers }, { signal }) => {
    try {
      const result = await client.request({
        url: baseUrl ? `${baseUrl}${url}` : url,
        method,
        data,
        params,
        headers,
        signal,
      });

      return { data: result.data };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        return {
          error: {
            status: err.response?.status ?? err.code ?? "FETCH_ERROR",
            data: err.response?.data ?? null,
            message: getAxiosErrorMessage(err),
          },
        };
      }

      return {
        error: {
          status: "CUSTOM_ERROR",
          data: null,
          message: getAxiosErrorMessage(err),
        },
      };
    }
  };
