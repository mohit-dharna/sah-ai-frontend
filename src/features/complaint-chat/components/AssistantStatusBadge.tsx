"use client";

import { memo } from "react";
import { Flex, Tag, Typography } from "antd";
import { useAppTheme } from "@/theme";
import { ASSISTANT_BADGE_LABEL } from "../constants";

const { Text } = Typography;

interface AssistantStatusBadgeProps {
  label?: string;
}

export const AssistantStatusBadge = memo(function AssistantStatusBadge({
  label = ASSISTANT_BADGE_LABEL,
}: AssistantStatusBadgeProps) {
  const { tokens } = useAppTheme();

  return (
    <Tag
      className="rounded-full"
      style={{
        background: tokens.surfaceNotifStatus,
        border: "none",
        color: tokens.colorActionText,
        paddingInline: 10,
        paddingBlock: 3,
        marginInlineEnd: 0,
      }}
    >
      <Flex align="center" gap={6}>
        <Text
          style={{
            fontSize: 11.5,
            fontWeight: 500,
            color: tokens.colorActionText,
            lineHeight: "16px",
          }}
        >
          {label}
        </Text>
        <span
          aria-hidden="true"
          className="rounded-full shrink-0"
          style={{
            width: 7,
            height: 7,
            background: tokens.dotResolved,
          }}
        />
      </Flex>
    </Tag>
  );
});

