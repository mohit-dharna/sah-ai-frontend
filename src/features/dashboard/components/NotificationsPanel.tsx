"use client";

import { ArrowRightOutlined } from "@ant-design/icons";
import { Button, Card, Empty, Flex, List, Typography } from "antd";
import { useAppTheme } from "@/theme";
import type { NotificationItem } from "../types";
import { NotificationItemRow } from "./NotificationItemRow";

const { Title, Text } = Typography;

interface NotificationsPanelProps {
  notifications: NotificationItem[];
  unreadCount: number;
  onMarkAllAsRead: () => void;
  onMarkAsRead: (id: string) => void;
  onViewAll?: () => void;
}

export function NotificationsPanel({
  notifications,
  unreadCount,
  onMarkAllAsRead,
  onMarkAsRead,
  onViewAll,
}: NotificationsPanelProps) {
  const { tokens } = useAppTheme();

  return (
    <aside aria-label="Notifications">
      <Card
        style={{
          borderColor: tokens.borderDashboardCard,
          background: tokens.colorBgContainer,
          boxShadow: tokens.shadowDashboardCard,
          overflow: "hidden",
        }}
        styles={{
          header: {
            padding: "10px 14px",
            minHeight: 43,
            borderBottom: `1px solid ${tokens.borderNotificationDivider}`,
          },
          body: {
            padding: 0,
          },
        }}
        title={
          <Flex align="center" gap={6}>
            <img
              src="/images/dashboard/icon-bell-panel.svg"
              alt=""
              width={18}
              height={18}
              style={{ flexShrink: 0 }}
            />
            <Title
              level={2}
              style={{
                fontSize: 15,
                fontWeight: 500,
                color: tokens.colorTextBase,
                margin: 0,
              }}
            >
              Notifications
            </Title>
          </Flex>
        }
        extra={
          <Flex align="center" gap={8} wrap="wrap">
            <Button
              type="link"
              size="small"
              disabled={unreadCount === 0}
              onClick={onMarkAllAsRead}
              style={{
                padding: 0,
                height: "auto",
                fontSize: 11,
                color:
                  unreadCount === 0 ? tokens.textMuted : tokens.colorActionText,
              }}
            >
              Mark all as read
            </Button>
            <Button
              type="link"
              size="small"
              onClick={onViewAll}
              style={{
                padding: 0,
                height: "auto",
                fontSize: 11,
                color: tokens.colorActionText,
              }}
            >
              View All <ArrowRightOutlined style={{ fontSize: 10 }} />
            </Button>
          </Flex>
        }
      >
        {notifications.length === 0 ? (
          <div style={{ paddingBlock: 40, paddingInline: 16 }}>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <Flex vertical gap={2} align="center">
                  <Text
                    style={{
                      fontSize: 13.5,
                      fontWeight: 500,
                      color: tokens.colorTextBase,
                    }}
                  >
                    No new notifications
                  </Text>
                  <Text style={{ fontSize: 12, color: tokens.textMuted }}>
                    Updates on your complaints will show up here.
                  </Text>
                </Flex>
              }
            />
          </div>
        ) : (
          <>
            <List
              dataSource={notifications}
              split={false}
              renderItem={(item, index) => (
                <List.Item style={{ padding: 0, display: "block" }}>
                  <NotificationItemRow
                    notification={item}
                    onSelect={onMarkAsRead}
                    showDivider={index < notifications.length - 1}
                  />
                </List.Item>
              )}
            />

            <Flex
              justify="center"
              align="center"
              style={{
                borderTop: `1px solid ${tokens.borderNotificationDivider}`,
                height: 40,
              }}
            >
              <Button
                type="link"
                size="small"
                onClick={onViewAll}
                style={{
                  fontSize: 11.5,
                  color: tokens.colorTextBase,
                }}
              >
                View All Notifications{" "}
                <ArrowRightOutlined style={{ fontSize: 10 }} />
              </Button>
            </Flex>
          </>
        )}
      </Card>
    </aside>
  );
}
