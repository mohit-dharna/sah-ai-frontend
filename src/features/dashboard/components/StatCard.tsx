"use client";

import { Card, Flex, Grid, Statistic, Typography } from "antd";
import { useAppTheme } from "@/theme";

const { Text } = Typography;
const { useBreakpoint } = Grid;

interface StatCardProps {
  label: string;
  value: number;
  subtitle: string;
  iconSrc: string;
  watermarkSrc: string;
  valueColor: string;
}

export function StatCard({
  label,
  value,
  subtitle,
  iconSrc,
  watermarkSrc,
  valueColor,
}: StatCardProps) {
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isCompact = !screens.sm;

  return (
    <Card
      style={{
        height: "100%",
        borderColor: tokens.borderDashboardCard,
        background: tokens.colorBgContainer,
        boxShadow: tokens.shadowDashboardCard,
        position: "relative",
        overflow: "hidden",
      }}
      styles={{
        body: {
          padding: isCompact ? "12px 14px" : "14px 16px",
          position: "relative",
        },
      }}
    >
      <Flex align="center" gap={isCompact ? 6 : 10} style={{ marginBottom: 4 }}>
        <img
          src={iconSrc}
          alt=""
          width={isCompact ? 18 : 20}
          height={isCompact ? 18 : 20}
          style={{ flexShrink: 0 }}
        />
        <Text
          style={{
            fontSize: isCompact ? 13 : 14,
            color: tokens.colorTextBase,
          }}
          ellipsis
        >
          {label}
        </Text>
      </Flex>

      <Statistic
        value={value}
        valueStyle={{
          fontSize: isCompact ? 24 : 28,
          lineHeight: "34px",
          fontWeight: 400,
          color: valueColor,
        }}
        style={{ position: "relative", zIndex: 1 }}
      />

      <Text
        style={{
          fontSize: isCompact ? 11.5 : 12.5,
          color: tokens.textMuted,
          display: "block",
          marginTop: 2,
          position: "relative",
          zIndex: 1,
        }}
      >
        {subtitle}
      </Text>

      <img
        src={watermarkSrc}
        alt=""
        aria-hidden="true"
        width={isCompact ? 34 : 49}
        height={isCompact ? 34 : 49}
        style={{
          position: "absolute",
          right: isCompact ? 10 : 16,
          top: "50%",
          transform: "translateY(-50%)",
          pointerEvents: "none",
        }}
      />
    </Card>
  );
}
