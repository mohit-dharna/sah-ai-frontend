"use client";

import { generate } from "@ant-design/colors";
import { App, ConfigProvider } from "antd";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type PropsWithChildren,
} from "react";
import { themeConfig } from "./themeConfig";
import { appTokens, type AppTokens } from "./tokens";

export interface SecondaryColorPalette {
  base: string;
  hover: string;
  active: string;
  bg: string;
}

export interface AppThemeContextValue {
  tokens: AppTokens;
  secondary: SecondaryColorPalette;
}

function buildSecondaryPalette(baseColor: string): SecondaryColorPalette {
  const palette = generate(baseColor);
  return {
    base: baseColor,
    hover: palette[4] ?? baseColor,
    active: palette[6] ?? baseColor,
    bg: palette[0] ?? baseColor,
  };
}

const defaultSecondary = buildSecondaryPalette(appTokens.colorSecondary);

const AppThemeContext = createContext<AppThemeContextValue>({
  tokens: appTokens,
  secondary: defaultSecondary,
});

export function useAppTheme(): AppThemeContextValue {
  return useContext(AppThemeContext);
}

export function AppThemeProvider({ children }: PropsWithChildren) {
  const value = useMemo<AppThemeContextValue>(() => {
    return {
      tokens: appTokens,
      secondary: buildSecondaryPalette(appTokens.colorSecondary),
    };
  }, []);

  // Set CSS variables on :root (document.documentElement) so they resolve
  // everywhere, including portals (Modal, Dropdown, Tooltip).
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--app-color-secondary", value.secondary.base);
    root.style.setProperty(
      "--app-color-secondary-hover",
      value.secondary.hover,
    );
    root.style.setProperty(
      "--app-color-secondary-active",
      value.secondary.active,
    );
    root.style.setProperty("--app-color-secondary-bg", value.secondary.bg);
  }, [value.secondary]);

  return (
    <AppThemeContext.Provider value={value}>
      <ConfigProvider theme={themeConfig}>
        <App>{children}</App>
      </ConfigProvider>
    </AppThemeContext.Provider>
  );
}
