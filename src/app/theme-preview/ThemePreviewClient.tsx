"use client";

import { useState } from "react";
import {
  Button,
  Card,
  DatePicker,
  Flex,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
  theme,
} from "antd";
import { useAppTheme } from "@/theme";

const { Title, Text } = Typography;

const tableColumns = [
  { title: "Token", dataIndex: "token", key: "token" },
  { title: "Value", dataIndex: "value", key: "value" },
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
    render: (status: string) => <Tag color="processing">{status}</Tag>,
  },
];

export function ThemePreviewClient() {
  const [modalOpen, setModalOpen] = useState(false);
  const { token } = theme.useToken();
  const { tokens, secondary } = useAppTheme();

  const tableData = [
    {
      key: "1",
      token: "colorPrimary",
      value: tokens.colorPrimary,
      status: "Active",
    },
    {
      key: "2",
      token: "colorSecondary",
      value: tokens.colorSecondary,
      status: "Active",
    },
    {
      key: "3",
      token: "borderRadius",
      value: `${tokens.borderRadius}px`,
      status: "Active",
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: token.colorBgLayout,
        color: token.colorText,
        padding: 24,
      }}
    >
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          <div>
            <Title level={2} style={{ marginBottom: 4 }}>
              Theme Preview (Dev Only)
            </Title>
            <Text type="secondary">
              Edit <code>src/theme/tokens.ts</code> and watch this page update.
            </Text>
          </div>

          <Card title="Secondary Color Swatch (CSS Vars + useAppTheme)">
            <Flex gap={16} wrap="wrap">
              {[
                {
                  label: "Base",
                  cssVar: "var(--app-color-secondary)",
                  jsVal: secondary.base,
                },
                {
                  label: "Hover",
                  cssVar: "var(--app-color-secondary-hover)",
                  jsVal: secondary.hover,
                },
                {
                  label: "Active",
                  cssVar: "var(--app-color-secondary-active)",
                  jsVal: secondary.active,
                },
                {
                  label: "Bg",
                  cssVar: "var(--app-color-secondary-bg)",
                  jsVal: secondary.bg,
                },
              ].map((swatch) => (
                <div
                  key={swatch.label}
                  style={{
                    border: `${token.lineWidth}px solid ${token.colorBorder}`,
                    borderRadius: token.borderRadius,
                    padding: 12,
                    minWidth: 160,
                    background: token.colorBgContainer,
                  }}
                >
                  <div
                    data-testid={`swatch-${swatch.label.toLowerCase()}`}
                    style={{
                      height: 40,
                      borderRadius: token.borderRadiusSM,
                      background: swatch.cssVar,
                      marginBottom: 8,
                    }}
                  />
                  <Text strong>{swatch.label}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {swatch.jsVal}
                  </Text>
                </div>
              ))}
            </Flex>
          </Card>

          <Card title="Buttons (Types & Sizes)">
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Flex gap={8} wrap="wrap">
                <Button type="primary">Primary</Button>
                <Button>Default</Button>
                <Button type="dashed">Dashed</Button>
                <Button type="text">Text</Button>
                <Button type="link">Link</Button>
              </Flex>
              <Flex gap={8} wrap="wrap" align="center">
                <Button type="primary" size="small">
                  Small
                </Button>
                <Button type="primary" size="middle">
                  Middle
                </Button>
                <Button type="primary" size="large">
                  Large
                </Button>
              </Flex>
            </Space>
          </Card>

          <Card title="Form Controls (Input, Select, DatePicker)">
            <Flex gap={12} wrap="wrap">
              <Input
                placeholder="Text input"
                style={{ width: 220 }}
              />
              <Select
                placeholder="Select option"
                style={{ width: 220 }}
                options={[
                  { value: "one", label: "Option One" },
                  { value: "two", label: "Option Two" },
                  { value: "three", label: "Option Three" },
                ]}
              />
              <DatePicker />
            </Flex>
          </Card>

          <Card title="Tags, Tabs & Modal Portal Check">
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Flex gap={8} wrap="wrap">
                <Tag>Default Tag</Tag>
                <Tag color="processing">Processing</Tag>
                <Tag color="success">Success</Tag>
                <Tag color="warning">Warning</Tag>
                <Tag color="error">Error</Tag>
              </Flex>

              <Tabs
                defaultActiveKey="1"
                items={[
                  {
                    key: "1",
                    label: "Overview",
                    children: "Overview tab content using theme tokens.",
                  },
                  {
                    key: "2",
                    label: "Tokens",
                    children: `Primary: ${tokens.colorPrimary} | Secondary: ${tokens.colorSecondary}`,
                  },
                  {
                    key: "3",
                    label: "Borders",
                    children: `Border: ${tokens.colorBorder} (${tokens.lineWidth}px)`,
                  },
                ]}
              />

              <Button type="primary" onClick={() => setModalOpen(true)}>
                Open Modal (Portal CSS Var Test)
              </Button>
            </Space>
          </Card>

          <Card title="Table">
            <Table
              columns={tableColumns}
              dataSource={tableData}
              pagination={false}
              size="middle"
            />
          </Card>
        </Space>
      </div>

      <Modal
        title="Modal Portal Verification"
        open={modalOpen}
        onOk={() => setModalOpen(false)}
        onCancel={() => setModalOpen(false)}
      >
        <p>
          This box is rendered inside a Modal portal and styled with{" "}
          <code>var(--app-color-secondary)</code>:
        </p>
        <div
          data-testid="modal-secondary-box"
          style={{
            marginTop: 12,
            padding: 16,
            borderRadius: token.borderRadius,
            backgroundColor: "var(--app-color-secondary-bg)",
            border: `${token.lineWidth}px solid var(--app-color-secondary)`,
            color: "var(--app-color-secondary)",
            fontWeight: 600,
          }}
        >
          var(--app-color-secondary) resolved inside portal!
        </div>
      </Modal>
    </div>
  );
}
