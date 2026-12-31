import type { ComplaintCategoryOption } from "./types";

export const ASSISTANT_NAME = "My sah.ai";
export const ASSISTANT_BADGE_LABEL = "My sah.ai AI Assistant · Online";
export const ASSISTANT_SUBTITLE = "My sah.ai (AI Civic Sahayak)";

export const COMPOSER_PLACEHOLDER =
  "Describe your complaint in your own language... (e.g. broken road near market)";

export const WELCOME_DESCRIPTION =
  "Describe the problem in your own words (Hindi, English, or Hinglish) or record a voice note. Our AI will instantly analyze the details, locate the issue, and generate your complaint form.";

export const WELCOME_HELPER_HINT =
  "Type or speak your complaint above, then click \u2018Auto-Fill Form\u2019 to instantly generate and review your complaint form.";

export const DEFAULT_ASSISTANT_ACK =
  "Got it \u2014 I have noted your complaint details. Once connected to the backend, the extracted fields will auto-fill in the form on the right.";

export const DEFAULT_COMPLAINT_LOCATION = {
  areaType: "urban" as const,
  state: { value: 23, label: "Madhya Pradesh" },
  district: { value: 396, label: "Bhopal" },
  urbanLocalBody: { value: 250946, label: "Bhopal Municipal Corporation" },
  ward: { value: 32928, label: "Ward 1 - Mahatma Gandhi Ward" },
} as const;

export const MAX_MEDIA_FILES = 5;

export const COMPLAINT_CATEGORIES: readonly ComplaintCategoryOption[] = [
  {
    id: "roads",
    label: "Roads & Potholes",
    prompt: "I want to report a road or pothole issue near ",
  },
  {
    id: "water",
    label: "Water Leakage & Drainage",
    prompt: "I want to report a water leakage or drainage issue near ",
  },
  {
    id: "streetlight",
    label: "Broken Streetlight",
    prompt: "There is a broken streetlight near ",
  },
  {
    id: "garbage",
    label: "Garbage Overflow",
    prompt: "There is garbage overflowing near ",
  },
  {
    id: "electrical",
    label: "Electrical Hazard",
    prompt: "I want to report an electrical hazard near ",
  },
] as const;

