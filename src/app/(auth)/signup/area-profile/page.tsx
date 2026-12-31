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
import {
  useGetAssemblyConstituenciesQuery,
  useGetBlocksQuery,
  useGetDistrictsQuery,
  useGetGramPanchayatsQuery,
  useGetLokSabhaConstituenciesQuery,
  useGetStatesQuery,
  useGetSubDistrictsQuery,
  useGetUrbanLocalBodiesQuery,
  useGetUrbanWardsQuery,
} from "@/features/locations/locationsApi";
import type { LocationItem } from "@/features/locations/types";
import { useAppTheme } from "@/theme";

const { Title, Text } = Typography;

type AreaType = "urban" | "rural";

interface AreaProfileFormValues {
  state?: number;
  district?: number;
  areaType: AreaType;
  subDistrict?: number;
  block?: number;
  urbanLocalBody?: number;
  ward?: number;
  lokSabhaConstituency?: number;
  constituency?: number;
}

function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}

interface SelectOption {
  label: string;
  value: number;
}

function toSelectOptions(items?: LocationItem[]): SelectOption[] {
  if (!items) return [];
  return items.map((item) => ({
    label: item.name,
    value: item.code,
  }));
}

function mergeSelectedOption(
  options: SelectOption[],
  selectedOption: SelectOption | null,
): SelectOption[] {
  if (!selectedOption) return options;
  if (options.some((opt) => opt.value === selectedOption.value)) {
    return options;
  }
  return [selectedOption, ...options];
}

function findSelectedOption(
  options: SelectOption[],
  value: number | undefined,
): SelectOption | null {
  if (value === undefined) return null;
  return options.find((opt) => opt.value === value) ?? null;
}

export default function AreaProfilePage() {
  const router = useRouter();
  const { tokens } = useAppTheme();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [form] = Form.useForm<AreaProfileFormValues>();

  const selectedState = Form.useWatch("state", form);
  const selectedDistrict = Form.useWatch("district", form);
  const areaType = Form.useWatch("areaType", form) ?? "urban";
  const selectedSubDistrict = Form.useWatch("subDistrict", form);
  const selectedBlock = Form.useWatch("block", form);
  const selectedUrbanLocalBody = Form.useWatch("urbanLocalBody", form);

  const [stateSearch, setStateSearch] = useState("");
  const [districtSearch, setDistrictSearch] = useState("");
  const [subDistrictSearch, setSubDistrictSearch] = useState("");
  const [blockSearch, setBlockSearch] = useState("");
  const [urbanLocalBodySearch, setUrbanLocalBodySearch] = useState("");
  const [wardSearch, setWardSearch] = useState("");
  const [lokSabhaSearch, setLokSabhaSearch] = useState("");
  const [assemblySearch, setAssemblySearch] = useState("");

  const [selectedStateOption, setSelectedStateOption] =
    useState<SelectOption | null>(null);
  const [selectedDistrictOption, setSelectedDistrictOption] =
    useState<SelectOption | null>(null);
  const [selectedSubDistrictOption, setSelectedSubDistrictOption] =
    useState<SelectOption | null>(null);
  const [selectedBlockOption, setSelectedBlockOption] =
    useState<SelectOption | null>(null);
  const [selectedUrbanLocalBodyOption, setSelectedUrbanLocalBodyOption] =
    useState<SelectOption | null>(null);
  const [selectedWardOption, setSelectedWardOption] =
    useState<SelectOption | null>(null);
  const [selectedLokSabhaOption, setSelectedLokSabhaOption] =
    useState<SelectOption | null>(null);
  const [selectedAssemblyOption, setSelectedAssemblyOption] =
    useState<SelectOption | null>(null);

  const debouncedStateSearch = useDebouncedValue(stateSearch);
  const debouncedDistrictSearch = useDebouncedValue(districtSearch);
  const debouncedSubDistrictSearch = useDebouncedValue(subDistrictSearch);
  const debouncedBlockSearch = useDebouncedValue(blockSearch);
  const debouncedUrbanLocalBodySearch = useDebouncedValue(urbanLocalBodySearch);
  const debouncedWardSearch = useDebouncedValue(wardSearch);
  const debouncedLokSabhaSearch = useDebouncedValue(lokSabhaSearch);
  const debouncedAssemblySearch = useDebouncedValue(assemblySearch);

  const [detecting, setDetecting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "info" | "warning";
    text: string;
  } | null>(null);

  const {
    data: statesResponse,
    isFetching: isStatesFetching,
    isError: isStatesError,
  } = useGetStatesQuery(
    debouncedStateSearch ? { search: debouncedStateSearch } : undefined,
    {
      skip: !isAuthenticated,
    },
  );

  const {
    data: districtsResponse,
    isFetching: isDistrictsFetching,
    isError: isDistrictsError,
  } = useGetDistrictsQuery(
    {
      stateCode: selectedState,
      search: debouncedDistrictSearch || undefined,
    },
    { skip: !isAuthenticated || !selectedState },
  );

  const {
    data: subDistrictsResponse,
    isFetching: isSubDistrictsFetching,
    isError: isSubDistrictsError,
  } = useGetSubDistrictsQuery(
    {
      districtCode: selectedDistrict,
      search: debouncedSubDistrictSearch || undefined,
    },
    { skip: !isAuthenticated || !selectedDistrict || areaType !== "rural" },
  );

  const {
    data: blocksResponse,
    isFetching: isBlocksFetching,
    isError: isBlocksError,
  } = useGetBlocksQuery(
    {
      districtCode: selectedDistrict,
      subDistrictCode: selectedSubDistrict,
      search: debouncedBlockSearch || undefined,
    },
    { skip: !isAuthenticated || !selectedDistrict || areaType !== "rural" },
  );

  const {
    data: urbanLocalBodiesResponse,
    isFetching: isUrbanLocalBodiesFetching,
    isError: isUrbanLocalBodiesError,
  } = useGetUrbanLocalBodiesQuery(
    {
      districtCode: selectedDistrict,
      search: debouncedUrbanLocalBodySearch || undefined,
    },
    { skip: !isAuthenticated || !selectedDistrict || areaType !== "urban" },
  );

  const {
    data: urbanWardsResponse,
    isFetching: isUrbanWardsFetching,
    isError: isUrbanWardsError,
  } = useGetUrbanWardsQuery(
    {
      urbanLocalBodyCode: selectedUrbanLocalBody,
      search: debouncedWardSearch || undefined,
    },
    {
      skip:
        !isAuthenticated || !selectedUrbanLocalBody || areaType !== "urban",
    },
  );

  const {
    data: gramPanchayatsResponse,
    isFetching: isGramPanchayatsFetching,
    isError: isGramPanchayatsError,
  } = useGetGramPanchayatsQuery(
    {
      blockCode: selectedBlock,
      search: debouncedWardSearch || undefined,
    },
    {
      skip: !isAuthenticated || !selectedBlock || areaType !== "rural",
    },
  );

  const {
    data: lokSabhaResponse,
    isFetching: isLokSabhaFetching,
    isError: isLokSabhaError,
  } = useGetLokSabhaConstituenciesQuery(
    {
      stateCode: selectedState,
      search: debouncedLokSabhaSearch || undefined,
    },
    { skip: !isAuthenticated || !selectedState },
  );

  const {
    data: assemblyResponse,
    isFetching: isAssemblyFetching,
    isError: isAssemblyError,
  } = useGetAssemblyConstituenciesQuery(
    {
      stateCode: selectedState,
      districtCode: selectedDistrict,
      search: debouncedAssemblySearch || undefined,
    },
    { skip: !isAuthenticated || !selectedState || !selectedDistrict },
  );

  const stateOptions = mergeSelectedOption(
    toSelectOptions(statesResponse?.data),
    selectedStateOption,
  );
  const districtOptions = mergeSelectedOption(
    toSelectOptions(districtsResponse?.data),
    selectedDistrictOption,
  );
  const subDistrictOptions = mergeSelectedOption(
    toSelectOptions(subDistrictsResponse?.data),
    selectedSubDistrictOption,
  );
  const blockOptions = mergeSelectedOption(
    toSelectOptions(blocksResponse?.data),
    selectedBlockOption,
  );
  const urbanLocalBodyOptions = mergeSelectedOption(
    toSelectOptions(urbanLocalBodiesResponse?.data),
    selectedUrbanLocalBodyOption,
  );
  const wardOptions = mergeSelectedOption(
    areaType === "urban"
      ? toSelectOptions(urbanWardsResponse?.data)
      : toSelectOptions(gramPanchayatsResponse?.data),
    selectedWardOption,
  );
  const lokSabhaOptions = mergeSelectedOption(
    toSelectOptions(lokSabhaResponse?.data),
    selectedLokSabhaOption,
  );
  const assemblyOptions = mergeSelectedOption(
    toSelectOptions(assemblyResponse?.data),
    selectedAssemblyOption,
  );

  const isWardFetching =
    areaType === "urban" ? isUrbanWardsFetching : isGramPanchayatsFetching;

  const hasLocationLoadError =
    isStatesError ||
    isDistrictsError ||
    isLokSabhaError ||
    isAssemblyError ||
    (areaType === "urban"
      ? isUrbanLocalBodiesError || isUrbanWardsError
      : isSubDistrictsError || isBlocksError || isGramPanchayatsError);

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

  const handleStateChange = (value: number | undefined) => {
    setSelectedStateOption(findSelectedOption(stateOptions, value));
    setStateSearch("");
    setDistrictSearch("");
    setSubDistrictSearch("");
    setBlockSearch("");
    setUrbanLocalBodySearch("");
    setWardSearch("");
    setLokSabhaSearch("");
    setAssemblySearch("");
    setSelectedDistrictOption(null);
    setSelectedSubDistrictOption(null);
    setSelectedBlockOption(null);
    setSelectedUrbanLocalBodyOption(null);
    setSelectedWardOption(null);
    setSelectedLokSabhaOption(null);
    setSelectedAssemblyOption(null);
    form.setFieldsValue({
      district: undefined,
      subDistrict: undefined,
      block: undefined,
      urbanLocalBody: undefined,
      ward: undefined,
      lokSabhaConstituency: undefined,
      constituency: undefined,
    });
  };

  const handleDistrictChange = (value: number | undefined) => {
    setSelectedDistrictOption(findSelectedOption(districtOptions, value));
    setDistrictSearch("");
    setSubDistrictSearch("");
    setBlockSearch("");
    setUrbanLocalBodySearch("");
    setWardSearch("");
    setAssemblySearch("");
    setSelectedSubDistrictOption(null);
    setSelectedBlockOption(null);
    setSelectedUrbanLocalBodyOption(null);
    setSelectedWardOption(null);
    setSelectedAssemblyOption(null);
    form.setFieldsValue({
      subDistrict: undefined,
      block: undefined,
      urbanLocalBody: undefined,
      ward: undefined,
      constituency: undefined,
    });
  };

  const handleAreaTypeChange = () => {
    setSubDistrictSearch("");
    setBlockSearch("");
    setUrbanLocalBodySearch("");
    setWardSearch("");
    setSelectedSubDistrictOption(null);
    setSelectedBlockOption(null);
    setSelectedUrbanLocalBodyOption(null);
    setSelectedWardOption(null);
    form.setFieldsValue({
      subDistrict: undefined,
      block: undefined,
      urbanLocalBody: undefined,
      ward: undefined,
    });
  };

  const handleSubDistrictChange = (value: number | undefined) => {
    setSelectedSubDistrictOption(findSelectedOption(subDistrictOptions, value));
    setSubDistrictSearch("");
    setBlockSearch("");
    setWardSearch("");
    setSelectedBlockOption(null);
    setSelectedWardOption(null);
    form.setFieldsValue({
      block: undefined,
      ward: undefined,
    });
  };

  const handleBlockChange = (value: number | undefined) => {
    setSelectedBlockOption(findSelectedOption(blockOptions, value));
    setBlockSearch("");
    setWardSearch("");
    setSelectedWardOption(null);
    form.setFieldsValue({
      ward: undefined,
    });
  };

  const handleUrbanLocalBodyChange = (value: number | undefined) => {
    setSelectedUrbanLocalBodyOption(
      findSelectedOption(urbanLocalBodyOptions, value),
    );
    setUrbanLocalBodySearch("");
    setWardSearch("");
    setSelectedWardOption(null);
    form.setFieldsValue({
      ward: undefined,
    });
  };

  const handleWardChange = (value: number | undefined) => {
    setSelectedWardOption(findSelectedOption(wardOptions, value));
    setWardSearch("");
  };

  const handleLokSabhaChange = (value: number | undefined) => {
    setSelectedLokSabhaOption(findSelectedOption(lokSabhaOptions, value));
    setLokSabhaSearch("");
  };

  const handleConstituencyChange = (value: number | undefined) => {
    setSelectedAssemblyOption(findSelectedOption(assemblyOptions, value));
    setAssemblySearch("");
  };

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
      router.push("/dashboard");
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = () => {
    router.push("/dashboard");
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

      {hasLocationLoadError && (
        // <Alert
        //   type="error"
        //   showIcon
        //   message="Unable to load location options. Please try again."
        // />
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
            options={stateOptions}
            loading={isStatesFetching}
            showSearch
            filterOption={false}
            onSearch={setStateSearch}
            onChange={handleStateChange}
            allowClear
          />
        </Form.Item>

        <Form.Item name="district" label="District" style={{ marginBottom: 14 }}>
          <Select
            size="large"
            placeholder="Select District"
            options={districtOptions}
            loading={isDistrictsFetching}
            disabled={!selectedState}
            showSearch
            filterOption={false}
            onSearch={setDistrictSearch}
            onChange={handleDistrictChange}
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
            onChange={handleAreaTypeChange}
            options={[
              { label: "Urban (Municipal)", value: "urban" },
              { label: "Rural (Panchayat)", value: "rural" },
            ]}
          />
        </Form.Item>

        {areaType === "urban" ? (
          <Form.Item
            name="urbanLocalBody"
            label="Urban Local Body"
            style={{ marginBottom: 14 }}
          >
            <Select
              size="large"
              placeholder="Select Urban Local Body"
              options={urbanLocalBodyOptions}
              loading={isUrbanLocalBodiesFetching}
              disabled={!selectedDistrict}
              showSearch
              filterOption={false}
              onSearch={setUrbanLocalBodySearch}
              onChange={handleUrbanLocalBodyChange}
              allowClear
            />
          </Form.Item>
        ) : (
          <>
            <Form.Item
              name="subDistrict"
              label="Sub-District (Optional)"
              style={{ marginBottom: 14 }}
            >
              <Select
                size="large"
                placeholder="Select Sub-District"
                options={subDistrictOptions}
                loading={isSubDistrictsFetching}
                disabled={!selectedDistrict}
                showSearch
                filterOption={false}
                onSearch={setSubDistrictSearch}
                onChange={handleSubDistrictChange}
                allowClear
              />
            </Form.Item>

            <Form.Item name="block" label="Block" style={{ marginBottom: 14 }}>
              <Select
                size="large"
                placeholder="Select Block"
                options={blockOptions}
                loading={isBlocksFetching}
                disabled={!selectedDistrict}
                showSearch
                filterOption={false}
                onSearch={setBlockSearch}
                onChange={handleBlockChange}
                allowClear
              />
            </Form.Item>
          </>
        )}

        <Form.Item
          name="ward"
          label={areaType === "urban" ? "Urban Ward" : "Gram Panchayat"}
          style={{ marginBottom: 14 }}
        >
          <Select
            size="large"
            placeholder={
              areaType === "urban"
                ? "Select Urban Ward"
                : "Select Gram Panchayat"
            }
            options={wardOptions}
            loading={isWardFetching}
            disabled={
              areaType === "urban" ? !selectedUrbanLocalBody : !selectedBlock
            }
            showSearch
            filterOption={false}
            onSearch={setWardSearch}
            onChange={handleWardChange}
            allowClear
          />
        </Form.Item>

        <Form.Item
          name="lokSabhaConstituency"
          label="Lok Sabha Constituency"
          style={{ marginBottom: 14 }}
        >
          <Select
            size="large"
            placeholder="Select Lok Sabha Constituency"
            options={lokSabhaOptions}
            loading={isLokSabhaFetching}
            disabled={!selectedState}
            showSearch
            filterOption={false}
            onSearch={setLokSabhaSearch}
            onChange={handleLokSabhaChange}
            allowClear
          />
        </Form.Item>

        <Form.Item
          name="constituency"
          label="Assembly Constituency (Vidhan Sabha)"
          style={{ marginBottom: 18 }}
        >
          <Select
            size="large"
            placeholder="Select Assembly Constituency"
            options={assemblyOptions}
            loading={isAssemblyFetching}
            disabled={!selectedDistrict}
            showSearch
            filterOption={false}
            onSearch={setAssemblySearch}
            onChange={handleConstituencyChange}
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
