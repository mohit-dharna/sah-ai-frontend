"use client";

import { memo, useEffect, useState } from "react";
import {
  Alert,
  Col,
  Form,
  Segmented,
  Select,
  type FormInstance,
} from "antd";
import { useAuth } from "@/features/auth/useAuth";
import {
  // useGetAssemblyConstituenciesQuery,
  useGetBlocksQuery,
  useGetDistrictsQuery,
  useGetGramPanchayatsQuery,
  // useGetLokSabhaConstituenciesQuery,
  useGetStatesQuery,
  useGetSubDistrictsQuery,
  useGetUrbanLocalBodiesQuery,
  useGetUrbanWardsQuery,
} from "@/features/locations/locationsApi";
import type { LocationItem } from "@/features/locations/types";
import { useAppDispatch } from "@/store/hooks";
import { updateComplaintFormFields } from "../complaintFormSlice";
import { DEFAULT_COMPLAINT_LOCATION } from "../constants";
import type { ComplaintAreaType } from "../types";
import type { ComplaintDetailsFormValues } from "./ComplaintDetailsForm";

interface SelectOption {
  label: string;
  value: number;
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

interface ComplaintLocationFieldsProps {
  form: FormInstance<ComplaintDetailsFormValues>;
}

export const ComplaintLocationFields = memo(function ComplaintLocationFields({
  form,
}: ComplaintLocationFieldsProps) {
  const { isAuthenticated } = useAuth();
  const dispatch = useAppDispatch();

  const selectedState = Form.useWatch("stateCode", form);
  const selectedDistrict = Form.useWatch("districtCode", form);
  const areaType = Form.useWatch("areaType", form) ?? "urban";
  const selectedSubDistrict = Form.useWatch("subDistrictCode", form);
  const selectedBlock = Form.useWatch("blockCode", form);
  const selectedUrbanLocalBody = Form.useWatch("urbanLocalBodyCode", form);

  const [stateSearch, setStateSearch] = useState("");
  const [districtSearch, setDistrictSearch] = useState("");
  const [subDistrictSearch, setSubDistrictSearch] = useState("");
  const [blockSearch, setBlockSearch] = useState("");
  const [urbanLocalBodySearch, setUrbanLocalBodySearch] = useState("");
  const [wardSearch, setWardSearch] = useState("");
  // const [lokSabhaSearch, setLokSabhaSearch] = useState("");
  // const [assemblySearch, setAssemblySearch] = useState("");

  const [selectedStateOption, setSelectedStateOption] =
    useState<SelectOption | null>(DEFAULT_COMPLAINT_LOCATION.state);
  const [selectedDistrictOption, setSelectedDistrictOption] =
    useState<SelectOption | null>(DEFAULT_COMPLAINT_LOCATION.district);
  const [selectedSubDistrictOption, setSelectedSubDistrictOption] =
    useState<SelectOption | null>(null);
  const [selectedBlockOption, setSelectedBlockOption] =
    useState<SelectOption | null>(null);
  const [selectedUrbanLocalBodyOption, setSelectedUrbanLocalBodyOption] =
    useState<SelectOption | null>(DEFAULT_COMPLAINT_LOCATION.urbanLocalBody);
  const [selectedWardOption, setSelectedWardOption] =
    useState<SelectOption | null>(DEFAULT_COMPLAINT_LOCATION.ward);
  // const [selectedLokSabhaOption, setSelectedLokSabhaOption] =
  //   useState<SelectOption | null>(null);
  // const [selectedAssemblyOption, setSelectedAssemblyOption] =
  //   useState<SelectOption | null>(null);

  const debouncedStateSearch = useDebouncedValue(stateSearch);
  const debouncedDistrictSearch = useDebouncedValue(districtSearch);
  const debouncedSubDistrictSearch = useDebouncedValue(subDistrictSearch);
  const debouncedBlockSearch = useDebouncedValue(blockSearch);
  const debouncedUrbanLocalBodySearch = useDebouncedValue(urbanLocalBodySearch);
  const debouncedWardSearch = useDebouncedValue(wardSearch);
  // const debouncedLokSabhaSearch = useDebouncedValue(lokSabhaSearch);
  // const debouncedAssemblySearch = useDebouncedValue(assemblySearch);

  const {
    data: statesResponse,
    isFetching: isStatesFetching,
    isError: isStatesError,
  } = useGetStatesQuery(
    debouncedStateSearch ? { search: debouncedStateSearch } : undefined,
    { skip: !isAuthenticated },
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
    { skip: !isAuthenticated || !selectedBlock || areaType !== "rural" },
  );

  // Temporarily hidden: Lok Sabha & Vidhan Sabha queries
  // const {
  //   data: lokSabhaResponse,
  //   isFetching: isLokSabhaFetching,
  //   isError: isLokSabhaError,
  // } = useGetLokSabhaConstituenciesQuery(
  //   {
  //     stateCode: selectedState,
  //     search: debouncedLokSabhaSearch || undefined,
  //   },
  //   { skip: !isAuthenticated || !selectedState },
  // );
  //
  // const {
  //   data: assemblyResponse,
  //   isFetching: isAssemblyFetching,
  //   isError: isAssemblyError,
  // } = useGetAssemblyConstituenciesQuery(
  //   {
  //     stateCode: selectedState,
  //     districtCode: selectedDistrict,
  //     search: debouncedAssemblySearch || undefined,
  //   },
  //   { skip: !isAuthenticated || !selectedState || !selectedDistrict },
  // );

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
  // const lokSabhaOptions = mergeSelectedOption(
  //   toSelectOptions(lokSabhaResponse?.data),
  //   selectedLokSabhaOption,
  // );
  // const assemblyOptions = mergeSelectedOption(
  //   toSelectOptions(assemblyResponse?.data),
  //   selectedAssemblyOption,
  // );

  const isWardFetching =
    areaType === "urban" ? isUrbanWardsFetching : isGramPanchayatsFetching;

  const hasLocationLoadError =
    isStatesError ||
    isDistrictsError ||
    // isLokSabhaError ||
    // isAssemblyError ||
    (areaType === "urban"
      ? isUrbanLocalBodiesError || isUrbanWardsError
      : isSubDistrictsError || isBlocksError || isGramPanchayatsError);

  const handleStateChange = (value: number | undefined) => {
    const nextOption = findSelectedOption(stateOptions, value);
    setSelectedStateOption(nextOption);
    setStateSearch("");
    setDistrictSearch("");
    setSubDistrictSearch("");
    setBlockSearch("");
    setUrbanLocalBodySearch("");
    setWardSearch("");
    // setLokSabhaSearch("");
    // setAssemblySearch("");
    setSelectedDistrictOption(null);
    setSelectedSubDistrictOption(null);
    setSelectedBlockOption(null);
    setSelectedUrbanLocalBodyOption(null);
    setSelectedWardOption(null);
    // setSelectedLokSabhaOption(null);
    // setSelectedAssemblyOption(null);

    const resetPatch = {
      stateCode: value,
      districtCode: undefined,
      subDistrictCode: undefined,
      blockCode: undefined,
      urbanLocalBodyCode: undefined,
      wardCode: undefined,
      lokSabhaConstituencyCode: undefined,
      assemblyConstituencyCode: undefined,
    };
    form.setFieldsValue(resetPatch);
    dispatch(
      updateComplaintFormFields({
        ...resetPatch,
        stateName: nextOption?.label,
        districtName: undefined,
        blockName: undefined,
        urbanLocalBodyName: undefined,
        wardName: undefined,
      }),
    );
  };

  const handleDistrictChange = (value: number | undefined) => {
    const nextOption = findSelectedOption(districtOptions, value);
    setSelectedDistrictOption(nextOption);
    setDistrictSearch("");
    setSubDistrictSearch("");
    setBlockSearch("");
    setUrbanLocalBodySearch("");
    setWardSearch("");
    // setAssemblySearch("");
    setSelectedSubDistrictOption(null);
    setSelectedBlockOption(null);
    setSelectedUrbanLocalBodyOption(null);
    setSelectedWardOption(null);
    // setSelectedAssemblyOption(null);

    const resetPatch = {
      districtCode: value,
      subDistrictCode: undefined,
      blockCode: undefined,
      urbanLocalBodyCode: undefined,
      wardCode: undefined,
      assemblyConstituencyCode: undefined,
    };
    form.setFieldsValue(resetPatch);
    dispatch(
      updateComplaintFormFields({
        ...resetPatch,
        districtName: nextOption?.label,
        blockName: undefined,
        urbanLocalBodyName: undefined,
        wardName: undefined,
      }),
    );
  };

  const handleAreaTypeChange = (value: string | number) => {
    const nextAreaType = value as ComplaintAreaType;
    setSubDistrictSearch("");
    setBlockSearch("");
    setUrbanLocalBodySearch("");
    setWardSearch("");
    setSelectedSubDistrictOption(null);
    setSelectedBlockOption(null);
    setSelectedUrbanLocalBodyOption(null);
    setSelectedWardOption(null);

    const resetPatch = {
      areaType: nextAreaType,
      subDistrictCode: undefined,
      blockCode: undefined,
      urbanLocalBodyCode: undefined,
      wardCode: undefined,
    };
    form.setFieldsValue(resetPatch);
    dispatch(
      updateComplaintFormFields({
        ...resetPatch,
        blockName: undefined,
        urbanLocalBodyName: undefined,
        wardName: undefined,
      }),
    );
  };

  const handleSubDistrictChange = (value: number | undefined) => {
    setSelectedSubDistrictOption(findSelectedOption(subDistrictOptions, value));
    setSubDistrictSearch("");
    setBlockSearch("");
    setWardSearch("");
    setSelectedBlockOption(null);
    setSelectedWardOption(null);

    const resetPatch = {
      subDistrictCode: value,
      blockCode: undefined,
      wardCode: undefined,
    };
    form.setFieldsValue(resetPatch);
    dispatch(
      updateComplaintFormFields({
        ...resetPatch,
        blockName: undefined,
        wardName: undefined,
      }),
    );
  };

  const handleBlockChange = (value: number | undefined) => {
    const nextOption = findSelectedOption(blockOptions, value);
    setSelectedBlockOption(nextOption);
    setBlockSearch("");
    setWardSearch("");
    setSelectedWardOption(null);

    const resetPatch = {
      blockCode: value,
      wardCode: undefined,
    };
    form.setFieldsValue(resetPatch);
    dispatch(
      updateComplaintFormFields({
        ...resetPatch,
        blockName: nextOption?.label,
        wardName: undefined,
      }),
    );
  };

  const handleUrbanLocalBodyChange = (value: number | undefined) => {
    const nextOption = findSelectedOption(urbanLocalBodyOptions, value);
    setSelectedUrbanLocalBodyOption(nextOption);
    setUrbanLocalBodySearch("");
    setWardSearch("");
    setSelectedWardOption(null);

    const resetPatch = {
      urbanLocalBodyCode: value,
      wardCode: undefined,
    };
    form.setFieldsValue(resetPatch);
    dispatch(
      updateComplaintFormFields({
        ...resetPatch,
        urbanLocalBodyName: nextOption?.label,
        wardName: undefined,
      }),
    );
  };

  const handleWardChange = (value: number | undefined) => {
    const nextOption = findSelectedOption(wardOptions, value);
    setSelectedWardOption(nextOption);
    setWardSearch("");
    dispatch(
      updateComplaintFormFields({
        wardCode: value,
        wardName: nextOption?.label,
      }),
    );
  };

  // const handleLokSabhaChange = (value: number | undefined) => {
  //   setSelectedLokSabhaOption(findSelectedOption(lokSabhaOptions, value));
  //   setLokSabhaSearch("");
  //   dispatch(updateComplaintFormFields({ lokSabhaConstituencyCode: value }));
  // };
  //
  // const handleConstituencyChange = (value: number | undefined) => {
  //   setSelectedAssemblyOption(findSelectedOption(assemblyOptions, value));
  //   setAssemblySearch("");
  //   dispatch(updateComplaintFormFields({ assemblyConstituencyCode: value }));
  // };

  return (
    <>
      {hasLocationLoadError && (
        <Col xs={24}>
          {/* <Alert
            type="error"
            showIcon
            message="Unable to load location options. Please try again."
            style={{ marginBottom: 12 }}
          /> */}
        </Col>
      )}

      <Col xs={24} sm={12}>
        <Form.Item
          name="stateCode"
          label="State"
          rules={[{ required: true, message: "Please select a state" }]}
          style={{ marginBottom: 12 }}
        >
          <Select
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
      </Col>

      <Col xs={24} sm={12}>
        <Form.Item
          name="districtCode"
          label="District"
          rules={[{ required: true, message: "Please select a district" }]}
          style={{ marginBottom: 12 }}
        >
          <Select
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
      </Col>

      <Col xs={24}>
        <Form.Item
          name="areaType"
          label="Area Type"
          style={{ marginBottom: 12 }}
        >
          <Segmented
            block
            onChange={handleAreaTypeChange}
            options={[
              { label: "Urban (Municipal)", value: "urban" },
              { label: "Rural (Panchayat)", value: "rural" },
            ]}
          />
        </Form.Item>
      </Col>

      {areaType === "urban" ? (
        <Col xs={24} sm={12}>
          <Form.Item
            name="urbanLocalBodyCode"
            label="Urban Local Body"
            rules={[
              {
                required: true,
                message: "Please select an urban local body",
              },
            ]}
            style={{ marginBottom: 12 }}
          >
            <Select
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
        </Col>
      ) : (
        <>
          <Col xs={24} sm={12}>
            <Form.Item
              name="subDistrictCode"
              label="Sub-District (Optional)"
              style={{ marginBottom: 12 }}
            >
              <Select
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
          </Col>

          <Col xs={24} sm={12}>
            <Form.Item
              name="blockCode"
              label="Block"
              rules={[{ required: true, message: "Please select a block" }]}
              style={{ marginBottom: 12 }}
            >
              <Select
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
          </Col>
        </>
      )}

      <Col xs={24} sm={areaType === "urban" ? 12 : 24}>
        <Form.Item
          name="wardCode"
          label={areaType === "urban" ? "Urban Ward" : "Gram Panchayat"}
          rules={[
            {
              required: true,
              message:
                areaType === "urban"
                  ? "Please select an urban ward"
                  : "Please select a gram panchayat",
            },
          ]}
          style={{ marginBottom: 12 }}
        >
          <Select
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
      </Col>

      {/* Temporarily hidden: Lok Sabha & Vidhan Sabha fields
      <Col xs={24} sm={12}>
        <Form.Item
          name="lokSabhaConstituencyCode"
          label="Lok Sabha Constituency"
          style={{ marginBottom: 12 }}
        >
          <Select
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
      </Col>

      <Col xs={24} sm={12}>
        <Form.Item
          name="assemblyConstituencyCode"
          label="Assembly Constituency (Vidhan Sabha)"
          style={{ marginBottom: 12 }}
        >
          <Select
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
      </Col>
      */}
    </>
  );
});
