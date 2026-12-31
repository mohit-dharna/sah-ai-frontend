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
