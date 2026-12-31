import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";
import { DEFAULT_COMPLAINT_LOCATION } from "./constants";
import type { AnalyzeComplaintResponse, ComplaintFormState } from "./types";

const initialState: ComplaintFormState = {
  description: "",
  issue: "",
  type: null,
  subtype: null,
  areaType: DEFAULT_COMPLAINT_LOCATION.areaType,
  stateCode: DEFAULT_COMPLAINT_LOCATION.state.value,
  stateName: DEFAULT_COMPLAINT_LOCATION.state.label,
  districtCode: DEFAULT_COMPLAINT_LOCATION.district.value,
  districtName: DEFAULT_COMPLAINT_LOCATION.district.label,
  subDistrictCode: undefined,
  blockCode: undefined,
  blockName: undefined,
  urbanLocalBodyCode: DEFAULT_COMPLAINT_LOCATION.urbanLocalBody.value,
  urbanLocalBodyName: DEFAULT_COMPLAINT_LOCATION.urbanLocalBody.label,
  wardCode: DEFAULT_COMPLAINT_LOCATION.ward.value,
  wardName: DEFAULT_COMPLAINT_LOCATION.ward.label,
  lokSabhaConstituencyCode: undefined,
  assemblyConstituencyCode: undefined,
  landmark: "",
  lastAnalyzedText: null,
  status: "idle",
  error: null,
};

type EditableComplaintFields = Partial<
  Pick<
    ComplaintFormState,
    | "description"
    | "issue"
    | "type"
    | "subtype"
    | "areaType"
    | "stateCode"
    | "stateName"
    | "districtCode"
    | "districtName"
    | "subDistrictCode"
    | "blockCode"
    | "blockName"
    | "urbanLocalBodyCode"
    | "urbanLocalBodyName"
    | "wardCode"
    | "wardName"
    | "lokSabhaConstituencyCode"
    | "assemblyConstituencyCode"
    | "landmark"
  >
>;

const complaintFormSlice = createSlice({
  name: "complaintForm",
  initialState,
  reducers: {
    setAnalyzeStarted(state, action: PayloadAction<string>) {
      state.lastAnalyzedText = action.payload;
      // Complaint text always reflects what the user typed in chat.
      state.description = action.payload;
      state.status = "analyzing";
      state.error = null;
    },
    setAnalyzedResult(state, action: PayloadAction<AnalyzeComplaintResponse>) {
      state.issue = action.payload.issue;
      state.type = action.payload.type;
      state.subtype = action.payload.subtype;
      state.status = "succeeded";
      state.error = null;
    },
    setAnalyzeFailed(state, action: PayloadAction<string>) {
      state.status = "failed";
      state.error = action.payload;
    },
    updateComplaintFormFields(
      state,
      action: PayloadAction<EditableComplaintFields>,
    ) {
      Object.assign(state, action.payload);
    },
    resetComplaintForm() {
      return initialState;
    },
  },
});

export const {
  setAnalyzeStarted,
  setAnalyzedResult,
  setAnalyzeFailed,
  updateComplaintFormFields,
  resetComplaintForm,
} = complaintFormSlice.actions;

export const complaintFormReducer = complaintFormSlice.reducer;

export const selectComplaintForm = (state: RootState) => state.complaintForm;
export const selectComplaintDescription = (state: RootState) =>
  state.complaintForm.description;
export const selectComplaintIssue = (state: RootState) =>
  state.complaintForm.issue;
export const selectComplaintType = (state: RootState) =>
  state.complaintForm.type;
export const selectComplaintSubtype = (state: RootState) =>
  state.complaintForm.subtype;
export const selectComplaintAreaType = (state: RootState) =>
  state.complaintForm.areaType;
export const selectComplaintLandmark = (state: RootState) =>
  state.complaintForm.landmark;
export const selectComplaintFormStatus = (state: RootState) =>
  state.complaintForm.status;
export const selectComplaintFormError = (state: RootState) =>
  state.complaintForm.error;
