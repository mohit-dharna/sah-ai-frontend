import { baseApi } from "@/store/api/baseApi";
import type {
  AssemblyConstituencyParams,
  BlockParams,
  DistrictCodeParams,
  GramPanchayatParams,
  LocationItem,
  PaginatedResponse,
  PaginationParams,
  StateCodeParams,
  UrbanWardParams,
} from "./types";
import { AnalyzeComplaintResponse } from "../complaint-chat";
import { AnalyzeComplaintArgs } from "../complaints/types";

const DEFAULT_LIMIT = 30;

function buildLocationParams<T extends PaginationParams>(
  params?: T | void,
): Record<string, string | number> {
  const result: Record<string, string | number> = {
    page: params?.page ?? 1,
    limit: params?.limit ?? DEFAULT_LIMIT,
  };

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (key === "page" || key === "limit" || value === undefined) continue;
      if (key === "search") {
        const trimmed = String(value).trim();
        if (trimmed) {
          result.search = trimmed;
        }
        continue;
      }
      result[key] = value as string | number;
    }
  }

  return result;
}

export const locationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStates: builder.query<
      PaginatedResponse<LocationItem>,
      PaginationParams | void
    >({
      query: (params) => ({
        url: "/locations/states",
        method: "GET",
        params: buildLocationParams(params),
      }),
    }),
    getDistricts: builder.query<
      PaginatedResponse<LocationItem>,
      StateCodeParams
    >({
      query: (params) => ({
        url: "/locations/districts",
        method: "GET",
        params: buildLocationParams(params),
      }),
    }),
    getSubDistricts: builder.query<
      PaginatedResponse<LocationItem>,
      DistrictCodeParams
    >({
      query: (params) => ({
        url: "/locations/sub-districts",
        method: "GET",
        params: buildLocationParams(params),
      }),
    }),
    getBlocks: builder.query<PaginatedResponse<LocationItem>, BlockParams>({
      query: (params) => ({
        url: "/locations/blocks",
        method: "GET",
        params: buildLocationParams(params),
      }),
    }),
    getUrbanLocalBodies: builder.query<
      PaginatedResponse<LocationItem>,
      DistrictCodeParams
    >({
      query: (params) => ({
        url: "/locations/urban-local-bodies",
        method: "GET",
        params: buildLocationParams(params),
      }),
    }),
    getLokSabhaConstituencies: builder.query<
      PaginatedResponse<LocationItem>,
      StateCodeParams
    >({
      query: (params) => ({
        url: "/locations/lok-sabha-constituencies",
        method: "GET",
        params: buildLocationParams(params),
      }),
    }),
    getAssemblyConstituencies: builder.query<
      PaginatedResponse<LocationItem>,
      AssemblyConstituencyParams
    >({
      query: (params) => ({
        url: "/locations/assembly-constituencies",
        method: "GET",
        params: buildLocationParams(params),
      }),
    }),
    getUrbanWards: builder.query<
      PaginatedResponse<LocationItem>,
      UrbanWardParams
    >({
      query: (params) => ({
        url: "/locations/urban-wards",
        method: "GET",
        params: buildLocationParams(params),
      }),
    }),
    getGramPanchayats: builder.query<
      PaginatedResponse<LocationItem>,
      GramPanchayatParams
    >({
      query: (params) => ({
        url: "/locations/gram-panchayats",
        method: "GET",
        params: buildLocationParams(params),
      }),
    }),
    analyzeComplaint: builder.mutation<
      AnalyzeComplaintResponse,
      AnalyzeComplaintArgs
    >({
      query: ({ body, accessToken }) => ({
        url: "/analyze",
        method: "POST",
        data: body,
        ...(accessToken
          ? { headers: { Authorization: `Bearer ${accessToken}` } }
          : {}),
      }),
    }),
  }),
});

export const {
  useGetStatesQuery,
  useGetDistrictsQuery,
  useGetSubDistrictsQuery,
  useGetBlocksQuery,
  useGetUrbanLocalBodiesQuery,
  useGetLokSabhaConstituenciesQuery,
  useGetAssemblyConstituenciesQuery,
  useGetUrbanWardsQuery,
  useGetGramPanchayatsQuery,
  useAnalyzeComplaintMutation
} = locationsApi;
