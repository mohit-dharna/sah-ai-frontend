export interface LocationItem {
  id: number;
  code: number;
  name: string;
  isActive: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface StateCodeParams extends PaginationParams {
  stateCode?: number;
}

export interface DistrictCodeParams extends PaginationParams {
  districtCode?: number;
}

export interface BlockParams extends PaginationParams {
  districtCode?: number;
  subDistrictCode?: number;
}

export interface AssemblyConstituencyParams extends PaginationParams {
  stateCode?: number;
  districtCode?: number;
}

export interface UrbanWardParams extends PaginationParams {
  urbanLocalBodyCode?: number;
  assemblyConstituencyCode?: number;
}

export interface GramPanchayatParams extends PaginationParams {
  blockCode?: number;
  assemblyConstituencyCode?: number;
}
