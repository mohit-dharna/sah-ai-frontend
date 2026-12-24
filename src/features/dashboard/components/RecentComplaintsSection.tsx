"use client";

import { Card, Empty, Flex, Typography } from "antd";
import { useAppTheme } from "@/theme";
import type { ComplaintItem } from "../types";
import { ComplaintCard } from "./ComplaintCard";

const { Title, Text } = Typography;

interface RecentComplaintsSectionProps {
  complaints: ComplaintItem[];
  onViewComplaint?: (complaint: ComplaintItem) => void;
}

export function RecentComplaintsSection({
  complaints,
  onViewComplaint,
}: RecentComplaintsSectionProps) {
  const { tokens } = useAppTheme();

  return (
    <section aria-label="Recent complaints">
      <Title
        level={2}
        style={{
          fontSize: 16,
          fontWeight: 500,
          letterSpacing: "-0.3px",
          color: tokens.colorTextBase,
          margin: "0 0 12px",
        }}
      >
        Recent Complaints &amp; Live Tracking
      </Title>

      {complaints.length === 0 ? (
        <Card
          style={{
            borderColor: tokens.borderDashboardCard,
            background: tokens.colorBgContainer,
            boxShadow: tokens.shadowDashboardCard,
          }}
          styles={{
            body: {
              paddingBlock: 52,
              paddingInline: 24,
            },
          }}
        >
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <Flex vertical gap={4} align="center">
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: 500,
                    color: tokens.colorTextBase,
                  }}
                >
                  No recent complaints
                </Text>
                <Text style={{ fontSize: 13, color: tokens.textMuted }}>
                  Report a civic issue to start tracking live resolution updates
                  here.
                </Text>
              </Flex>
            }
          />
        </Card>
      ) : (
        <Flex vertical gap={11}>
          {complaints.map((complaint) => (
            <ComplaintCard
              key={complaint.id}
              complaint={complaint}
              onViewComplaint={onViewComplaint}
            />
          ))}
        </Flex>
      )}
    </section>
  );
}
