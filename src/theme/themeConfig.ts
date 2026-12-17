import type { ThemeConfig } from "antd";
import { appTokens as t } from "./tokens";

export const themeConfig: ThemeConfig = {
  // Exposes antd tokens as CSS variables (e.g. --ant-color-primary)
  cssVar: true,
  token: {
    colorPrimary: t.colorPrimary,
    colorBorder: t.colorBorder,
    colorBorderSecondary: t.colorBorderSecondary,
    lineWidth: t.lineWidth,
    borderRadius: t.borderRadius,
    borderRadiusSM: t.borderRadiusSM,
    borderRadiusLG: t.borderRadiusLG,
    colorBgContainer: t.colorBgContainer,
    colorBgLayout: t.colorBgLayout,
    colorTextBase: t.colorTextBase,
    fontFamily: t.fontFamily,
    controlHeight: t.controlHeight,
  },
  components: {
    // Per-component overrides — only add tokens here when a specific component
    // must deviate from the global tokens above (e.g. pill-shaped buttons).
    Button: {},
    Input: {},
    Select: {},
    Card: {
      borderRadiusLG: t.borderRadiusLG,
    },
    Modal: {},
    Table: {},
  },
};
