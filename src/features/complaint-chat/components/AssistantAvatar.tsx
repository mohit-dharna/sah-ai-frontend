"use client";

import { memo } from "react";
import { RobotOutlined } from "@ant-design/icons";
import { Avatar, Badge } from "antd";
import { useAppTheme } from "@/theme";

interface AssistantAvatarProps {
  size?: number;
  src?: string;
  showOnlineDot?: boolean;
}

export const AssistantAvatar = memo(function AssistantAvatar({
  size = 100,
  src,
  showOnlineDot = true,
}: AssistantAvatarProps) {
  const { tokens } = useAppTheme();

  const avatar = (
    <Avatar
      size={size}
      src={src}
      icon={src ? undefined : <RobotOutlined />}
      alt="My sah.ai civic assistant"
      style={{
        backgroundColor: tokens.surfaceRoleSelected,
        color: tokens.colorPrimary,
        border: `1.5px solid ${tokens.borderDashboardCard}`,
        fontSize: Math.round(size * 0.42),
        flexShrink: 0,
      }}
    />
  );

  if (!showOnlineDot) {
    return avatar;
  }

  const dotOffset = size >= 64 ? [-10, 12] : [-3, 4];

  return (
    <Badge
      dot
      color={tokens.dotResolved}
      offset={dotOffset as [number, number]}
      styles={{
        indicator: {
          width: size >= 64 ? 14 : 9,
          height: size >= 64 ? 14 : 9,
          boxShadow: `0 0 0 2px ${tokens.colorBgContainer}`,
        },
      }}
    >
      {avatar}
    </Badge>
  );
});

