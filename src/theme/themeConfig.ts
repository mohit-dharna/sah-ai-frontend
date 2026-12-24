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
    controlHeightLG: t.controlHeightLG,
  },
  components: {
    // Per-component overrides — only add tokens here when a specific component
    // must deviate from the global tokens above (e.g. pill-shaped buttons).
    Button: {
      borderRadius: t.borderRadius,
      controlHeightLG: t.controlHeightLG,
    },
    Input: {
      borderRadius: t.borderRadius,
      controlHeightLG: t.controlHeightLG,
    },
    Select: {},
    Card: {
      borderRadiusLG: t.borderRadiusLG,
    },
    Tabs: {
      inkBarColor: t.colorPrimary,
      itemActiveColor: t.colorPrimaryTextActive,
      itemSelectedColor: t.colorPrimaryTextActive,
      itemHoverColor: t.colorPrimary,
      titleFontSize: 17,
    },
    Segmented: {
      trackBg: t.segmentedBg,
      itemSelectedBg: "#ffffff",
      borderRadius: 10,
      borderRadiusSM: t.borderRadiusSM,
    },
    Modal: {},
    Table: {},
    Menu: {
      horizontalItemSelectedColor: t.colorPrimary,
      horizontalItemHoverColor: t.colorPrimary,
      activeBarHeight: 2,
      itemBg: "transparent",
    },
  },
};
