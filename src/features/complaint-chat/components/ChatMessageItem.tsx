"use client";

import { memo } from "react";
import { Flex, List, Typography } from "antd";
import { useAppTheme } from "@/theme";
import type { ChatMessage } from "../types";
import { AssistantAvatar } from "./AssistantAvatar";

const { Text } = Typography;

interface ChatMessageItemProps {
  message: ChatMessage;
}

export const ChatMessageItem = memo(function ChatMessageItem({
  message,
}: ChatMessageItemProps) {
  const { tokens } = useAppTheme();
  const isUser = message.role === "user";

  return (
    <List.Item
      style={{
        borderBlockEnd: "none",
        paddingBlock: 6,
        paddingInline: 0,
        justifyContent: isUser ? "flex-end" : "flex-start",
      }}
    >
      <Flex
        align="flex-start"
        gap={10}
        justify={isUser ? "flex-end" : "flex-start"}
        style={{ width: "100%" }}
      >
        {!isUser && <AssistantAvatar size={32} showOnlineDot={false} />}

        <div
          className="rounded-xl"
          style={{
            maxWidth: "82%",
            padding: "10px 14px",
            background: isUser
              ? tokens.surfaceRoleSelected
              : tokens.surfaceNotificationUnread,
            border: `1px solid ${
              isUser ? tokens.borderTag : tokens.borderDashboardCard
            }`,
            color: tokens.colorTextBase,
          }}
        >
          <Text
            style={{
              fontSize: 13.5,
              lineHeight: "20px",
              color: tokens.colorTextBase,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {message.content}
          </Text>
        </div>
      </Flex>
    </List.Item>
  );
});

