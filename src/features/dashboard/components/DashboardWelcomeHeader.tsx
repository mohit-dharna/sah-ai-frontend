"use client";

import Link from "next/link";
import { PlusOutlined } from "@ant-design/icons";
import { Button, Flex, Grid, Typography } from "antd";
import { useAppTheme } from "@/theme";

const { Title, Paragraph } = Typography;
const { useBreakpoint } = Grid;

interface DashboardWelcomeHeaderProps {
  displayName: string;
  locationLabel?: string;
  reportComplaintHref?: string;
}

export function DashboardWelcomeHeader({
  displayName,
  locationLabel,
  reportComplaintHref = "/complaints/new",
}: DashboardWelcomeHeaderProps) {
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const subtitle = locationLabel
    ? `Track, report, and resolve civic issues in your neighborhood · ${locationLabel}`
    : "Track, report, and resolve civic issues in your neighborhood";

  return (
    <Flex
      vertical={isMobile}
      justify="space-between"
      align={isMobile ? "stretch" : "center"}
      gap={isMobile ? 16 : 24}
      style={{
        paddingBlock: isMobile ? "8px 20px" : "24px 32px",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <Title
          level={1}
          className="font-marcellus"
          style={{
            fontSize: isMobile ? 24 : 31,
            lineHeight: isMobile ? "30px" : "38px",
            letterSpacing: "-0.7px",
            color: tokens.colorTextBase,
            marginBottom: 6,
            marginTop: 0,
            fontWeight: 400,
          }}
        >
          Welcome, {displayName}
        </Title>
        <Paragraph
          className="font-marcellus"
          style={{
            fontSize: isMobile ? 14 : 19,
            lineHeight: isMobile ? "20px" : "26px",
            color: tokens.textSecondary,
            marginBottom: 0,
          }}
        >
          {subtitle}
        </Paragraph>
      </div>

      <Link
        href={reportComplaintHref}
        style={{
          flexShrink: 0,
          width: isMobile ? "100%" : undefined,
        }}
      >
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          block={isMobile}
          tabIndex={-1}
          style={{
            fontSize: 16,
            paddingInline: 20,
          }}
        >
          Report New Complaint
        </Button>
      </Link>
    </Flex>
  );
}
