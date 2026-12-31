"use client";

import { memo, useCallback, useState } from "react";
import { CheckOutlined, CopyOutlined } from "@ant-design/icons";
import { App, Button, Col, Divider, Flex, Modal, Row, Typography } from "antd";
import { useAppTheme } from "@/theme";

const { Title, Text } = Typography;

export interface ComplaintSuccessModalProps {
  open: boolean;
  ticketNo: string;
  category: string;
  location: string;
  statusLabel?: string;
  onViewComplaints: () => void;
  onBackToDashboard: () => void;
}

export const ComplaintSuccessModal = memo(function ComplaintSuccessModal({
  open,
  ticketNo,
  category,
  location,
  statusLabel = "Submitted",
  onViewComplaints,
  onBackToDashboard,
}: ComplaintSuccessModalProps) {
  const { message } = App.useApp();
  const { tokens } = useAppTheme();
  const [copied, setCopied] = useState(false);

  const displayTicketNo = ticketNo.startsWith("#") ? ticketNo : `#${ticketNo}`;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(ticketNo);
      setCopied(true);
      message.success("Complaint ID copied to clipboard.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      message.error("Could not copy Complaint ID.");
    }
  }, [message, ticketNo]);

  return (
    <Modal
      open={open}
      centered
      footer={null}
      closable={false}
      maskClosable={false}
      keyboard={false}
      width={460}
      styles={{
        content: {
          padding: "36px 32px 28px",
          background: tokens.colorBgContainer,
        },
        body: {
          padding: 0,
        },
      }}
    >
      <Flex vertical align="center" style={{ width: "100%" }}>
        {/* Success Icon with Decorative Sparkles */}
        <div
          aria-hidden="true"
          style={{
            position: "relative",
            width: 112,
            height: 96,
            marginBottom: 16,
          }}
        >
          {/* Large sparkle (top right) */}
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            style={{
              position: "absolute",
              top: 2,
              right: 8,
              color: tokens.tagResolvedBorder,
            }}
          >
            <path
              d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z"
              fill="currentColor"
            />
          </svg>
          {/* Small sparkle (right) */}
          <svg
            width="10"
            height="10"
            viewBox="0 0 16 16"
            fill="none"
            style={{
              position: "absolute",
              top: 22,
              right: 0,
              color: tokens.tagResolvedBorder,
            }}
          >
            <path
              d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z"
              fill="currentColor"
            />
          </svg>
          {/* Small sparkle (bottom left) */}
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            style={{
              position: "absolute",
              bottom: 6,
              left: 6,
              color: tokens.tagResolvedBorder,
            }}
          >
            <path
              d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z"
              fill="currentColor"
            />
          </svg>

          {/* Soft green halo + check circle */}
          <Flex
            align="center"
            justify="center"
            className="rounded-full"
            style={{
              position: "absolute",
              top: 6,
              left: 14,
              width: 84,
              height: 84,
              background: tokens.surfaceNotifResolved,
            }}
          >
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              style={{ color: tokens.dotResolved }}
            >
              <circle
                cx="24"
                cy="24"
                r="20"
                stroke="currentColor"
                strokeWidth="3.5"
              />
              <path
                d="M15.5 24.5L21 30L32.5 18.5"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Flex>
        </div>

        {/* Heading & Subtitle */}
        <Title
          level={3}
          style={{
            margin: 0,
            marginBottom: 8,
            textAlign: "center",
            fontFamily: tokens.fontFamilyMarcellus,
            fontSize: 26,
            lineHeight: "32px",
            fontWeight: 500,
            color: tokens.textStatDefault,
          }}
        >
          Complaint Registered Successfully!
        </Title>

        <Text
          style={{
            textAlign: "center",
            fontSize: 14,
            lineHeight: "20px",
            color: tokens.textMuted,
            marginBottom: 24,
          }}
        >
          Your civic complaint has been logged and queued for resolution.
        </Text>

        {/* Details Summary Card */}
        <div
          className="rounded-2xl"
          style={{
            width: "100%",
            padding: "18px 20px",
            border: `1px solid ${tokens.colorBorder}`,
            background: tokens.colorBgContainer,
            marginBottom: 24,
          }}
        >
          <Flex align="center" justify="space-between" gap={12}>
            <Flex vertical gap={2} style={{ minWidth: 0 }}>
              <Flex align="center" gap={6}>
                <Text style={{ fontSize: 13, color: tokens.textMuted }}>
                  Complaint ID:
                </Text>
                <Button
                  type="text"
                  size="small"
                  aria-label="Copy complaint ID"
                  onClick={handleCopy}
                  icon={
                    copied ? (
                      <CheckOutlined style={{ color: tokens.dotResolved }} />
                    ) : (
                      <CopyOutlined style={{ color: tokens.textMuted }} />
                    )
                  }
                  style={{
                    width: 24,
                    height: 24,
                    padding: 0,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                />
              </Flex>
              <Text
                strong
                style={{
                  fontSize: 20,
                  lineHeight: "26px",
                  letterSpacing: "0.02em",
                  color: tokens.textStatDefault,
                }}
              >
                {displayTicketNo}
              </Text>
            </Flex>

            <span
              className="rounded-full"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "4px 12px",
                background: tokens.tagResolvedBg,
                border: `1px solid ${tokens.tagResolvedBorder}`,
                color: tokens.colorSuccessText,
                fontSize: 12.5,
                fontWeight: 500,
                lineHeight: "18px",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              <CheckOutlined style={{ fontSize: 11 }} />
              {statusLabel}
            </span>
          </Flex>

          <Divider
            style={{
              margin: "16px 0",
              borderColor: tokens.colorBorderSecondary,
            }}
          />

          <Row gutter={[16, 12]}>
            <Col xs={24} sm={10}>
              <Flex vertical gap={2}>
                <Text style={{ fontSize: 12.5, color: tokens.textMuted }}>
                  Category
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    lineHeight: "20px",
                    color: tokens.textStatDefault,
                  }}
                >
                  {category || "—"}
                </Text>
              </Flex>
            </Col>

            <Col xs={24} sm={14}>
              <Flex vertical gap={2}>
                <Text style={{ fontSize: 12.5, color: tokens.textMuted }}>
                  Location
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    lineHeight: "20px",
                    color: tokens.textStatDefault,
                  }}
                >
                  {location || "—"}
                </Text>
              </Flex>
            </Col>
          </Row>
        </div>

        {/* Stacked Action Buttons */}
        <Flex vertical gap={12} style={{ width: "100%" }}>
          <Button
            type="primary"
            block
            size="large"
            onClick={onViewComplaints}
            style={{
              height: 48,
              fontSize: 15,
              fontWeight: 600,
            }}
          >
            View in My Complaints
          </Button>

          <Button
            block
            size="large"
            onClick={onBackToDashboard}
            style={{
              height: 48,
              fontSize: 15,
              fontWeight: 600,
              color: tokens.textStatDefault,
              borderColor: tokens.colorBorder,
              background: tokens.colorBgContainer,
            }}
          >
            Back to Dashboard
          </Button>
        </Flex>
      </Flex>
    </Modal>
  );
});
