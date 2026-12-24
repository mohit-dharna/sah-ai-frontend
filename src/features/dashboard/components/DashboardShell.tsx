"use client";

import type { PropsWithChildren } from "react";
import { Grid, Layout } from "antd";
import { AppFooter } from "@/components/layout/AppFooter";
import { DashboardNotificationsProvider } from "../DashboardNotificationsContext";
import { DashboardHeader } from "./DashboardHeader";

const { Content } = Layout;
const { useBreakpoint } = Grid;

export function DashboardShell({ children }: PropsWithChildren) {
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  return (
    <DashboardNotificationsProvider>
      <Layout className="civic-login-bg min-h-screen">
        <DashboardHeader />

        <Content
          style={{
            width: "100%",
            maxWidth: 1338,
            marginInline: "auto",
            padding: isMobile ? "20px 16px 32px" : "32px 24px 48px",
          }}
        >
          {children}
        </Content>

        <AppFooter />
      </Layout>
    </DashboardNotificationsProvider>
  );
}
