"use client";

import { memo, type Ref } from "react";
import { BulbOutlined } from "@ant-design/icons";
import { Card, Divider, Flex, Grid, Typography, type UploadFile } from "antd";
import { useAppTheme } from "@/theme";
import {
  ASSISTANT_SUBTITLE,
  WELCOME_DESCRIPTION,
  WELCOME_HELPER_HINT,
} from "../constants";
import type { ComplaintCategoryOption } from "../types";
import { AssistantAvatar } from "./AssistantAvatar";
import { AssistantStatusBadge } from "./AssistantStatusBadge";
import { CategorySuggestions } from "./CategorySuggestions";
import {
  ComplaintChatComposer,
  type ComplaintChatComposerHandle,
} from "./ComplaintChatComposer";

const { Title, Paragraph, Text } = Typography;
const { useBreakpoint } = Grid;

interface ComplaintChatWelcomeProps {
  firstName: string;
  avatarSrc?: string;
  onSend: (message: string) => void;
  onSelectCategory: (category: ComplaintCategoryOption) => void;
  attachments?: UploadFile[];
  maxAttachments?: number;
  onAttachmentsChange?: (nextFileList: UploadFile[]) => void;
  onPreviewAttachment?: (file: UploadFile) => void;
  onAttachClick?: () => void;
  composerRef?: Ref<ComplaintChatComposerHandle>;
}

export const ComplaintChatWelcome = memo(function ComplaintChatWelcome({
  firstName,
  avatarSrc,
  onSend,
  onSelectCategory,
  attachments,
  maxAttachments,
  onAttachmentsChange,
  onPreviewAttachment,
  onAttachClick,
  composerRef,
}: ComplaintChatWelcomeProps) {
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  return (
    <Flex justify="center" style={{ width: "100%" }}>
      <Card
        style={{
          width: "100%",
          maxWidth: 831,
          borderColor: tokens.borderDashboardCard,
          background: tokens.colorBgContainer,
          boxShadow: tokens.shadowDashboardCard,
        }}
        styles={{
          body: {
            padding: isMobile ? "28px 18px 24px" : "42px 33px 36px",
          },
        }}
      >
        <Flex vertical align="center" style={{ width: "100%" }}>
          <AssistantStatusBadge />

          <Text
            style={{
              marginTop: 8,
              marginBottom: 10,
              fontSize: 12.5,
              color: tokens.textMuted,
            }}
          >
            {ASSISTANT_SUBTITLE}
          </Text>

          <AssistantAvatar size={isMobile ? 80 : 100} src={avatarSrc} />

          <Title
            level={2}
            className="font-marcellus"
            style={{
              marginTop: 18,
              marginBottom: 8,
              fontSize: isMobile ? 20 : 22,
              lineHeight: isMobile ? "26px" : "28px",
              fontWeight: 400,
              color: tokens.colorTextBase,
              textAlign: "center",
            }}
          >
            Namaste {firstName}!
            <br />
            What civic issue can I help you report today?
          </Title>

          <Paragraph
            style={{
              maxWidth: 500,
              marginBottom: 18,
              fontSize: 12.5,
              lineHeight: "18px",
              color: tokens.textMuted,
              textAlign: "center",
            }}
          >
            {WELCOME_DESCRIPTION}
          </Paragraph>

          <div style={{ marginBottom: 18, width: "100%" }}>
            <CategorySuggestions onSelect={onSelectCategory} />
          </div>

          <div style={{ width: "100%" }}>
            <ComplaintChatComposer
              ref={composerRef}
              onSend={onSend}
              attachments={attachments}
              maxAttachments={maxAttachments}
              onAttachmentsChange={onAttachmentsChange}
              onPreviewAttachment={onPreviewAttachment}
              onAttachClick={onAttachClick}
            />
          </div>

          <Divider
            style={{
              margin: "18px 0 12px",
              borderColor: tokens.borderNotificationDivider,
              width: "70%",
              minWidth: 0,
            }}
          />

          <Flex align="center" justify="center" gap={6}>
            <BulbOutlined
              style={{
                fontSize: 12,
                color: tokens.colorPrimary,
                flexShrink: 0,
              }}
            />
            <Text
              style={{
                fontSize: 11.5,
                lineHeight: "16px",
                color: tokens.textMuted,
                textAlign: "center",
              }}
            >
              {WELCOME_HELPER_HINT}
            </Text>
          </Flex>
        </Flex>
      </Card>
    </Flex>
  );
});

