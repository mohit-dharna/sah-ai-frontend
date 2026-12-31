"use client";

import { memo, useMemo } from "react";
import Link from "next/link";
import { Breadcrumb, Grid, Typography, type BreadcrumbProps } from "antd";
import { useAppTheme } from "@/theme";
import { ASSISTANT_NAME } from "../constants";

const { Title, Paragraph } = Typography;
const { useBreakpoint } = Grid;

export const ComplaintChatHeader = memo(function ComplaintChatHeader() {
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const breadcrumbItems = useMemo<BreadcrumbProps["items"]>(
    () => [
      { title: <Link href="/dashboard">Dashboard</Link> },
      { title: "Report New Complaint" },
      { title: ASSISTANT_NAME },
    ],
    [],
  );

  return (
    <header style={{ marginBottom: isMobile ? 20 : 28 }}>
      <Breadcrumb
        items={breadcrumbItems}
        separator="/"
        style={{
          fontSize: 12.5,
          marginBottom: isMobile ? 10 : 14,
        }}
      />

      <Title
        level={1}
        className="font-marcellus"
        style={{
          fontSize: isMobile ? 24 : 30,
          lineHeight: isMobile ? "30px" : "36px",
          letterSpacing: "-0.6px",
          color: tokens.colorTextBase,
          fontWeight: 400,
          margin: "0 0 6px",
        }}
      >
        Report a New Complaint via AI
      </Title>

      <Paragraph
        style={{
          fontSize: isMobile ? 13.5 : 15,
          lineHeight: isMobile ? "20px" : "22px",
          color: tokens.textSecondary,
          marginBottom: 0,
        }}
      >
        Tell {ASSISTANT_NAME} what the issue is, and see the details auto-fill
        instantly on the right.
      </Paragraph>
    </header>
  );
});

