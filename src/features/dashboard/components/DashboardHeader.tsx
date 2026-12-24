"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  DownOutlined,
  LogoutOutlined,
  MenuOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Badge,
  Button,
  Divider,
  Drawer,
  Dropdown,
  Empty,
  Flex,
  Grid,
  Layout,
  Menu,
  Popover,
  Space,
  Typography,
  type MenuProps,
} from "antd";
import { useAuth } from "@/features/auth/useAuth";
import { useAppTheme } from "@/theme";
import { useDashboardNotifications } from "../DashboardNotificationsContext";
import {
  getInitials,
  getRoleBadgeLabel,
  resolveDashboardRole,
} from "../utils";
import { NotificationItemRow } from "./NotificationItemRow";

const { Header } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

const NAV_ITEMS: MenuProps["items"] = [
  { key: "/dashboard", label: "Dashboard" },
  { key: "/complaints", label: "My Complaints" },
];

export function DashboardHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const { user, signOut } = useAuth();
  const { notifications, unreadCount, markAllAsRead, markAsRead } =
    useDashboardNotifications();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const displayName = user?.fullName || user?.name || "Citizen";
  const role = resolveDashboardRole(user?.roles);
  const roleLabel = getRoleBadgeLabel(role);
  const initials = getInitials(displayName);

  const selectedNavKey = pathname.startsWith("/complaints")
    ? "/complaints"
    : "/dashboard";

  const handleNavClick: MenuProps["onClick"] = ({ key }) => {
    setDrawerOpen(false);
    router.push(key);
  };

  const profileMenuItems: MenuProps["items"] = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Account Profile",
      onClick: () => router.push("/profile"),
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Sign out",
      danger: true,
      onClick: () => signOut("/login"),
    },
  ];

  const notificationsPopoverContent = (
    <div style={{ width: isMobile ? 280 : 320 }}>
      <Flex
        align="center"
        justify="space-between"
        style={{
          paddingBottom: 8,
          borderBottom: `1px solid ${tokens.borderNotificationDivider}`,
        }}
      >
        <Text strong style={{ fontSize: 14, color: tokens.colorTextBase }}>
          Notifications
        </Text>
        <Button
          type="link"
          size="small"
          disabled={unreadCount === 0}
          onClick={markAllAsRead}
          style={{ padding: 0, color: tokens.colorActionText, fontSize: 11.5 }}
        >
          Mark all as read
        </Button>
      </Flex>

      {notifications.length === 0 ? (
        <div style={{ paddingBlock: 20 }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No new notifications"
          />
        </div>
      ) : (
        <div style={{ maxHeight: 300, overflowY: "auto", marginInline: -12 }}>
          {notifications.slice(0, 5).map((item, idx) => (
            <NotificationItemRow
              key={item.id}
              notification={item}
              onSelect={markAsRead}
              showDivider={idx < Math.min(notifications.length, 5) - 1}
            />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <Header
      style={{
        background: tokens.surfaceHeader,
        borderBottom: `1.5px solid ${tokens.borderHeader}`,
        height: isMobile ? 56 : 76,
        paddingInline: isMobile ? 16 : screens.xl ? 60 : 28,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        lineHeight: "normal",
        position: "sticky",
        top: 0,
        zIndex: 20,
      }}
    >
      <Link
        href="/dashboard"
        aria-label="sah.ai dashboard"
        style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}
      >
        <img
          src="/images/login/logo-sah-ai.svg"
          alt="sah.ai"
          width={isMobile ? 84 : 110}
          height={isMobile ? 30 : 39}
        />
      </Link>

      {isMobile ? (
        <Space size={8} align="center">
          <Popover
            content={notificationsPopoverContent}
            trigger="click"
            placement="bottomRight"
          >
            <Button
              type="text"
              aria-label="Notifications"
              style={{
                width: 38,
                height: 38,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              icon={
                <Badge dot={unreadCount > 0} color={tokens.colorPrimary} offset={[-2, 2]}>
                  <img
                    src="/images/dashboard/icon-bell-header.svg"
                    alt=""
                    width={20}
                    height={20}
                  />
                </Badge>
              }
            />
          </Popover>

          <Button
            type="text"
            aria-label="Open navigation menu"
            icon={<MenuOutlined />}
            onClick={() => setDrawerOpen(true)}
            style={{ width: 38, height: 38 }}
          />
        </Space>
      ) : (
        <Flex align="center" gap={screens.lg ? 28 : 16} style={{ height: "100%" }}>
          <Menu
            mode="horizontal"
            selectedKeys={[selectedNavKey]}
            onClick={handleNavClick}
            items={NAV_ITEMS}
            disabledOverflow
            style={{
              background: "transparent",
              borderBottom: "none",
              lineHeight: "74px",
              fontSize: 16,
              minWidth: 240,
            }}
          />

          <Flex align="center" gap={16}>
            <Popover
              content={notificationsPopoverContent}
              trigger="click"
              placement="bottomRight"
            >
              <Button
                type="text"
                aria-label="Notifications"
                style={{
                  width: 36,
                  height: 36,
                  padding: 0,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                icon={
                  <Badge
                    dot={unreadCount > 0}
                    color={tokens.colorPrimary}
                    offset={[-2, 2]}
                  >
                    <img
                      src="/images/dashboard/icon-bell-header.svg"
                      alt=""
                      width={20}
                      height={20}
                    />
                  </Badge>
                }
              />
            </Popover>

            <Dropdown
              menu={{ items: profileMenuItems }}
              trigger={["click"]}
              placement="bottomRight"
            >
              <Button
                style={{
                  height: 44,
                  paddingInline: 10,
                  paddingBlock: 6,
                  borderColor: tokens.borderDashboardCard,
                  background: tokens.colorBgContainer,
                  boxShadow: tokens.shadowDashboardCard,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Avatar
                  size={28}
                  style={{
                    backgroundColor: tokens.surfaceRoleSelected,
                    color: tokens.colorPrimary,
                    fontSize: 12,
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  {initials}
                </Avatar>
                <Flex vertical align="flex-start" style={{ lineHeight: 1.2 }}>
                  <Text
                    style={{
                      fontSize: 13,
                      color: tokens.colorTextBase,
                      maxWidth: 140,
                    }}
                    ellipsis
                  >
                    {displayName}
                  </Text>
                  <Text
                    style={{
                      fontSize: 10,
                      color: tokens.colorVerified,
                    }}
                  >
                    {roleLabel}
                  </Text>
                </Flex>
                <DownOutlined
                  style={{ fontSize: 10, color: tokens.textSecondary }}
                />
              </Button>
            </Dropdown>
          </Flex>
        </Flex>
      )}

      <Drawer
        title={
          <Flex align="center" gap={10}>
            <Avatar
              size={36}
              style={{
                backgroundColor: tokens.surfaceRoleSelected,
                color: tokens.colorPrimary,
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {initials}
            </Avatar>
            <Flex vertical style={{ lineHeight: 1.25 }}>
              <Text strong style={{ fontSize: 14, color: tokens.colorTextBase }}>
                {displayName}
              </Text>
              <Text style={{ fontSize: 11, color: tokens.colorVerified }}>
                {roleLabel}
              </Text>
            </Flex>
          </Flex>
        }
        placement="right"
        width={280}
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
      >
        <Menu
          mode="vertical"
          selectedKeys={[selectedNavKey]}
          onClick={handleNavClick}
          items={NAV_ITEMS}
          style={{ borderInlineEnd: "none" }}
        />

        <Divider style={{ marginBlock: 12 }} />

        <Space direction="vertical" size={8} style={{ width: "100%" }}>
          <Button
            block
            icon={<UserOutlined />}
            onClick={() => {
              setDrawerOpen(false);
              router.push("/profile");
            }}
          >
            Account Profile
          </Button>
          <Button
            block
            danger
            icon={<LogoutOutlined />}
            onClick={() => {
              setDrawerOpen(false);
              signOut("/login");
            }}
          >
            Sign out
          </Button>
        </Space>
      </Drawer>
    </Header>
  );
}
