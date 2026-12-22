"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightOutlined } from "@ant-design/icons";
import {
  Alert,
  Button,
  Flex,
  Form,
  Segmented,
  Select,
  Space,
  Spin,
  Tag,
  Typography,
} from "antd";
import { useAuth } from "@/features/auth/useAuth";
import { useAppTheme } from "@/theme";

const { Title, Text } = Typography;

type AreaType = "urban" | "rural";

interface AreaProfileFormValues {
  state?: string;
  district?: string;
  areaType: AreaType;
  constituency?: string;
  ward?: string;
}

const STATE_OPTIONS = [
  { label: "Delhi", value: "delhi" },
  { label: "Maharashtra", value: "maharashtra" },
  { label: "Karnataka", value: "karnataka" },
  { label: "Uttar Pradesh", value: "uttar-pradesh" },
];

const DISTRICT_OPTIONS = [
  { label: "Central District", value: "central" },
  { label: "North District", value: "north" },
  { label: "South District", value: "south" },
];

const CONSTITUENCY_OPTIONS = [
  { label: "New Delhi", value: "new-delhi" },
  { label: "Chandni Chowk", value: "chandni-chowk" },
  { label: "South Delhi", value: "south-delhi" },
];

const WARD_OPTIONS = [
  { label: "Ward 1", value: "ward-1" },
  { label: "Ward 2", value: "ward-2" },
  { label: "Gram Panchayat A", value: "gp-a" },
];

export default function AreaProfilePage() {
  const router = useRouter();
  const { tokens } = useAppTheme();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [form] = Form.useForm<AreaProfileFormValues>();

  const [detecting, setDetecting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "info" | "warning";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isAuthLoading, router]);

  if (isAuthLoading || !isAuthenticated) {
    return (
      <Flex justify="center" align="center" style={{ minHeight: 260 }}>
        <Spin size="large" />
      </Flex>
    );
  }

  const handleAutoDetectGps = () => {
    setStatusMessage(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatusMessage({
        type: "warning",
        text: "Geolocation is not supported in this browser. Please select your area manually.",
      });
      return;
    }

    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setDetecting(false);
        setStatusMessage({
          type: "info",
          text: "Location detected. Please confirm your State, District, and Ward below.",
        });
      },
      () => {
        setDetecting(false);
        setStatusMessage({
          type: "warning",
          text: "Unable to access GPS location. Please select your area manually.",
        });
      },
      { timeout: 8000 },
    );
  };

  const handleFinish = async (values: AreaProfileFormValues) => {
    setSaving(true);
    try {
      sessionStorage.setItem("sahai_area_profile", JSON.stringify(values));
      router.push("/profile");
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = () => {
    router.push("/profile");
  };

  return (
    <Space direction="vertical" size={14} className="w-full">
      <div className="text-center">
        <Tag
          className="rounded-full"
          style={{
            background: tokens.surfaceHelpline,
            border: "none",
            color: tokens.colorTextBase,
            fontSize: 11,
            paddingInline: 10,
            paddingBlock: 3,
            marginBottom: 12,
          }}
        >
          Optional · Step 2 of 2
        </Tag>

        <Title
          level={4}
          className="font-marcellus"
          style={{
            margin: "0 0 4px",
            fontSize: 20,
            color: tokens.colorTextBase,
          }}
        >
          Complete Your Area Profile
        </Title>

        <Text style={{ fontSize: 13, color: tokens.textSecondary }}>
          Helps route your complaints directly to your Ward &amp; Leader
        </Text>
      </div>

      <Button
        block
        size="large"
        loading={detecting}
        onClick={handleAutoDetectGps}
        icon={
          <img
            src="/images/login/icon-gps.svg"
            alt=""
            width={16}
            height={16}
            style={{ verticalAlign: "middle" }}
          />
        }
        style={{
          borderColor: tokens.colorPrimary,
          color: tokens.colorPrimary,
          fontSize: 14,
        }}
      >
        Auto-Detect Location via GPS
      </Button>

      {statusMessage && (
        <Alert
          type={statusMessage.type}
          showIcon
          message={statusMessage.text}
          closable
          onClose={() => setStatusMessage(null)}
        />
      )}

      <Form
        form={form}
        layout="vertical"
        initialValues={{ areaType: "urban" }}
        onFinish={handleFinish}
        requiredMark={false}
      >
        <Form.Item name="state" label="State" style={{ marginBottom: 14 }}>
          <Select
            size="large"
            placeholder="Select State"
            options={STATE_OPTIONS}
            allowClear
          />
        </Form.Item>

        <Form.Item name="district" label="District" style={{ marginBottom: 14 }}>
          <Select
            size="large"
            placeholder="Select District"
            options={DISTRICT_OPTIONS}
            allowClear
          />
        </Form.Item>

        <Form.Item
          name="areaType"
          label="Area Type"
          style={{ marginBottom: 14 }}
        >
          <Segmented
            block
            size="large"
            options={[
              { label: "Urban (Municipal)", value: "urban" },
              { label: "Rural (Panchayat)", value: "rural" },
            ]}
          />
        </Form.Item>

        <Form.Item
          name="constituency"
          label="Constituency (Vidhan Sabha / Lok Sabha)"
          style={{ marginBottom: 14 }}
        >
          <Select
            size="large"
            placeholder="Select Constituency"
            options={CONSTITUENCY_OPTIONS}
            allowClear
          />
        </Form.Item>

        <Form.Item
          name="ward"
          label="Ward / Gram Panchayat"
          style={{ marginBottom: 18 }}
        >
          <Select
            size="large"
            placeholder="Select Ward / Panchayat"
            options={WARD_OPTIONS}
            allowClear
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 8 }}>
          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={saving}
            icon={<ArrowRightOutlined />}
            iconPosition="end"
            style={{ fontSize: 17 }}
          >
            Save &amp; Go to Dashboard
          </Button>
        </Form.Item>
      </Form>

      <Button
        type="link"
        block
        onClick={handleSkip}
        icon={<ArrowRightOutlined />}
        iconPosition="end"
        style={{ color: tokens.textSecondary, fontSize: 16 }}
      >
        Skip for Now, Go to Dashboard
      </Button>
    </Space>
  );
}
