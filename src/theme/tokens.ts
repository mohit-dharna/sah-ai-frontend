/**
 * Central design tokens (Pre-Figma Foundation).
 *
 * HUMAN-EDITED CONTROL PANEL:
 * Change values here to update the look and feel across the entire app.
 * Keep this file free of logic.
 */
export const appTokens = {
  colorPrimary: "#1677ff",
  colorSecondary: "#722ed1",
  colorBorder: "#d9d9d9",
  colorBorderSecondary: "#f0f0f0",
  lineWidth: 1,
  borderRadius: 8,
  borderRadiusSM: 6,
  borderRadiusLG: 12,
  colorBgContainer: "#ffffff",
  colorBgLayout: "#f5f5f5",
  colorTextBase: "#000000",
  fontFamily: "inherit",
  controlHeight: 36,
} as const;

export type AppTokens = typeof appTokens;
