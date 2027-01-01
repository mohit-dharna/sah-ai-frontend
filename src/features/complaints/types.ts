export type ComplaintChannel = "WEB" | "MOBILE" | "WHATSAPP" | "ADMIN";

export type ComplaintLocationType = "URBAN" | "RURAL";

export type ComplaintStatus =
  | "SUBMITTED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED"
  | "CLOSED";

export interface CreateComplaintRequest {
  channel: ComplaintChannel;
  description: string;
  grievanceTypeId: string;
  grievanceSubtypeId: string;
  locationType: ComplaintLocationType;
  assemblyConstituencyCode?: number;
  urbanWardCode?: number;
  gramPanchayatCode?: number;
  gpWardCode?: number;
  language?: string;
  reporterName?: string;
  reporterPhone?: string;
}

export interface CreateComplaintArgs {
  body: CreateComplaintRequest;
  accessToken: string;
}

export interface CreatedComplaintResponse {
  id: string;
  ticketNo: string;
  channel: ComplaintChannel;
  status: ComplaintStatus;
  description: string;
  grievanceTypeId: string;
  grievanceSubtypeId: string;
  locationType: ComplaintLocationType;
  stateCode: number;
  districtCode: number;
  assemblyConstituencyCode: number | null;
  urbanLocalBodyCode: number | null;
  urbanWardCode: number | null;
  blockCode: number | null;
  gramPanchayatCode: number | null;
  gpWardCode: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ComplaintTaxonomyRef {
  id: string;
  name: string;
}

export interface AnalyzeComplaintRequest {
  text: string;
}

export interface AnalyzeComplaintArgs {
  body: AnalyzeComplaintRequest;
  accessToken?: string;
}

export interface AnalyzeComplaintResponse {
  issue: string;
  type: ComplaintTaxonomyRef;
  subtype: ComplaintTaxonomyRef;
}

export interface ComplaintListItem extends CreatedComplaintResponse {
  grievanceType?: ComplaintTaxonomyRef | null;
  grievanceSubtype?: ComplaintTaxonomyRef | null;
  stateName?: string | null;
  districtName?: string | null;
  urbanLocalBodyName?: string | null;
  urbanWardName?: string | null;
  blockName?: string | null;
  gramPanchayatName?: string | null;
  statusSummary?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  isNew?: boolean;
}

export interface GetComplaintsParams {
  page?: number;
  limit?: number;
  status?: ComplaintStatus;
  search?: string;
}

export interface GetComplaintsArgs {
  params?: GetComplaintsParams;
  accessToken: string;
}

export interface ComplaintsPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface GetComplaintsCounts {
  all?: number;
  submitted?: number;
  inProgress?: number;
  resolved?: number;
}

export interface GetComplaintsResponse {
  data: ComplaintListItem[];
  meta?: ComplaintsPaginationMeta;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  counts?: GetComplaintsCounts;
}
