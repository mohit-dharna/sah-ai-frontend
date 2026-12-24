"use client";

import Link from "next/link";
import { Button, Grid, Layout, Space } from "antd";
import { useAppTheme } from "@/theme";

const { Header } = Layout;
const { useBreakpoint } = Grid;

export function AppHeader() {
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isMobile = screens.xs || !screens.md;

  return (
    <Header
      style={{
        background: tokens.surfaceHeader,
        borderBottom: `1.5px solid ${tokens.borderHeader}`,
        height: isMobile ? 56 : 61,
        paddingInline: isMobile ? 20 : 60,
        display: "flex",
        alignItems: "center",
        justifyContent: isMobile ? "center" : "space-between",
        lineHeight: "normal",
      }}
    >
      <Link href="/" aria-label="sah.ai home">
        <img
          src="/images/login/logo-sah-ai.svg"
          alt="sah.ai"
          width={isMobile ? 76 : 110}
          height={isMobile ? 28 : 39}
        />
      </Link>

      {!isMobile && (
        <Space size={24}>
          <Button type="link" style={{ color: tokens.colorTextBase, padding: 0 }}>
            How It Works
          </Button>
          <Button type="link" style={{ color: tokens.colorTextBase, padding: 0 }}>
            Track Status
          </Button>
        </Space>
      )}
    </Header>
  );
}
