"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  validatePassword,
} from "@/features/auth/validation";
import { PENDING_SIGNUP_STORAGE_KEY } from "./verify/page";

const { Title, Text } = Typography;

interface SignupFormValues {
  fullName: string;
  destination: string;
  gender?: string;
  dateOfBirth?: Dayjs;
  password: string;
  confirmPassword: string;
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
  const [signup, { isLoading: isSigningUp }] = useSignupMutation();

  const [mode, setMode] = useState<DestinationType>("email");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleModeChange = (nextMode: DestinationType) => {
    setMode(nextMode);
    setErrorMessage(null);
    signupForm.resetFields(["destination"]);
  };

  const handleSignupFinish = async (values: SignupFormValues) => {
    setErrorMessage(null);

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
      sessionStorage.setItem(
        PENDING_SIGNUP_STORAGE_KEY,
        JSON.stringify({
          destination: normalizedDest,
          mode,
          payload,
          message: response.message,
        }),
      );
      router.push("/signup/verify");
    } catch (err) {
      setErrorMessage(
        extractRtkErrorMessage(err, "Unable to start signup. Please try again."),
      );
    }
  };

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
