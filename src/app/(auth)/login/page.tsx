"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { CheckCircleFilled } from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Flex,
  Form,
  Grid,
  Input,
  Row,
  Segmented,
  Space,
  Typography,
} from "antd";
import {
  OtpVerificationForm,
  type OtpFormValues,
  validateOtp,
} from "@/features/auth/components/OtpVerificationForm";
import type { DestinationType } from "@/features/auth/types";
import { normalizeAndValidateDestination } from "@/features/auth/validation";
import { useAppTheme } from "@/theme";

const { Text } = Typography;
const { useBreakpoint } = Grid;

type UserRole = "citizen" | "leader";
type LoginMethod = "password" | "otp";

interface LoginFormValues {
  identifier: string;
  password?: string;
}

const ROLE_OPTIONS: Array<{
  key: UserRole;
  label: string;
  icon: string;
}> = [
    {
      key: "citizen",
      label: "Citizen Login",
      icon: "/images/login/icon-citizen.svg",
    },
    {
      key: "leader",
      label: "Leader Login",
      icon: "/images/login/icon-leader.svg",
    },
  ];

function inferDestinationType(rawValue: string): DestinationType {
  return rawValue.includes("@") ? "email" : "phone";
}

export default function LoginPage() {
  const router = useRouter();
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isMobile = screens.xs || !screens.md;

  const [loginForm] = Form.useForm<LoginFormValues>();
  const [otpForm] = Form.useForm<OtpFormValues>();

  const [role, setRole] = useState<UserRole>("citizen");
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("password");
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const handlePasswordOrOtpStart = async (values: LoginFormValues) => {
    setErrorMessage(null);
    const destType = inferDestinationType(values.identifier);
    const { value: normalizedIdentifier, error } =
      normalizeAndValidateDestination(values.identifier, destType);

    if (error) {
      setErrorMessage(error);
      return;
    }

    if (loginMethod === "otp") {
      setOtpSentTo(normalizedIdentifier);
      setCountdown(30);
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn("credentials", {
        mode: "login",
        identifier: normalizedIdentifier,
        password: values.password ?? "",
        role,
        deviceInfo:
          typeof navigator !== "undefined" ? navigator.userAgent : undefined,
        redirect: false,
      });

      if (!result || result.error) {
        setErrorMessage(result?.error || "Invalid credentials");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMessage("Unable to sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpVerify = async (values: OtpFormValues) => {
    setErrorMessage(null);
    const otpError = validateOtp(values.otp ?? "");
    if (otpError) {
      setErrorMessage(otpError);
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn("credentials", {
        mode: "otp-login",
        identifier: otpSentTo ?? "",
        otp: values.otp.trim(),
        role,
        deviceInfo:
          typeof navigator !== "undefined" ? navigator.userAgent : undefined,
        redirect: false,
      });

      if (!result || result.error) {
        setErrorMessage(result?.error || "Invalid or expired OTP");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMessage("Unable to verify OTP right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetOtpStep = () => {
    setOtpSentTo(null);
    setErrorMessage(null);
    otpForm.resetFields();
  };

  return (
    <>
      {otpSentTo ? (
        <OtpVerificationForm
          form={otpForm}
          variant="login"
          destination={otpSentTo}
          destinationType={inferDestinationType(otpSentTo)}
          cooldown={countdown}
          submitting={submitting}
          errorMessage={errorMessage}
          onClearError={() => setErrorMessage(null)}
          onFinish={handleOtpVerify}
          onResend={() => {
            setCountdown(30);
            otpForm.resetFields();
          }}
          onChangeDestination={handleResetOtpStep}
          onBack={handleResetOtpStep}
        />
      ) : (
        <>
          {errorMessage && (
            <Alert
              type="error"
              showIcon
              message={errorMessage}
              closable
              onClose={() => setErrorMessage(null)}
              style={{ marginBottom: 16 }}
            />
          )}
                    {/* Role Selector Cards */}
                    <Row gutter={15} style={{ marginBottom: 16 }}>
                      {ROLE_OPTIONS.map((option) => {
                        const selected = role === option.key;
                        return (
                          <Col span={12} key={option.key}>
                            <Card
                              hoverable
                              className={isMobile ? "rounded-lg" : "rounded-xl"}
                              onClick={() => setRole(option.key)}
                              style={{
                                position: "relative",
                                textAlign: "center",
                                height: isMobile ? 76 : 110,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                borderWidth: selected ? 2 : 1,
                                borderColor: selected
                                  ? tokens.colorPrimary
                                  : tokens.borderRoleDefault,
                                backgroundColor: selected
                                  ? tokens.surfaceRoleSelected
                                  : tokens.colorBgContainer,
                              }}
                              styles={{
                                body: {
                                  padding: isMobile ? 8 : 12,
                                  width: "100%",
                                },
                              }}
                            >
                              {selected && (
                                <CheckCircleFilled
                                  style={{
                                    position: "absolute",
                                    top: isMobile ? 7 : 11,
                                    right: isMobile ? 7 : 12,
                                    fontSize: isMobile ? 14 : 18,
                                    color: tokens.colorPrimary,
                                  }}
                                />
                              )}
                              <Space
                                direction="vertical"
                                size={isMobile ? 4 : 8}
                                align="center"
                              >
                                <img
                                  src={option.icon}
                                  alt=""
                                  width={isMobile ? 34 : 44}
                                  height={isMobile ? 34 : 44}
                                />
                                <Text
                                  style={{
                                    fontSize: isMobile ? 14 : 17,
                                    color: tokens.colorTextBase,
                                  }}
                                >
                                  {option.label}
                                </Text>
                              </Space>
                            </Card>
                          </Col>
                        );
                      })}
                    </Row>

                    <Form
                      form={loginForm}
                      layout="vertical"
                      onFinish={handlePasswordOrOtpStart}
                      requiredMark={false}
                    >
                      <Form.Item
                        name="identifier"
                        label={isMobile ? "Email or Mobile Number" : undefined}
                        rules={[
                          {
                            required: true,
                            whitespace: true,
                            message: "Please enter your email or mobile number",
                          },
                        ]}
                        style={{ marginBottom: 14 }}
                      >
                        <Input
                          size="large"
                          prefix={
                            <img
                              src="/images/login/icon-contact.svg"
                              alt=""
                              width={20}
                              height={20}
                            />
                          }
                          placeholder="Enter email or mobile number"
                          disabled={submitting}
                        />
                      </Form.Item>

                      <Form.Item style={{ marginBottom: 14 }}>
                        <Segmented
                          block
                          size="middle"
                          value={loginMethod}
                          onChange={(val) => {
                            setLoginMethod(val as LoginMethod);
                            setErrorMessage(null);
                          }}
                          options={[
                            { label: "Login with Password", value: "password" },
                            { label: "Login with OTP", value: "otp" },
                          ]}
                        />
                      </Form.Item>

                      {loginMethod === "password" && (
                        <>
                          <Form.Item
                            name="password"
                            rules={[
                              {
                                required: true,
                                message: "Password is required",
                              },
                            ]}
                            style={{ marginBottom: 6 }}
                          >
                            <Input.Password
                              size="large"
                              prefix={
                                <img
                                  src="/images/login/icon-lock.svg"
                                  alt=""
                                  width={20}
                                  height={20}
                                />
                              }
                              placeholder="••••••••••••"
                              autoComplete="current-password"
                              disabled={submitting}
                            />
                          </Form.Item>

                          <Flex justify="end" style={{ marginBottom: 12 }}>
                            <Button
                              type="link"
                              style={{
                                padding: 0,
                                height: "auto",
                                color: tokens.colorSecondary,
                                fontSize: 14,
                              }}
                            >
                              Forgot Password?
                            </Button>
                          </Flex>
                        </>
                      )}

                      <Form.Item style={{ marginBottom: 12 }}>
                        <Button
                          type="primary"
                          htmlType="submit"
                          block
                          size="large"
                          loading={submitting}
                          style={{ fontSize: 17 }}
                        >
                          {loginMethod === "otp" ? "Send OTP" : "Login to sah.ai"}
                        </Button>
                      </Form.Item>
                    </Form>

                    <Divider
                      plain
                      style={{
                        marginBlock: 14,
                        color: tokens.textMuted,
                        fontSize: 14,
                      }}
                    >
                      or continue with
                    </Divider>

                    <Flex justify="center" gap={11}>
                      <Button
                        aria-label="Continue with Google"
                        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
                        style={{
                          width: 37,
                          height: 37,
                          padding: 0,
                          borderColor: tokens.socialBorder,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                        icon={
                          <img
                            src="/images/login/icon-google.svg"
                            alt="Google"
                            width={18}
                            height={18}
                          />
                        }
                      />
                      <Button
                        aria-label="Continue with Apple"
                        onClick={() => signIn("apple", { callbackUrl: "/dashboard" })}
                        style={{
                          width: 37,
                          height: 37,
                          padding: 0,
                          borderColor: tokens.socialBorder,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                        icon={
                          <img
                            src="/images/login/icon-apple.svg"
                            alt="Apple"
                            width={18}
                            height={18}
                          />
                        }
                      />
                    </Flex>
                  </>
                )}
    </>
  );
}
