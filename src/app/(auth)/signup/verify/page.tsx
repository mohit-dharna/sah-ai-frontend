"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowLeftOutlined, WarningOutlined } from "@ant-design/icons";
import { Alert, Button, Flex, Form, Input, Space, Typography } from "antd";
import { useSignupMutation } from "@/features/auth/authApi";
import type { DestinationType, SignupRequest } from "@/features/auth/types";
import { validateOtp } from "@/features/auth/validation";
import { useAppTheme } from "@/theme";

const { Title, Text } = Typography;

export const PENDING_SIGNUP_STORAGE_KEY = "sahai_pending_signup";
const RESEND_COOLDOWN_SECONDS = 30;

interface PendingSignupState {
  destination: string;
  mode: DestinationType;
  payload?: SignupRequest;
  message?: string;
}

interface OtpFormValues {
  otp: string;
}

function maskDestination(value: string, mode: DestinationType): string {
  if (mode === "email" && value.includes("@")) {
    const [local, domain] = value.split("@");
    const visible = local.slice(0, 2);
    const tld = domain.includes(".") ? `.${domain.split(".").pop()}` : domain;
    return `${visible}•••••@${tld.startsWith(".") ? tld : `.${tld}`}`;
  }
  const digits = value.replace(/\s+/g, "");
  if (digits.length <= 4) return digits;
  return `${digits.slice(0, 3)} ••••• ••${digits.slice(-3)}`;
}

function extractRtkErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "message" in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim()) {
      return msg;
    }
  }
  return fallback;
}

export default function SignupVerifyPage() {
  const router = useRouter();
  const { tokens } = useAppTheme();
  const [form] = Form.useForm<OtpFormValues>();
  const [signup, { isLoading: isResending }] = useSignupMutation();

  const [pending, setPending] = useState<PendingSignupState | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [verifying, setVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(PENDING_SIGNUP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PendingSignupState;
        if (parsed?.destination) {
          setPending(parsed);
        }
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleBackToSignup = () => {
    router.push("/signup");
  };

  const handleResendOtp = async () => {
    if (!pending?.payload || cooldown > 0 || isResending) return;
    setErrorMessage(null);
    try {
      await signup(pending.payload).unwrap();
      setCooldown(RESEND_COOLDOWN_SECONDS);
      form.resetFields();
    } catch (err) {
      setErrorMessage(
        extractRtkErrorMessage(
          err,
          "Unable to resend OTP right now. Please try again.",
        ),
      );
    }
  };

  const handleVerifyFinish = async (values: OtpFormValues) => {
    if (!pending?.destination) return;
    setErrorMessage(null);

    const otpError = validateOtp(values.otp ?? "");
    if (otpError) {
      setErrorMessage(otpError);
      return;
    }

    setVerifying(true);
    try {
      const result = await signIn("credentials", {
        mode: "verify-signup",
        destination: pending.destination,
        otp: values.otp.trim(),
        deviceInfo:
          typeof navigator !== "undefined" ? navigator.userAgent : undefined,
        redirect: false,
      });

      if (!result || result.error) {
        setErrorMessage(
          result?.error || "Incorrect OTP. Please check and try again.",
        );
        return;
      }

      sessionStorage.removeItem(PENDING_SIGNUP_STORAGE_KEY);
      router.push("/profile");
      router.refresh();
    } catch {
      setErrorMessage("Unable to verify OTP right now. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  if (hydrated && !pending) {
    return (
      <Space direction="vertical" size="middle" className="w-full">
        <Alert
          type="info"
          showIcon
          message="No pending sign-up verification found"
          description="Please fill out the sign-up form first to receive a verification OTP."
        />
        <Button type="primary" block size="large" onClick={handleBackToSignup}>
          Go to Sign Up
        </Button>
      </Space>
    );
  }

  const mode = pending?.mode ?? "email";
  const isEmail = mode === "email";
  const maskedTarget = pending
    ? maskDestination(pending.destination, mode)
    : "•••••";
  const formattedCooldown = `0:${String(cooldown).padStart(2, "0")}`;

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleVerifyFinish}
      requiredMark={false}
    >
      <Space direction="vertical" size={16} className="w-full">
        <Title
          level={5}
          style={{
            margin: 0,
            fontSize: 17,
            fontWeight: 400,
            color: tokens.colorTextBase,
          }}
        >
          {isEmail ? "Verify Your Email" : "Verify Your Mobile number"}
        </Title>

        <Flex justify="space-between" align="center" gap={8} wrap="wrap">
          <Text style={{ fontSize: 14, color: tokens.textSecondary }}>
            We sent a 6-digit OTP to <Text strong>{maskedTarget}</Text>
          </Text>
          <Button
            type="link"
            size="small"
            disabled={verifying}
            onClick={handleBackToSignup}
            style={{ padding: 0, height: "auto", fontSize: 14 }}
          >
            {isEmail ? "Change email" : "Change number"}
          </Button>
        </Flex>

        <div>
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
                {formattedCooldown}
              </Text>
            ) : (
              <Button
                type="link"
                size="small"
                loading={isResending}
                disabled={verifying || !pending?.payload}
                onClick={handleResendOtp}
                style={{ padding: 0, height: "auto", fontSize: 14 }}
              >
                Resent OTP
              </Button>
            )}
          </Flex>

          <Form.Item
            name="otp"
            validateStatus={errorMessage ? "error" : undefined}
            help={
              errorMessage ? (
                <Text type="danger" style={{ fontSize: 12 }}>
                  <WarningOutlined style={{ marginRight: 4 }} />
                  {errorMessage}
                </Text>
              ) : (
                <Text type="secondary" style={{ fontSize: 12 }}>
                  6-digit code
                </Text>
              )
            }
            style={{ marginBottom: 0 }}
          >
            <Input.OTP
              length={6}
              size="large"
              disabled={verifying}
              status={errorMessage ? "error" : undefined}
              onChange={() => {
                if (errorMessage) setErrorMessage(null);
              }}
            />
          </Form.Item>
        </div>

        <Button
          type="primary"
          htmlType="submit"
          block
          size="large"
          loading={verifying}
          style={{ fontSize: 17 }}
        >
          Verify &amp; Complete Sign Up
        </Button>

        <Button
          type="link"
          block
          icon={<ArrowLeftOutlined />}
          disabled={verifying}
          onClick={handleBackToSignup}
          style={{ color: tokens.textSecondary, fontSize: 13 }}
        >
          Back to Sign up form
        </Button>
      </Space>
    </Form>
  );
}
