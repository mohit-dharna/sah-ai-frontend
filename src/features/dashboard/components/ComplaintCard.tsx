"use client";

import { useState } from "react";
import { CheckOutlined } from "@ant-design/icons";
import { Button, Card, Flex, Grid, Tag, Typography } from "antd";
import { useAppTheme } from "@/theme";
import type { ComplaintItem } from "../types";
import { getComplaintStatusStyle } from "../utils";

const { Text, Title } = Typography;
const { useBreakpoint } = Grid;

const COMPLAINT_FALLBACK_IMAGE = "/images/dashboard/complaint-fallback.svg";

interface ComplaintCardProps {
  complaint: ComplaintItem;
  onViewComplaint?: (complaint: ComplaintItem) => void;
}

export function ComplaintCard({
  complaint,
  onViewComplaint,
}: ComplaintCardProps) {
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isCompact = !screens.sm;
  const statusStyle = getComplaintStatusStyle(complaint.status, tokens);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  const imageUrl = complaint.imageUrl?.trim() || "";
  const isFallback = !imageUrl || failedImageUrl === imageUrl;

  return (
    <Card
      style={{
        borderColor: tokens.borderDashboardCard,
        background: tokens.colorBgContainer,
        boxShadow: tokens.shadowDashboardCard,
      }}
      styles={{
        body: {
          padding: isCompact ? 12 : "12px 14px",
        },
      }}
    >
      <Flex
        vertical={isCompact}
        gap={isCompact ? 12 : 14}
        align={isCompact ? "stretch" : "center"}
      >
        <div
          className="rounded-lg overflow-hidden shrink-0"
          style={{
            width: isCompact ? "100%" : 119,
            height: isCompact ? 150 : 83,
            background: tokens.surfaceNotificationUnread,
            border: isFallback
              ? `1px solid ${tokens.borderNotificationDivider}`
              : "none",
          }}
        >
          <img
            src={isFallback ? COMPLAINT_FALLBACK_IMAGE : imageUrl}
            alt={
              isFallback
                ? "No photo attached"
                : (complaint.imageAlt ?? complaint.title)
            }
            onError={() => {
              if (imageUrl && failedImageUrl !== imageUrl) {
                setFailedImageUrl(imageUrl);
              }
            }}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>

        <Flex vertical gap={3} style={{ minWidth: 0, flex: 1 }}>
          <Flex align="center" gap={6} wrap="wrap">
            <Tag
              className="rounded-full"
              style={{
                background: tokens.tagCategoryBg,
                borderColor: tokens.tagCategoryBorder,
                color: tokens.tagCategoryText,
                fontSize: 11.5,
                lineHeight: "18px",
                paddingInline: 8,
                marginInlineEnd: 0,
              }}
            >
              {complaint.category}
            </Tag>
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
            <Text style={{ fontSize: 11.5, color: tokens.textMuted }}>
              {complaint.referenceCode} · {complaint.updatedAtLabel}
            </Text>
            {complaint.isNew && (
              <Tag
                className="rounded-full"
                style={{
                  background: tokens.tagResolvedBg,
                  borderColor: tokens.tagResolvedBorder,
                  color: tokens.tagResolvedText,
                  fontSize: 11.5,
                  lineHeight: "18px",
                  paddingInline: 8,
                  marginInlineEnd: 0,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <span
                  aria-hidden="true"
                  className="rounded-full shrink-0"
                  style={{
                    width: 6,
                    height: 6,
                    background: tokens.dotResolved,
                  }}
                />
                New
              </Tag>
            )}
          </Flex>

          <Title
            level={5}
            style={{
              margin: "2px 0 0",
              fontSize: 14,
              fontWeight: 500,
              color: tokens.colorTextBase,
            }}
          >
            {complaint.title}
          </Title>

          <Flex align="flex-start" gap={6}>
            {statusStyle.isResolved ? (
              <CheckOutlined
                style={{
                  color: statusStyle.dot,
                  fontSize: 11,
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
                  marginTop: 5,
                  background: statusStyle.dot,
                }}
              />
            )}
            <Text
              style={{
                fontSize: 12,
                lineHeight: "17px",
                color: tokens.textSecondary,
              }}
            >
              {complaint.statusSummary}
            </Text>
          </Flex>

          <div>
            <Button
              type="link"
              size="small"
              onClick={
                onViewComplaint ? () => onViewComplaint(complaint) : undefined
              }
              style={{
                padding: 0,
                height: "auto",
                fontSize: 12,
                color: tokens.colorTextBase,
                textDecoration: "underline",
              }}
            >
              View Complaint
            </Button>
          </div>
        </Flex>
      </Flex>
    </Card>
  );
}
