"use client";

import type { PropsWithChildren } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Card,
  Col,
  Flex,
  Grid,
  Layout,
  Row,
  Space,
  Tabs,
  Tag,
  Typography,
} from "antd";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";
import { useAppTheme } from "@/theme";

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;
const { useBreakpoint } = Grid;

const FEATURE_PILLS = [
  { label: "Direct Leader Access", icon: "/images/login/icon-bank.svg" },
  { label: "Instant Resolution Tracking", icon: "/images/login/icon-bolt.svg" },
  { label: "Built for Every Citizen", icon: "/images/login/icon-people.svg" },
] as const;

export default function AuthLayout({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname();
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isDesktop = screens.lg ?? true;
  const isMobile = screens.xs || !screens.md;

  const activeTab = pathname.startsWith("/signup") ? "signup" : "login";
  const showAuthTabs = pathname !== "/signup/area-profile";

  return (
    <Layout className="civic-login-bg min-h-screen">
      <AppHeader />

      <Content
        style={{
          display: "flex",
          alignItems: isDesktop ? "center" : "flex-start",
          justifyContent: "center",
          padding: isMobile ? "16px 0 0" : "32px 24px",
        }}
      >
        <div style={{ width: "100%", maxWidth: 1290 }}>
          <Row
            gutter={isMobile ? [0, 20] : [48, 32]}
            align="middle"
            justify="space-between"
          >
            {/* Left / Top Hero Section — persisted across /login and /signup */}
            <Col xs={24} lg={13} xl={14}>
              <Space
                direction="vertical"
                size={isMobile ? 12 : 16}
                style={{ width: "100%" }}
              >
                <img
                  src="/images/login/hero-illustration.png"
                  alt="Citizens meeting a civic leader outside the municipal council"
                  style={{
                    width: "100%",
                    maxWidth: 747,
                    height: "auto",
                    display: "block",
                    marginInline: isDesktop ? 0 : "auto",
                  }}
                />

                <div style={{ paddingInline: isMobile ? 24 : 0 }}>
                  <Title
                    level={1}
                    className="font-marcellus"
                    style={{
                      fontSize: isMobile ? 26 : 51,
                      lineHeight: isMobile ? "32px" : "58.65px",
                      letterSpacing: isMobile ? "-0.55px" : "-1.15px",
                      color: tokens.colorTextBase,
                      marginBottom: 8,
                      marginTop: isMobile ? 4 : 12,
                    }}
                  >
                    Empower Your City.
                    <br />
                    Report in Seconds.
                  </Title>

                  <Paragraph
                    className="font-marcellus"
                    style={{
                      fontSize: isMobile ? 14 : 20,
                      letterSpacing: "-0.2px",
                      color: tokens.colorTextBase,
                      marginBottom: isMobile ? 4 : 12,
                    }}
                  >
                    The trusted civic portal connecting citizens and leaders.
                  </Paragraph>

                  {isDesktop && (
                    <Flex gap={9} wrap="wrap">
                      {FEATURE_PILLS.map((pill) => (
                        <Tag
                          key={pill.label}
                          className="rounded-full"
                          icon={
                            <img
                              src={pill.icon}
                              alt=""
                              width={16}
                              height={16}
                              style={{ verticalAlign: "middle", marginRight: 5 }}
                            />
                          }
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            minHeight: 34,
                            paddingInline: 12,
                            borderColor: tokens.borderTag,
                            background: "transparent",
                            color: tokens.colorTextBase,
                            fontSize: 14,
                            marginInlineEnd: 0,
                          }}
                        >
                          {pill.label}
                        </Tag>
                      ))}
                    </Flex>
                  )}
                </div>
              </Space>
            </Col>

            {/* Right / Bottom Auth Card */}
            <Col xs={24} lg={11} xl={10}>
              <Card
                style={{
                  width: "100%",
                  maxWidth: isMobile ? "100%" : 459,
                  marginInline: "auto",
                  borderColor: tokens.borderCard,
                  boxShadow: "0px 8px 16px rgba(37, 41, 47, 0.08)",
                  borderBottomLeftRadius: isMobile ? 0 : 17,
                  borderBottomRightRadius: isMobile ? 0 : 17,
                }}
                styles={{
                  body: {
                    padding: isMobile ? "16px 20px 28px" : "28px 30px",
                  },
                }}
              >
                {!isMobile && (
                  <Space
                    direction="vertical"
                    size={2}
                    align="center"
                    style={{ width: "100%", marginBottom: 8 }}
                  >
                    <Title
                      level={2}
                      className="font-marcellus"
                      style={{
                        fontSize: 36,
                        margin: 0,
                        color: tokens.colorTextBase,
                      }}
                    >
                      sah.ai
                    </Title>
                    <Text
                      style={{
                        fontSize: 16,
                        color: tokens.textSecondary,
                      }}
                    >
                      Civic Help Portal
                    </Text>
                  </Space>
                )}

                {showAuthTabs && (
                  <Tabs
                    activeKey={activeTab}
                    centered
                    onChange={(key) => {
                      router.push(key === "signup" ? "/signup" : "/login");
                    }}
                    items={[
                      { key: "login", label: "Login" },
                      { key: "signup", label: "Sign Up" },
                    ]}
                    style={{ marginBottom: 16 }}
                  />
                )}

                {children}
              </Card>
            </Col>
          </Row>
        </div>
      </Content>

      <AppFooter />
    </Layout>
  );
}
