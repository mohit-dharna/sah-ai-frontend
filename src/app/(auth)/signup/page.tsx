"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import {
  Alert,
  Button,
  DatePicker,
  Form,
  Input,
  Select,
  Space,
  Typography,
} from "antd";
import type { Dayjs } from "dayjs";
import { useSignupMutation } from "@/features/auth/authApi";
import { DestinationField } from "@/features/auth/components/DestinationField";
import type { DestinationType, SignupRequest } from "@/features/auth/types";
import {
  MIN_PASSWORD_LENGTH,
  normalizeAndValidateDestination,
  validateOtp,
  validatePassword,
} from "@/features/auth/validation";

const { Title, Text } = Typography;

const RESEND_COOLDOWN_SECONDS = 60;

interface SignupFormValues {
  fullName: string;
  destination: string;
  gender?: string;
  dateOfBirth?: Dayjs;
  password: string;
  confirmPassword: string;
}

interface OtpFormValues {
  otp: string;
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

export default function SignupPage() {
  const router = useRouter();
  const [signupForm] = Form.useForm<SignupFormValues>();
  const [otpForm] = Form.useForm<OtpFormValues>();
  const [signup, { isLoading: isSigningUp }] = useSignupMutation();

  const [mode, setMode] = useState<DestinationType>("email");
  const [step, setStep] = useState<"details" | "verify">("details");
  const [pendingDestination, setPendingDestination] = useState<string>("");
  const [pendingPayload, setPendingPayload] = useState<SignupRequest | null>(
    null,
  );
  const [cooldown, setCooldown] = useState<number>(0);
  const [verifying, setVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleModeChange = (nextMode: DestinationType) => {
    setMode(nextMode);
    setErrorMessage(null);
    signupForm.resetFields(["destination"]);
  };

  const handleSignupFinish = async (values: SignupFormValues) => {
    setErrorMessage(null);
    setInfoMessage(null);

    const { value: normalizedDest, error } = normalizeAndValidateDestination(
      values.destination,
      mode,
    );
    if (error) {
      setErrorMessage(error);
      return;
    }

    const payload: SignupRequest = {
      fullName: values.fullName.trim(),
      ...(mode === "email"
        ? { email: normalizedDest }
        : { phoneNumber: normalizedDest }),
      ...(values.gender ? { gender: values.gender } : {}),
      ...(values.dateOfBirth
        ? { dateOfBirth: values.dateOfBirth.format("YYYY-MM-DD") }
        : {}),
      password: values.password,
      confirmPassword: values.confirmPassword,
    };

    try {
      const response = await signup(payload).unwrap();
      setPendingDestination(normalizedDest);
      setPendingPayload(payload);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setInfoMessage(response.message);
      setStep("verify");
    } catch (err) {
      setErrorMessage(
        extractRtkErrorMessage(err, "Unable to start signup. Please try again."),
      );
    }
  };

  const handleResendOtp = async () => {
    if (!pendingPayload || cooldown > 0) {
      return;
    }
    setErrorMessage(null);
    try {
      const response = await signup(pendingPayload).unwrap();
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setInfoMessage(response.message);
    } catch (err) {
      setErrorMessage(
        extractRtkErrorMessage(
          err,
          "Unable to resend verification code. Please try again.",
        ),
      );
    }
  };

  const handleVerifyFinish = async (values: OtpFormValues) => {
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
        destination: pendingDestination,
        otp: values.otp.trim(),
        deviceInfo:
          typeof navigator !== "undefined" ? navigator.userAgent : undefined,
        redirect: false,
      });

      if (!result || result.error) {
        setErrorMessage(result?.error || "Invalid or expired verification code");
        return;
      }

      router.push("/profile");
      router.refresh();
    } catch {
      setErrorMessage("Unable to verify code right now. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  if (step === "verify") {
    return (
      <Space direction="vertical" size="large" className="w-full">
        <div>
          <Title level={3} style={{ marginBottom: 4 }}>
            Verify your {mode === "email" ? "email" : "phone"}
          </Title>
          <Text type="secondary">
            Enter the 6-digit code sent to <Text strong>{pendingDestination}</Text>.
          </Text>
        </div>

            {infoMessage && (
              <Alert type="info" showIcon message={infoMessage} />
            )}

            {errorMessage && (
              <Alert
                type="error"
                showIcon
                message={errorMessage}
                closable
                onClose={() => setErrorMessage(null)}
              />
            )}

            <Form
              form={otpForm}
              layout="vertical"
              onFinish={handleVerifyFinish}
              requiredMark={false}
            >
              <Form.Item
                name="otp"
                label="Verification code"
                rules={[
                  {
                    validator: (_, value: string | undefined) => {
                      const err = validateOtp(value ?? "");
                      return err ? Promise.reject(new Error(err)) : Promise.resolve();
                    },
                  },
                ]}
              >
                <Input.OTP length={6} disabled={verifying} size="large" />
              </Form.Item>

              <Form.Item style={{ marginBottom: 8 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  size="large"
                  loading={verifying}
                >
                  Verify and continue
                </Button>
              </Form.Item>
            </Form>

            <Space className="w-full justify-between">
              <Button
                type="link"
                style={{ padding: 0 }}
                disabled={verifying}
                onClick={() => {
                  setStep("details");
                  setErrorMessage(null);
                  setInfoMessage(null);
                  otpForm.resetFields();
                }}
              >
                Change email or phone
              </Button>
              <Button
                type="link"
                style={{ padding: 0 }}
                disabled={cooldown > 0 || isSigningUp || verifying}
                loading={isSigningUp}
                onClick={handleResendOtp}
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </Button>
            </Space>
          </Space>
    );
  }

  return (
    <Space direction="vertical" size="large" className="w-full">
          <div>
            <Title level={3} style={{ marginBottom: 4 }}>
              Create your account
            </Title>
            <Text type="secondary">
              Sign up with your email or phone number and a password.
            </Text>
          </div>

          {errorMessage && (
            <Alert
              type="error"
              showIcon
              message={errorMessage}
              closable
              onClose={() => setErrorMessage(null)}
            />
          )}

          <Form
            form={signupForm}
            layout="vertical"
            onFinish={handleSignupFinish}
            requiredMark={false}
          >
            <Form.Item
              name="fullName"
              label="Full name"
              rules={[
                { required: true, whitespace: true, message: "Full name is required" },
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Your full name"
                autoComplete="name"
                disabled={isSigningUp}
                size="large"
              />
            </Form.Item>

            <DestinationField
              mode={mode}
              onModeChange={handleModeChange}
              fieldName="destination"
              disabled={isSigningUp}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Form.Item name="gender" label="Gender (optional)">
                <Select
                  allowClear
                  placeholder="Select gender"
                  disabled={isSigningUp}
                  size="large"
                  options={[
                    { label: "Female", value: "female" },
                    { label: "Male", value: "male" },
                    { label: "Non-binary", value: "non-binary" },
                    { label: "Prefer not to say", value: "prefer-not-to-say" },
                  ]}
                />
              </Form.Item>

              <Form.Item name="dateOfBirth" label="Date of birth (optional)">
                <DatePicker
                  className="w-full"
                  placeholder="YYYY-MM-DD"
                  disabled={isSigningUp}
                  size="large"
                />
              </Form.Item>
            </div>

            <Form.Item
              name="password"
              label="Password"
              rules={[
                {
                  validator: (_, value: string | undefined) => {
                    const err = validatePassword(value ?? "");
                    return err ? Promise.reject(new Error(err)) : Promise.resolve();
                  },
                },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                autoComplete="new-password"
                disabled={isSigningUp}
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              label="Confirm password"
              dependencies={["password"]}
              rules={[
                { required: true, message: "Please confirm your password" },
                ({ getFieldValue }) => ({
                  validator(_, value: string | undefined) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("Passwords do not match"));
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                disabled={isSigningUp}
                size="large"
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 8 }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={isSigningUp}
              >
                Continue
              </Button>
            </Form.Item>
          </Form>

          <div className="text-center">
            <Text type="secondary">
              Already have an account?{" "}
              <Link href="/login" className="font-medium">
                Sign in
              </Link>
            </Text>
          </div>
        </Space>
  );
}
