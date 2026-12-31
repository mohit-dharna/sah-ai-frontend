"use client";

import { memo, useCallback, useEffect, useState } from "react";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  PlusOutlined,
  VideoCameraOutlined,
} from "@ant-design/icons";
import {
  Alert,
  App,
  Button,
  Col,
  Flex,
  Form,
  Input,
  Row,
  Skeleton,
  Tag,
  Typography,
  Upload,
  type UploadFile,
  type UploadProps,
} from "antd";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useAppTheme } from "@/theme";
import {
  selectComplaintAreaType,
  selectComplaintDescription,
  selectComplaintFormError,
  selectComplaintFormStatus,
  selectComplaintLandmark,
  selectComplaintSubtype,
  selectComplaintType,
  updateComplaintFormFields,
} from "../complaintFormSlice";
import { DEFAULT_COMPLAINT_LOCATION, MAX_MEDIA_FILES } from "../constants";
import type { ComplaintAreaType } from "../types";
import { ComplaintLocationFields } from "./ComplaintLocationFields";
import {
  ComplaintMediaPreview,
  isVideoUploadFile,
} from "./ComplaintMediaPreview";

const { Title, Text } = Typography;

export interface ComplaintDetailsFormValues {
  typeId?: string;
  typeName?: string;
  subtypeId?: string;
  subtypeName?: string;
  areaType: ComplaintAreaType;
  stateCode?: number;
  districtCode?: number;
  subDistrictCode?: number;
  blockCode?: number;
  urbanLocalBodyCode?: number;
  wardCode?: number;
  lokSabhaConstituencyCode?: number;
  assemblyConstituencyCode?: number;
  landmark?: string;
  description?: string;
}

export interface ComplaintDetailsFormSubmitPayload
  extends ComplaintDetailsFormValues {
  mediaFiles: UploadFile[];
}

interface ComplaintDetailsFormProps {
  isSubmitting?: boolean;
  fileList?: UploadFile[];
  onFileListChange?: (nextFileList: UploadFile[]) => void;
  onPreviewAttachment?: (file: UploadFile) => void;
  onClearAndRestart?: () => void;
  onSubmitComplaint?: (
    payload: ComplaintDetailsFormSubmitPayload,
  ) => Promise<boolean | void> | boolean | void;
}

export const ComplaintDetailsForm = memo(function ComplaintDetailsForm({
  isSubmitting = false,
  fileList: controlledFileList,
  onFileListChange,
  onPreviewAttachment,
  onClearAndRestart,
  onSubmitComplaint,
}: ComplaintDetailsFormProps) {
  const { message } = App.useApp();
  const { tokens } = useAppTheme();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm<ComplaintDetailsFormValues>();

  const description = useAppSelector(selectComplaintDescription);
  const type = useAppSelector(selectComplaintType);
  const subtype = useAppSelector(selectComplaintSubtype);
  const areaType = useAppSelector(selectComplaintAreaType);
  const landmark = useAppSelector(selectComplaintLandmark);
  const status = useAppSelector(selectComplaintFormStatus);
  const error = useAppSelector(selectComplaintFormError);

  const [localFileList, setLocalFileList] = useState<UploadFile[]>([]);
  const [localPreviewFile, setLocalPreviewFile] = useState<UploadFile | null>(
    null,
  );
  const [locationResetKey, setLocationResetKey] = useState(0);

  const isControlledFiles = controlledFileList !== undefined;
  const fileList = isControlledFiles ? controlledFileList : localFileList;

  const updateFileList = useCallback(
    (nextFileList: UploadFile[]) => {
      const limited = nextFileList.slice(0, MAX_MEDIA_FILES);
      if (isControlledFiles) {
        onFileListChange?.(limited);
      } else {
        setLocalFileList(limited);
        onFileListChange?.(limited);
      }
    },
    [isControlledFiles, onFileListChange],
  );

  // Sync AI-resolved category/subtype and user chat description into Ant Form
  // without clobbering active typing inside editable fields.
  useEffect(() => {
    const nextValues: Partial<ComplaintDetailsFormValues> = {
      typeId: type?.id ?? "",
      typeName: type?.name ?? "",
      subtypeId: subtype?.id ?? "",
      subtypeName: subtype?.name ?? "",
      areaType,
    };

    if (form.getFieldValue("landmark") !== landmark) {
      nextValues.landmark = landmark;
    }
    if (form.getFieldValue("description") !== description) {
      nextValues.description = description;
    }

    form.setFieldsValue(nextValues);
  }, [
    areaType,
    description,
    form,
    landmark,
    subtype?.id,
    subtype?.name,
    type?.id,
    type?.name,
  ]);

  const handleValuesChange = useCallback(
    (changedValues: Partial<ComplaintDetailsFormValues>) => {
      const patch: Parameters<typeof updateComplaintFormFields>[0] = {};
      if ("landmark" in changedValues) {
        patch.landmark = changedValues.landmark ?? "";
      }
      if ("description" in changedValues) {
        patch.description = changedValues.description ?? "";
      }

      if (Object.keys(patch).length > 0) {
        dispatch(updateComplaintFormFields(patch));
      }
    },
    [dispatch],
  );

  const handleUploadChange = useCallback<
    NonNullable<UploadProps["onChange"]>
  >(
    ({ fileList: nextFileList }) => {
      updateFileList(nextFileList);
    },
    [updateFileList],
  );

  const handlePreview = useCallback<NonNullable<UploadProps["onPreview"]>>(
    (file) => {
      if (onPreviewAttachment) {
        onPreviewAttachment(file);
        return;
      }
      setLocalPreviewFile(file);
    },
    [onPreviewAttachment],
  );

  const renderUploadIcon = useCallback<
    NonNullable<UploadProps["iconRender"]>
  >(
    (file) =>
      isVideoUploadFile(file) ? (
        <VideoCameraOutlined style={{ fontSize: 22, color: tokens.textMuted }} />
      ) : undefined,
    [tokens.textMuted],
  );

  const handleClearClick = useCallback(() => {
    updateFileList([]);
    setLocationResetKey((prev) => prev + 1);
    form.resetFields();
    onClearAndRestart?.();
  }, [form, onClearAndRestart, updateFileList]);

  const handleFinish = useCallback(
    async (values: ComplaintDetailsFormValues) => {
      if (!values.typeId || !values.subtypeId) {
        message.error(
          "Please describe your complaint in chat so a category and specific issue are selected.",
        );
        return;
      }

      if (onSubmitComplaint) {
        const result = await onSubmitComplaint({
          ...values,
          mediaFiles: fileList,
        });
        if (result === true) {
          updateFileList([]);
          setLocationResetKey((prev) => prev + 1);
          form.resetFields();
          onClearAndRestart?.();
        }
        return;
      }
      message.info("Complaint submission endpoint coming soon.");
    },
    [fileList, form, message, onClearAndRestart, onSubmitComplaint, updateFileList],
  );

  const isInitialAnalyzing = status === "analyzing" && !type && !subtype;

  return (
    <Flex vertical gap={14} style={{ width: "100%", height: "100%" }}>
      <Flex
        align="center"
        justify="space-between"
        gap={12}
        wrap="wrap"
        style={{
          paddingBottom: 10,
          borderBottom: `1px solid ${tokens.borderNotificationDivider}`,
        }}
      >
        <Title
          level={3}
          style={{
            margin: 0,
            fontSize: 15,
            lineHeight: "20px",
            fontWeight: 500,
            color: tokens.colorTextBase,
          }}
        >
          Complaint &amp; Location Details
        </Title>

        {status === "analyzing" ? (
          <Tag
            className="rounded-full"
            style={{
              background: tokens.tagProgressBg,
              border: "none",
              color: tokens.tagProgressText,
              fontSize: 11,
              marginInlineEnd: 0,
            }}
          >
            Analyzing…
          </Tag>
        ) : (
          <Tag
            className="rounded-full"
            style={{
              background: tokens.surfaceNotifStatus,
              border: "none",
              color: tokens.colorActionText,
              fontSize: 11,
              marginInlineEnd: 0,
            }}
          >
            Auto-filled by My sah.ai · Review &amp; Edit
          </Tag>
        )}
      </Flex>

      <Flex vertical gap={6}>
        <Text style={{ fontSize: 12, color: tokens.textSecondary }}>
          Upload Photo, Video / Evidence ({fileList.length} of {MAX_MEDIA_FILES}{" "}
          Files Attached)
        </Text>
        <Upload
          listType="picture-card"
          accept="image/*,video/*"
          multiple
          maxCount={MAX_MEDIA_FILES}
          fileList={fileList}
          beforeUpload={() => false}
          iconRender={renderUploadIcon}
          onPreview={handlePreview}
          onChange={handleUploadChange}
        >
          {fileList.length < MAX_MEDIA_FILES && (
            <Flex
              vertical
              align="center"
              justify="center"
              gap={2}
              style={{ color: tokens.textMuted }}
            >
              <PlusOutlined style={{ fontSize: 16 }} />
              <span style={{ fontSize: 11 }}>Add Media</span>
            </Flex>
          )}
        </Upload>
        {!onPreviewAttachment && (
          <ComplaintMediaPreview
            file={localPreviewFile}
            open={localPreviewFile !== null}
            onClose={() => setLocalPreviewFile(null)}
          />
        )}
      </Flex>

      {status === "failed" && error && (
        <Alert
          type="error"
          showIcon
          message="Could not analyze complaint"
          description={error}
        />
      )}

      {isInitialAnalyzing ? (
        <Skeleton active paragraph={{ rows: 7 }} title={false} />
      ) : (
        <Form<ComplaintDetailsFormValues>
          form={form}
          layout="vertical"
          initialValues={{
            areaType: DEFAULT_COMPLAINT_LOCATION.areaType,
            stateCode: DEFAULT_COMPLAINT_LOCATION.state.value,
            districtCode: DEFAULT_COMPLAINT_LOCATION.district.value,
            urbanLocalBodyCode:
              DEFAULT_COMPLAINT_LOCATION.urbanLocalBody.value,
            wardCode: DEFAULT_COMPLAINT_LOCATION.ward.value,
          }}
          onValuesChange={handleValuesChange}
          onFinish={handleFinish}
          requiredMark={false}
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            flex: 1,
          }}
        >
          <Form.Item name="typeId" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="subtypeId" hidden>
            <Input />
          </Form.Item>

          <Row gutter={[12, 0]}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Category"
                name="typeName"
                rules={[
                  {
                    required: true,
                    message:
                      "Please describe your complaint in chat to auto-fill category",
                  },
                ]}
                style={{ marginBottom: 12 }}
              >
                <Input
                  readOnly
                  placeholder="Auto-filled after analyzing"
                  style={{
                    background: tokens.surfaceNotificationUnread,
                    color: tokens.colorTextBase,
                  }}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                label="Specific Issue"
                name="subtypeName"
                rules={[
                  {
                    required: true,
                    message:
                      "Please describe your complaint in chat to auto-fill issue",
                  },
                ]}
                style={{ marginBottom: 12 }}
              >
                <Input
                  readOnly
                  placeholder="Auto-filled after analyzing"
                  style={{
                    background: tokens.surfaceNotificationUnread,
                    color: tokens.colorTextBase,
                  }}
                />
              </Form.Item>
            </Col>

            <ComplaintLocationFields key={locationResetKey} form={form} />

            {/* Temporarily hidden: Nearest Landmark
            <Col xs={24}>
              <Form.Item
                label="Nearest Landmark"
                name="landmark"
                style={{ marginBottom: 12 }}
              >
                <Input placeholder="e.g. Main Market Road, near Community Park" />
              </Form.Item>
            </Col>
            */}

            <Col xs={24}>
              <Form.Item
                label="Describe the Problem"
                name="description"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Please describe the problem",
                  },
                  {
                    min: 10,
                    message: "Description must be at least 10 characters",
                  },
                  {
                    max: 5000,
                    message: "Description must be at most 5000 characters",
                  },
                ]}
                style={{ marginBottom: 16 }}
              >
                <Input.TextArea
                  rows={4}
                  placeholder="Your complaint description from chat will appear here"
                  style={{ color: tokens.colorTextBase }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Flex
            align="center"
            justify="flex-end"
            gap={12}
            wrap="wrap"
            style={{ marginTop: "auto", paddingTop: 4 }}
          >
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={handleClearClick}
              disabled={isSubmitting}
              style={{ color: tokens.colorTextBase }}
            >
              Clear &amp; Restart
            </Button>

            <Button
              type="primary"
              htmlType="submit"
              loading={isSubmitting}
              icon={<ArrowRightOutlined />}
              iconPosition="end"
            >
              Submit Auto-Filled Complaint
            </Button>
          </Flex>
        </Form>
      )}
    </Flex>
  );
});
