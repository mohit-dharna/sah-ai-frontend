"use client";

import { ArrowLeftOutlined, WarningOutlined } from "@ant-design/icons";
import { Button, Flex, Form, Grid, Input, Space, Typography } from "antd";
import type { FormInstance } from "antd";
import type { DestinationType } from "@/features/auth/types";
import { validateOtp } from "@/features/auth/validation";
import { useAppTheme } from "@/theme";

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

export interface OtpFormValues {
  otp: string;
}

interface OtpVerificationFormProps {
  form: FormInstance<OtpFormValues>;
  variant: "login" | "signup";
  destination: string;
  destinationType: DestinationType;
  cooldown: number;
  submitting: boolean;
  resending?: boolean;
  canResend?: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  onFinish: (values: OtpFormValues) => void;
  onResend?: () => void;
  onChangeDestination: () => void;
  onBack: () => void;
}

function maskDestination(value: string, type: DestinationType): string {
  if (type === "email" && value.includes("@")) {
    const [local, domain] = value.split("@");
    const visible = local.slice(0, 2);
    const tld = domain.includes(".") ? `.${domain.split(".").pop()}` : domain;
    return `${visible}•••••@${tld.startsWith(".") ? tld : `.${tld}`}`;
  }
  const digits = value.replace(/\s+/g, "");
  if (digits.length <= 4) return digits;
  return `${digits.slice(0, 3)} ••••• ••${digits.slice(-3)}`;
}

export function OtpVerificationForm({
  form,
  variant,
  destination,
  destinationType,
  cooldown,
  submitting,
  resending = false,
  canResend = true,
  errorMessage,
  onClearError,
  onFinish,
  onResend,
  onChangeDestination,
  onBack,
}: OtpVerificationFormProps) {
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isMobile = screens.xs || !screens.md;

  const isEmail = destinationType === "email";
  const isSignup = variant === "signup";
  const maskedTarget = maskDestination(destination, destinationType);
  const formattedCooldown = `00:${String(cooldown).padStart(2, "0")}`;

  const headingText = isMobile
    ? "Verify OTP"
    : isEmail
      ? "Verify Your Email"
      : "Verify Your Mobile number";

  const submitLabel = isSignup ? "Verify & Complete Sign Up" : "Verify & Login";
  const backLabel = isSignup ? "Back to Sign up form" : "Back to Login";

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      requiredMark={false}
    >
      <Space direction="vertical" size={isMobile ? 12 : 16} className="w-full">
        <Title
          level={5}
          style={{
            margin: 0,
            fontSize: isMobile ? 16 : 17,
            fontWeight: 400,
            color: tokens.colorTextBase,
          }}
        >
          {headingText}
        </Title>

        <Flex justify="space-between" align="center" gap={8} wrap="wrap">
          <Text
            style={{
              fontSize: isMobile ? 13 : 14,
              color: tokens.textSecondary,
            }}
          >
            We sent a 6-digit OTP to <Text strong>{maskedTarget}</Text>
          </Text>
          <Button
            type="link"
            size="small"
            disabled={submitting}
            onClick={onChangeDestination}
            style={{ padding: 0, height: "auto", fontSize: isMobile ? 13 : 14 }}
          >
            {isEmail ? "Change email" : "Change number"}
          </Button>
        </Flex>

        <div>
          {!isMobile && (
            <Flex
              justify="space-between"
              align="center"
              style={{ marginBottom: 8 }}
            >
              <Text strong style={{ fontSize: 14 }}>
                Enter OTP
              </Text>
              {cooldown > 0 ? (
                <Text strong style={{ fontSize: 14 }}>
                  {`0:${String(cooldown).padStart(2, "0")}`}
                </Text>
              ) : (
                <Button
                  type="link"
                  size="small"
                  loading={resending}
                  disabled={submitting || !canResend || !onResend}
                  onClick={onResend}
                  style={{ padding: 0, height: "auto", fontSize: 14 }}
                >
                  Resend OTP
                </Button>
              )}
            </Flex>
          )}

          <Form.Item
            name="otp"
            validateStatus={errorMessage ? "error" : undefined}
            help={
              errorMessage ? (
                <Text type="danger" style={{ fontSize: 12 }}>
                  <WarningOutlined style={{ marginRight: 4 }} />
                  {errorMessage}
                </Text>
              ) : !isMobile ? (
                <Text type="secondary" style={{ fontSize: 12 }}>
                  6-digit code
                </Text>
              ) : undefined
            }
            style={{ marginBottom: 0 }}
          >
            <Input.OTP
              length={6}
              size={isMobile ? "middle" : "large"}
              disabled={submitting}
              status={errorMessage ? "error" : undefined}
              onChange={() => {
                if (errorMessage) onClearError();
              }}
            />
          </Form.Item>
        </div>

        {isMobile && (
          <Flex justify="start" align="center">
            {cooldown > 0 ? (
              <Text style={{ fontSize: 13, color: tokens.textSecondary }}>
                Resend OTP in <Text strong>{formattedCooldown}</Text>
              </Text>
            ) : (
              <Button
                type="link"
                size="small"
                loading={resending}
                disabled={submitting || !canResend || !onResend}
                onClick={onResend}
                style={{ padding: 0, height: "auto", fontSize: 13 }}
              >
                Resend OTP
              </Button>
            )}
          </Flex>
        )}

        <Button
          type="primary"
          htmlType="submit"
          block
          size={isMobile ? "middle" : "large"}
          loading={submitting}
          style={{ fontSize: isMobile ? 15 : 17 }}
        >
          {submitLabel}
        </Button>

        <Button
          type="link"
          block
          icon={<ArrowLeftOutlined />}
          disabled={submitting}
          onClick={onBack}
          style={{ color: tokens.textSecondary, fontSize: 13 }}
        >
          {backLabel}
        </Button>
      </Space>
    </Form>
  );
}

export { validateOtp };
