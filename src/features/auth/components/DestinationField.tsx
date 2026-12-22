"use client";

import { MailOutlined, PhoneOutlined } from "@ant-design/icons";
import { Form, Input, Segmented } from "antd";
import type { DestinationType } from "../types";
import { validateEmail, validatePhoneNumber } from "../validation";

interface DestinationFieldProps {
  mode: DestinationType;
  onModeChange: (mode: DestinationType) => void;
  fieldName?: string;
  disabled?: boolean;
}

export function DestinationField({
  mode,
  onModeChange,
  fieldName = "destination",
  disabled = false,
}: DestinationFieldProps) {
  return (
    <>
      <Form.Item label="Sign in method" style={{ marginBottom: 12 }}>
        <Segmented
          block
          disabled={disabled}
          value={mode}
          onChange={(val) => onModeChange(val as DestinationType)}
          options={[
            { label: "Email", value: "email", icon: <MailOutlined /> },
            { label: "Phone", value: "phone", icon: <PhoneOutlined /> },
          ]}
        />
      </Form.Item>

      <Form.Item
        name={fieldName}
        label={mode === "email" ? "Email address" : "Phone number (E.164)"}
        validateTrigger="onBlur"
        rules={[
          {
            validator: (_, value: string | undefined) => {
              const raw = value ?? "";
              const error =
                mode === "email"
                  ? validateEmail(raw)
                  : validatePhoneNumber(raw);
              return error ? Promise.reject(new Error(error)) : Promise.resolve();
            },
          },
        ]}
      >
        {mode === "email" ? (
          <Input
            type="email"
            autoComplete="email"
            prefix={<MailOutlined />}
            placeholder="you@example.com"
            disabled={disabled}
            size="large"
          />
        ) : (
          <Input
            type="tel"
            autoComplete="tel"
            prefix={<PhoneOutlined />}
            placeholder="+919876543210"
            disabled={disabled}
            size="large"
          />
        )}
      </Form.Item>
    </>
  );
}
