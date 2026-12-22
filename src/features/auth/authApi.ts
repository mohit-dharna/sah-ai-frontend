import { baseApi } from "@/store/api/baseApi";
import type { GenericMessageResponse, SignupRequest } from "./types";

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    signup: builder.mutation<GenericMessageResponse, SignupRequest>({
      query: (body) => ({
        url: "/auth/signup",
        method: "POST",
        data: body,
      }),
    }),
  }),
});

export const { useSignupMutation } = authApi;
