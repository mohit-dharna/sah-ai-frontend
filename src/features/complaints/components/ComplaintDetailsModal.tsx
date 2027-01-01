"use client";

import { memo } from "react";
import { CheckOutlined } from "@ant-design/icons";
import {
  Button,
  Descriptions,
  Divider,
  Flex,
  Modal,
  Tag,
  Typography,
} from "antd";
import { getComplaintStatusStyle } from "@/features/dashboard/utils";
import { useAppTheme } from "@/theme";
import type { ComplaintListItem } from "../types";
import {
  formatComplaintLocation,
  getDefaultStatusSummary,
  mapApiStatusToDashboardStatus,
} from "../utils";

const { Text, Title } = Typography;

interface ComplaintDetailsModalProps {
  complaint: ComplaintListItem | null;
  open: boolean;
  onClose: () => void;
}

function formatDateTime(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export const ComplaintDetailsModal = memo(function ComplaintDetailsModal({
  complaint,
  open,
  onClose,
}: ComplaintDetailsModalProps) {
  const { tokens } = useAppTheme();

  if (!complaint) {
    return null;
  }

  const dashboardStatus = mapApiStatusToDashboardStatus(complaint.status);
  const statusStyle = getComplaintStatusStyle(dashboardStatus, tokens);
  const referenceCode = complaint.ticketNo.startsWith("#")
    ? complaint.ticketNo
    : `#${complaint.ticketNo}`;
  const location = formatComplaintLocation(complaint);
  const summary =
    complaint.statusSummary?.trim() ||
    getDefaultStatusSummary(complaint.status);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      centered
      width={580}
      title={
        <Flex align="center" gap={10} wrap="wrap">
          <Title
            level={4}
            className="font-marcellus"
            style={{
              margin: 0,
              fontSize: 20,
              fontWeight: 400,
              color: tokens.colorTextBase,
            }}
          >
            {referenceCode}
          </Title>
          <Tag
            className="rounded-full"
            style={{
              background: statusStyle.bg,
              borderColor: statusStyle.border,
              color: statusStyle.text,
              fontSize: 11.5,
              lineHeight: "18px",
              paddingInline: 8,
              marginInlineEnd: 0,
            }}
          >
            {statusStyle.label}
          </Tag>
        </Flex>
      }
      footer={
        <Button type="primary" onClick={onClose}>
          Close
        </Button>
      }
      styles={{
        content: {
          background: tokens.colorBgContainer,
        },
      }}
    >
      <Flex vertical gap={16} style={{ paddingTop: 4 }}>
        {complaint.imageUrl && (
          <div
            className="rounded-lg overflow-hidden"
            style={{
              width: "100%",
              maxHeight: 220,
              background: tokens.segmentedBg,
            }}
          >
            <img
              src={complaint.imageUrl}
              alt={complaint.imageAlt ?? complaint.description}
              style={{
                width: "100%",
                height: 220,
                objectFit: "cover",
                display: "block",
              }}
            />
          </div>
        )}

        <Flex
          align="flex-start"
          gap={8}
          className="rounded-lg"
          style={{
            padding: "10px 12px",
            background: tokens.surfaceNotificationUnread,
            border: `1px solid ${tokens.borderNotificationDivider}`,
          }}
        >
          {statusStyle.isResolved ? (
            <CheckOutlined
              style={{
                color: statusStyle.dot,
                fontSize: 12,
                marginTop: 4,
                flexShrink: 0,
              }}
            />
          ) : (
            <span
              aria-hidden="true"
              className="rounded-full shrink-0"
              style={{
                width: 8,
                height: 8,
                marginTop: 6,
                background: statusStyle.dot,
              }}
            />
          )}
          <Text style={{ fontSize: 13, color: tokens.textSecondary }}>
            {summary}
          </Text>
        </Flex>

        <Descriptions
          column={{ xs: 1, sm: 2 }}
          size="small"
          styles={{
            label: { color: tokens.textMuted, fontSize: 12.5 },
            content: { color: tokens.colorTextBase, fontSize: 13 },
          }}
        >
          <Descriptions.Item label="Category">
            {complaint.grievanceType?.name || "General"}
          </Descriptions.Item>
          <Descriptions.Item label="Specific Issue">
            {complaint.grievanceSubtype?.name || "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Location" span={2}>
            {location || `${complaint.locationType} area`}
          </Descriptions.Item>
          <Descriptions.Item label="Channel">
            {complaint.channel}
          </Descriptions.Item>
          <Descriptions.Item label="Filed On">
            {formatDateTime(complaint.createdAt)}
          </Descriptions.Item>
          <Descriptions.Item label="Last Updated" span={2}>
            {formatDateTime(complaint.updatedAt)}
          </Descriptions.Item>
        </Descriptions>

        <Divider
          style={{ margin: 0, borderColor: tokens.borderNotificationDivider }}
        />

        <Flex vertical gap={4}>
          <Text style={{ fontSize: 12.5, color: tokens.textMuted }}>
            Description
          </Text>
          <Text
            style={{
              fontSize: 13.5,
              lineHeight: "20px",
              color: tokens.colorTextBase,
              whiteSpace: "pre-wrap",
            }}
          >
            {complaint.description}
          </Text>
        </Flex>
      </Flex>
    </Modal>
  );
});
