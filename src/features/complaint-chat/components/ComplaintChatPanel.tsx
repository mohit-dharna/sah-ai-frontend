"use client";

import { memo } from "react";
import { Card, Flex, Typography, type UploadFile } from "antd";
import { useAppTheme } from "@/theme";
import { ASSISTANT_SUBTITLE } from "../constants";
import type { ChatMessage } from "../types";
import { AssistantAvatar } from "./AssistantAvatar";
import { AssistantStatusBadge } from "./AssistantStatusBadge";
import { ComplaintChatComposer } from "./ComplaintChatComposer";
import { ComplaintChatList } from "./ComplaintChatList";

const { Text } = Typography;

interface ComplaintChatPanelProps {
  messages: ChatMessage[];
  isReplying: boolean;
  avatarSrc?: string;
  onSend: (message: string) => void;
  attachments?: UploadFile[];
  maxAttachments?: number;
  onAttachmentsChange?: (nextFileList: UploadFile[]) => void;
  onPreviewAttachment?: (file: UploadFile) => void;
  onAttachClick?: () => void;
}

export const ComplaintChatPanel = memo(function ComplaintChatPanel({
  messages,
  isReplying,
  avatarSrc,
  onSend,
  attachments,
  maxAttachments,
  onAttachmentsChange,
  onPreviewAttachment,
  onAttachClick,
}: ComplaintChatPanelProps) {
  const { tokens } = useAppTheme();

  return (
    <Card
      style={{
        height: "100%",
        minHeight: 560,
        borderColor: tokens.borderDashboardCard,
        background: tokens.colorBgContainer,
        boxShadow: tokens.shadowDashboardCard,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
      styles={{
        body: {
          padding: 0,
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
        },
      }}
    >
      <Flex
        align="center"
        justify="space-between"
        gap={12}
        style={{
          padding: "12px 16px",
          borderBottom: `1px solid ${tokens.borderNotificationDivider}`,
          flexShrink: 0,
        }}
      >
        <Flex align="center" gap={10} style={{ minWidth: 0 }}>
          <AssistantAvatar size={36} src={avatarSrc} />
          <Text
            strong
            ellipsis
            style={{ fontSize: 13.5, color: tokens.colorTextBase }}
          >
            {ASSISTANT_SUBTITLE}
          </Text>
        </Flex>

        <AssistantStatusBadge />
      </Flex>

      <ComplaintChatList messages={messages} isReplying={isReplying} />

      <div
        style={{
          padding: "12px 16px",
          borderTop: `1px solid ${tokens.borderNotificationDivider}`,
          flexShrink: 0,
        }}
      >
        <ComplaintChatComposer
          onSend={onSend}
          disabled={isReplying}
          attachments={attachments}
          maxAttachments={maxAttachments}
          onAttachmentsChange={onAttachmentsChange}
          onPreviewAttachment={onPreviewAttachment}
          onAttachClick={onAttachClick}
        />
      </div>
    </Card>
  );
});

