"use client";

import { Col, Row } from "antd";
import { useAppTheme } from "@/theme";
import type { ComplaintStats } from "../types";
import { StatCard } from "./StatCard";

interface ComplaintStatsRowProps {
  stats: ComplaintStats;
}

export function ComplaintStatsRow({ stats }: ComplaintStatsRowProps) {
  const { tokens } = useAppTheme();

  const cards = [
    {
      key: "total",
      label: "Total Complaints",
      value: stats.total,
      subtitle: "All-time reports",
      iconSrc: "/images/dashboard/icon-stat-total.svg",
      watermarkSrc: "/images/dashboard/icon-watermark-total.svg",
      valueColor: tokens.textStatDefault,
    },
    {
      key: "submitted",
      label: "Submitted",
      value: stats.submitted,
      subtitle: "New submissions",
      iconSrc: "/images/dashboard/icon-stat-submitted.svg",
      watermarkSrc: "/images/dashboard/icon-watermark-submitted.svg",
      valueColor: tokens.textStatDefault,
    },
    {
      key: "inProgress",
      label: "In Progress",
      value: stats.inProgress,
      subtitle: "Active resolution",
      iconSrc: "/images/dashboard/icon-stat-progress.svg",
      watermarkSrc: "/images/dashboard/icon-watermark-progress.svg",
      valueColor: tokens.colorPrimary,
    },
    {
      key: "resolved",
      label: "Resolved",
      value: stats.resolved,
      subtitle: "Successfully closed",
      iconSrc: "/images/dashboard/icon-stat-resolved.svg",
      watermarkSrc: "/images/dashboard/icon-watermark-resolved.svg",
      valueColor: tokens.colorSuccessText,
    },
  ];

  return (
    <Row gutter={[16, 16]}>
      {cards.map((card) => (
        <Col xs={12} sm={12} lg={6} key={card.key}>
          <StatCard
            label={card.label}
            value={card.value}
            subtitle={card.subtitle}
            iconSrc={card.iconSrc}
            watermarkSrc={card.watermarkSrc}
            valueColor={card.valueColor}
          />
        </Col>
      ))}
    </Row>
  );
}
