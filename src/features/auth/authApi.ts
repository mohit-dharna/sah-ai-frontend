import { authBaseApi } from "@/store/api/baseApi";
import type { GenericMessageResponse, SignupRequest } from "./types";

export const authApi = authBaseApi.injectEndpoints({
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
