"use client";

import Link from "next/link";
import { ReloadOutlined } from "@ant-design/icons";
import { Alert, Button, Card, Empty, Flex, Skeleton, Typography } from "antd";
import { useAppTheme } from "@/theme";
import type { ComplaintItem } from "../types";
import { ComplaintCard } from "./ComplaintCard";

const { Title, Text } = Typography;

interface RecentComplaintsSectionProps {
  complaints: ComplaintItem[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onViewComplaint?: (complaint: ComplaintItem) => void;
}

export function RecentComplaintsSection({
  complaints,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  onViewComplaint,
}: RecentComplaintsSectionProps) {
  const { tokens } = useAppTheme();

  return (
    <section aria-label="Recent complaints">
      <Flex
        align="center"
        justify="space-between"
        gap={12}
        style={{ marginBottom: 12 }}
      >
        <Title
          level={2}
          style={{
            fontSize: 16,
            fontWeight: 500,
            letterSpacing: "-0.3px",
            color: tokens.colorTextBase,
            margin: 0,
          }}
        >
          Recent Complaints &amp; Live Tracking
        </Title>

        {complaints.length > 0 && (
          <Link
            href="/complaints"
            style={{
              fontSize: 13,
              color: tokens.colorPrimary,
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            View all
          </Link>
        )}
      </Flex>

      {isError ? (
        <Alert
          type="error"
          showIcon
          message="Could not load recent complaints"
          description={
            errorMessage ||
            "Unable to load your complaints right now. Please try again."
          }
          action={
            onRetry ? (
              <Button size="small" icon={<ReloadOutlined />} onClick={onRetry}>
                Retry
              </Button>
            ) : undefined
          }
        />
      ) : isLoading ? (
        <Flex vertical gap={11}>
          {[0, 1, 2].map((idx) => (
            <Card
              key={idx}
              style={{
                borderColor: tokens.borderDashboardCard,
                background: tokens.colorBgContainer,
                boxShadow: tokens.shadowDashboardCard,
              }}
              styles={{ body: { padding: "14px 16px" } }}
            >
              <Skeleton
                active
                avatar={{ shape: "square", size: 80 }}
                paragraph={{ rows: 2 }}
              />
            </Card>
          ))}
        </Flex>
      ) : complaints.length === 0 ? (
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
