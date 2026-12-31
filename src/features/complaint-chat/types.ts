import type {
  AnalyzeComplaintRequest,
  AnalyzeComplaintResponse,
  ComplaintTaxonomyRef,
} from "@/features/complaints/types";

export type {
  AnalyzeComplaintRequest,
  AnalyzeComplaintResponse,
  ComplaintTaxonomyRef,
};

export type ChatMessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatMessageRole;
  content: string;
  createdAt: string;
}

export type ComplaintCategoryId =
  | "roads"
  | "water"
  | "streetlight"
  | "garbage"
  | "electrical";

export interface ComplaintCategoryOption {
  id: ComplaintCategoryId;
  label: string;
  prompt: string;
}

export type ComplaintAreaType = "urban" | "rural";

export type AnalyzeStatus = "idle" | "analyzing" | "succeeded" | "failed";

export interface ComplaintFormState {
  /** User-entered complaint text from chat (editable in Describe the Problem). */
  description: string;
  /** Raw AI-returned issue string kept separately and not shown as complaint text. */
  issue: string;
  type: ComplaintTaxonomyRef | null;
  subtype: ComplaintTaxonomyRef | null;
  areaType: ComplaintAreaType;
  stateCode?: number;
  stateName?: string;
  districtCode?: number;
  districtName?: string;
  subDistrictCode?: number;
  blockCode?: number;
  blockName?: string;
  urbanLocalBodyCode?: number;
  urbanLocalBodyName?: string;
  wardCode?: number;
  wardName?: string;
  lokSabhaConstituencyCode?: number;
  assemblyConstituencyCode?: number;
  landmark: string;
  lastAnalyzedText: string | null;
  status: AnalyzeStatus;
  error: string | null;
}
