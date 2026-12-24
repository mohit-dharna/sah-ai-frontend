/**
 * Central design tokens (Pre-Figma Foundation).
 *
 * HUMAN-EDITED CONTROL PANEL:
 * Change values here to update the look and feel across the entire app.
 * Keep this file free of logic.
 */
export const appTokens = {
  colorPrimary: "#F7641A",
  colorPrimaryHover: "#fc6319",
  colorPrimaryTextActive: "#ae4109",
  colorSecondary: "#1c517f",
  colorBorder: "#C4C7CD",
  colorBorderSecondary: "#d7d8db",
  lineWidth: 1,
  borderRadius: 9,
  borderRadiusSM: 8,
  borderRadiusLG: 17,
  colorBgContainer: "#fdfdfd",
  colorBgLayout: "#fefefe",
  colorTextBase: "#080a09",
  fontFamily: 'var(--font-jost), "Jost", sans-serif',
  fontFamilyMarcellus: 'var(--font-marcellus), "Marcellus", serif',
  controlHeight: 36,
  controlHeightLG: 46,
  // Civic portal surface & semantic tokens
  surfaceHeader: "#fffefa",
  borderHeader: "#e7dfcf",
  borderCard: "#d7d9df",
  surfaceRoleSelected: "#fff6ec",
  borderRoleDefault: "#dbdce1",
  borderTag: "#d8c3a1",
  surfaceHelpline: "#f3ebe0",
  textSecondary: "#333c4a",
  textMuted: "#505b6a",
  segmentedBg: "#f2f2f4",
  socialBorder: "#dedfe3",
  // Dashboard surface, card, status & notification tokens
  borderDashboardCard: "#e3d8c8",
  borderNotificationDivider: "#e9dfd5",
  surfaceNotificationUnread: "#f8f5f0",
  surfaceNotifStatus: "#ffead6",
  surfaceNotifNotice: "#eff0f4",
  surfaceNotifResolved: "#dcf8ea",
  colorActionText: "#a44908",
  colorVerified: "#1c795f",
  colorSuccessText: "#118960",
  textStatDefault: "#151e33",
  shadowDashboardCard: "0px 1px 2px rgba(70, 48, 28, 0.04)",
  tagCategoryBg: "#f1f3f8",
  tagCategoryBorder: "#8998af",
  tagCategoryText: "#101a30",
  tagProgressBg: "#fff0de",
  tagProgressBorder: "#ff8c32",
  tagProgressText: "#a64e06",
  tagReviewBg: "#fff9df",
  tagReviewBorder: "#edc331",
  tagReviewText: "#986500",
  tagResolvedBg: "#e0f9ee",
  tagResolvedBorder: "#58ba99",
  tagResolvedText: "#006744",
  dotProgress: "#f8751b",
  dotReview: "#f8c43a",
  dotResolved: "#199649",
} as const;

export type AppTokens = typeof appTokens;
