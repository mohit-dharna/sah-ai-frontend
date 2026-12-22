"use client";

import { Grid, Layout, Space, Tag, Typography } from "antd";
import { useAppTheme } from "@/theme";

const { Footer } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

export function AppFooter() {
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isMobile = screens.xs || !screens.md;

  if (isMobile) {
    return null;
  }

  return (
    <Footer
      style={{
        background: tokens.surfaceHeader,
        borderTop: `1.5px solid ${tokens.borderHeader}`,
        padding: "8px 60px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Text style={{ fontSize: 11, color: tokens.textSecondary }}>
        © 2026 sah.ai · Civic Help Portal
      </Text>

      <Space size={12} align="center">
        <Text style={{ fontSize: 11, color: tokens.colorTextBase }}>
          support@sah.ai
        </Text>
        <Tag
          className="rounded-xl"
          icon={
            <img
              src="/images/login/icon-helpline.svg"
              alt=""
              width={14}
              height={14}
              style={{ verticalAlign: "middle", marginRight: 4 }}
            />
          }
          style={{
            background: tokens.surfaceHelpline,
            border: "none",
            color: tokens.colorTextBase,
            fontSize: 11,
            paddingInline: 8,
            paddingBlock: 2,
            marginInlineEnd: 0,
          }}
        >
          Helpline: 1800-200-7242
        </Tag>
      </Space>
    </Footer>
  );
}
