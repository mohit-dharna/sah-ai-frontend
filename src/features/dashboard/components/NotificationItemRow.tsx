"use client";

import { Flex, Typography } from "antd";
import { useAppTheme } from "@/theme";
import type { NotificationItem } from "../types";
import { getNotificationVisualStyle } from "../utils";

const { Text } = Typography;

interface NotificationItemRowProps {
  notification: NotificationItem;
  onSelect?: (id: string) => void;
  showDivider?: boolean;
}

export function NotificationItemRow({
  notification,
  onSelect,
  showDivider = true,
}: NotificationItemRowProps) {
  const { tokens } = useAppTheme();
  const visual = getNotificationVisualStyle(notification.kind, tokens);

  return (
    <Flex
      gap={9}
      align="flex-start"
      onClick={onSelect ? () => onSelect(notification.id) : undefined}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(notification.id);
              }
            }
          : undefined
      }
      style={{
        position: "relative",
        padding: "11px 12px 9px 24px",
        background: notification.unread
          ? tokens.surfaceNotificationUnread
          : "transparent",
        borderBottom: showDivider
          ? `1px solid ${tokens.borderNotificationDivider}`
          : "none",
        cursor: onSelect ? "pointer" : "default",
      }}
    >
      {notification.unread && (
        <span
          aria-label="Unread"
          className="rounded-full"
          style={{
            position: "absolute",
            left: 10,
            top: 21,
            width: 8,
            height: 8,
            background: tokens.colorPrimary,
          }}
        />
      )}

      <Flex
        align="center"
        justify="center"
        className="rounded-md shrink-0"
        style={{
          width: 29,
          height: 29,
          background: visual.bg,
        }}
      >
        <img src={visual.iconSrc} alt="" width={17} height={17} />
      </Flex>

      <Flex vertical gap={1} style={{ minWidth: 0, flex: 1 }}>
        <Text
          strong={notification.unread}
          style={{
            fontSize: 12.5,
            lineHeight: "17px",
            color: tokens.colorTextBase,
          }}
          ellipsis={{ tooltip: notification.title }}
        >
          {notification.title}
        </Text>
        <Text
          style={{
            fontSize: 11,
            lineHeight: "15px",
            color: tokens.textSecondary,
          }}
        >
          {notification.description}
        </Text>
        <Text
          style={{
            fontSize: 10.5,
            lineHeight: "14px",
            color: tokens.textMuted,
            marginTop: 2,
          }}
        >
          {notification.meta}
        </Text>
      </Flex>
    </Flex>
  );
}
