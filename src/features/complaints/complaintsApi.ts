import { complaintsBaseApi } from "@/store/api/baseApi";
import type {
  CreateComplaintArgs,
  CreatedComplaintResponse,
  GetComplaintsArgs,
  GetComplaintsResponse,
} from "./types";

const DEFAULT_COMPLAINTS_PAGE_LIMIT = 10;

export const complaintsApi = complaintsBaseApi.injectEndpoints({
  endpoints: (builder) => ({
    getComplaints: builder.query<GetComplaintsResponse, GetComplaintsArgs>({
      query: ({ params, accessToken }) => ({
        url: "/complaints/me",
        method: "GET",
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? DEFAULT_COMPLAINTS_PAGE_LIMIT,
          ...(params?.status ? { status: params.status } : {}),
          ...(params?.search?.trim() ? { search: params.search.trim() } : {}),
        },
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }),
      providesTags: ["Complaints"],
    }),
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

export const { useGetComplaintsQuery, useCreateComplaintMutation } =
  complaintsApi;
