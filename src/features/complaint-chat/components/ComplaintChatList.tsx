"use client";

import { memo, useCallback, useEffect, useRef } from "react";
import { List } from "antd";
import type { ChatMessage } from "../types";
import { ChatMessageItem } from "./ChatMessageItem";

interface ComplaintChatListProps {
  messages: ChatMessage[];
  isReplying?: boolean;
}

export const ComplaintChatList = memo(function ComplaintChatList({
  messages,
  isReplying = false,
}: ComplaintChatListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isReplying]);

  const renderItem = useCallback(
    (message: ChatMessage) => <ChatMessageItem message={message} />,
    [],
  );

  return (
    <div
      role="log"
      aria-live="polite"
      aria-label="Chat conversation"
      style={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        paddingInline: 16,
        paddingBlock: 12,
      }}
    >
      <List<ChatMessage>
        rowKey="id"
        dataSource={messages}
        loading={isReplying}
        split={false}
        renderItem={renderItem}
      />
      <div ref={bottomRef} aria-hidden="true" />
    </div>
  );
});

