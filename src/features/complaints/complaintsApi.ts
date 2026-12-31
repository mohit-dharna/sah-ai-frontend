import { complaintsBaseApi } from "@/store/api/baseApi";
import type {
  AnalyzeComplaintArgs,
  AnalyzeComplaintResponse,
  CreateComplaintArgs,
  CreatedComplaintResponse,
} from "./types";

export const complaintsApi = complaintsBaseApi.injectEndpoints({
  endpoints: (builder) => ({
    createComplaint: builder.mutation<
      CreatedComplaintResponse,
      CreateComplaintArgs
    >({
      query: ({ body, accessToken }) => ({
        url: "/complaints",
        method: "POST",
        data: body,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }),
      invalidatesTags: ["Complaints"],
    }),
  }),
});

export const { useCreateComplaintMutation } =
  complaintsApi;
