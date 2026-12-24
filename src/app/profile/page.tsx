"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LogoutOutlined,
  MailOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Card,
  Descriptions,
  Space,
  Spin,
  Tag,
  Typography,
  theme,
} from "antd";
import { useAuth } from "@/features/auth/useAuth";

const { Title, Text } = Typography;

export default function ProfilePage() {
  const router = useRouter();
  const { token } = theme.useToken();
  const { user, isAuthenticated, isLoading, signOut, } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated || !user) {
    return (
      <main
        className="flex min-h-screen w-full items-center justify-center"
        style={{ backgroundColor: token.colorBgLayout }}
      >
        <Spin size="large" />
      </main>
    );
  }

  return (
    <main
      className="flex min-h-screen w-full items-center justify-center px-4 py-8"
      style={{ backgroundColor: token.colorBgLayout }}
    >
      <Card
        className="w-full max-w-xl"
        style={{ boxShadow: token.boxShadowSecondary }}
      >
        <Space direction="vertical" size="large" className="w-full">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Space size="middle" align="center">
              <Avatar
                size={56}
                icon={<UserOutlined />}
                style={{ backgroundColor: token.colorPrimary }}
              />
              <div>
                <Title level={3} style={{ margin: 0 }}>
                  {user.fullName || user.name || "User"}
                </Title>
                <Text type="secondary">Account Profile</Text>
              </div>
            </Space>

            <Button
              icon={<LogoutOutlined />}
              onClick={() => signOut("/login")}
            >
              Sign out
            </Button>
          </div>

          <Descriptions column={1} bordered size="middle">
            <Descriptions.Item label="User ID">
              <Text copyable>{user.id}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Full Name">
              {user.fullName || "Not provided"}
            </Descriptions.Item>
            <Descriptions.Item
              label={
                <Space size={6}>
                  <MailOutlined />
                  <span>Email</span>
                </Space>
              }
            >
              {user.email || <Text type="secondary">Not provided</Text>}
            </Descriptions.Item>
            <Descriptions.Item
              label={
                <Space size={6}>
                  <PhoneOutlined />
                  <span>Phone Number</span>
                </Space>
              }
            >
              {user.phoneNumber || <Text type="secondary">Not provided</Text>}
            </Descriptions.Item>
            <Descriptions.Item
              label={
                <Space size={6}>
                  <SafetyCertificateOutlined />
                  <span>Roles</span>
                </Space>
              }
            >
              {user.roles?.length ? (
                <Space size={[4, 4]} wrap>
                  {user.roles.map((role) => (
                    <Tag key={role} color="blue">
                      {role}
                    </Tag>
                  ))}
                </Space>
              ) : (
                <Text type="secondary">No roles assigned</Text>
              )}
            </Descriptions.Item>
          </Descriptions>
        </Space>
      </Card>
    </main>
  );
}
