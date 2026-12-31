"use client";

import {
  memo,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type Ref,
} from "react";
import {
  ArrowRightOutlined,
  PictureOutlined,
  PlusOutlined,
  VideoCameraOutlined,
} from "@ant-design/icons";
import {
  Button,
  Dropdown,
  Flex,
  Input,
  Upload,
  type InputRef,
  type MenuProps,
  type UploadFile,
  type UploadProps,
} from "antd";
import type { UploadRef } from "antd/es/upload/Upload";
import { useAppTheme } from "@/theme";
import { COMPOSER_PLACEHOLDER, MAX_MEDIA_FILES } from "../constants";
import {
  ComplaintMediaPreview,
  isVideoUploadFile,
} from "./ComplaintMediaPreview";

export { isVideoUploadFile };

export interface ComplaintChatComposerHandle {
  setDraft: (value: string) => void;
  focus: () => void;
}

interface ComplaintChatComposerProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  attachments?: UploadFile[];
  maxAttachments?: number;
  onAttachmentsChange?: (nextFileList: UploadFile[]) => void;
  onPreviewAttachment?: (file: UploadFile) => void;
  onAttachClick?: () => void;
  ref?: Ref<ComplaintChatComposerHandle>;
}

function openUploadFileDialog(uploadRef: { current: UploadRef | null }) {
  const fileInput = uploadRef.current?.nativeElement?.querySelector(
    'input[type="file"]',
  ) as HTMLInputElement | null;
  if (fileInput) {
    fileInput.value = "";
    fileInput.click();
  }
}

export const ComplaintChatComposer = memo(function ComplaintChatComposer({
  onSend,
  disabled = false,
  placeholder = COMPOSER_PLACEHOLDER,
  attachments = [],
  maxAttachments = MAX_MEDIA_FILES,
  onAttachmentsChange,
  onPreviewAttachment,
  onAttachClick,
  ref,
}: ComplaintChatComposerProps) {
  const { tokens } = useAppTheme();
  const [draft, setDraft] = useState("");
  const [localPreviewFile, setLocalPreviewFile] = useState<UploadFile | null>(
    null,
  );
  const inputRef = useRef<InputRef>(null);
  const photoUploadRef = useRef<UploadRef>(null);
  const videoUploadRef = useRef<UploadRef>(null);

  useImperativeHandle(
    ref,
    () => ({
      setDraft: (value: string) => setDraft(value),
      focus: () => inputRef.current?.focus(),
    }),
    [],
  );

  const handleSubmit = useCallback(() => {
    const trimmed = draft.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setDraft("");
    inputRef.current?.focus();
  }, [disabled, draft, onSend]);

  const isAtLimit = attachments.length >= maxAttachments;

  const handleUploadChange = useCallback<NonNullable<UploadProps["onChange"]>>(
    ({ fileList: nextFileList }) => {
      onAttachmentsChange?.(nextFileList);
      inputRef.current?.focus();
    },
    [onAttachmentsChange],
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

  const renderUploadIcon = useCallback<NonNullable<UploadProps["iconRender"]>>(
    (file) =>
      isVideoUploadFile(file) ? (
        <VideoCameraOutlined style={{ fontSize: 20, color: tokens.textMuted }} />
      ) : (
        <PictureOutlined style={{ fontSize: 20, color: tokens.textMuted }} />
      ),
    [tokens.textMuted],
  );

  const handleMenuClick = useCallback<NonNullable<MenuProps["onClick"]>>(
    ({ key }) => {
      if (key === "photo") {
        openUploadFileDialog(photoUploadRef);
      } else if (key === "video") {
        openUploadFileDialog(videoUploadRef);
      }
    },
    [],
  );

  const uploadMenuItems = useMemo<NonNullable<MenuProps["items"]>>(
    () => [
      {
        key: "photo",
        icon: <PictureOutlined />,
        label: "Upload Photos",
        disabled: disabled || isAtLimit,
      },
      {
        key: "video",
        icon: <VideoCameraOutlined />,
        label: "Upload Video",
        disabled: disabled || isAtLimit,
      },
    ],
    [disabled, isAtLimit],
  );

  const canSend = draft.trim().length > 0 && !disabled;
  const hasAttachments = attachments.length > 0;
  const useUploadMenu = Boolean(onAttachmentsChange);

  const attachButton = (
    <Button
      type="text"
      size="small"
      aria-label="Add attachment"
      aria-haspopup={useUploadMenu ? "menu" : undefined}
      title={
        isAtLimit
          ? `Maximum ${maxAttachments} files attached`
          : "Add photo or video"
      }
      icon={<PlusOutlined />}
      disabled={disabled || (useUploadMenu && isAtLimit)}
      onClick={useUploadMenu ? undefined : onAttachClick}
      style={{
        color: tokens.textMuted,
        flexShrink: 0,
      }}
    />
  );

  return (
    <Flex
      vertical
      gap={hasAttachments ? 6 : 0}
      className="rounded-lg"
      style={{
        width: "100%",
        padding: hasAttachments ? "8px 6px 5px 8px" : "5px 6px 5px 8px",
        background: tokens.colorBgContainer,
        border: `1px solid ${tokens.colorBorder}`,
      }}
    >
      {useUploadMenu && (
        <div className="hidden" aria-hidden="true">
          <Upload
            ref={photoUploadRef}
            accept="image/*"
            multiple
            fileList={attachments}
            beforeUpload={() => false}
            showUploadList={false}
            onChange={handleUploadChange}
          />
          <Upload
            ref={videoUploadRef}
            accept="video/*"
            multiple
            fileList={attachments}
            beforeUpload={() => false}
            showUploadList={false}
            onChange={handleUploadChange}
          />
        </div>
      )}

      {hasAttachments && (
        <div className="composer-upload-list px-0.5 pb-0.5">
          <Upload
            listType="picture-card"
            fileList={attachments}
            beforeUpload={() => false}
            iconRender={renderUploadIcon}
            showUploadList={{
              showPreviewIcon: true,
              showRemoveIcon: !disabled,
            }}
            onPreview={handlePreview}
            onChange={handleUploadChange}
          />
        </div>
      )}

      {!onPreviewAttachment && (
        <ComplaintMediaPreview
          file={localPreviewFile}
          open={localPreviewFile !== null}
          onClose={() => setLocalPreviewFile(null)}
        />
      )}

      <Flex align="center" gap={8} style={{ width: "100%" }}>
        {useUploadMenu ? (
          <Dropdown
            trigger={["click"]}
            placement="topLeft"
            disabled={disabled || isAtLimit}
            menu={{
              items: uploadMenuItems,
              onClick: handleMenuClick,
            }}
          >
            {attachButton}
          </Dropdown>
        ) : (
          attachButton
        )}

        <Input
          ref={inputRef}
          variant="borderless"
          value={draft}
          disabled={disabled}
          placeholder={placeholder}
          aria-label="Describe your complaint"
          onChange={(e) => setDraft(e.target.value)}
          onPressEnter={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          style={{
            flex: 1,
            minWidth: 0,
            paddingInline: 0,
            fontSize: 13.5,
            color: tokens.colorTextBase,
          }}
        />

        <Button
          type="primary"
          size="small"
          disabled={!canSend}
          onClick={handleSubmit}
          icon={<ArrowRightOutlined />}
          iconPosition="end"
          style={{
            height: 30,
            paddingInline: 12,
            flexShrink: 0,
            fontSize: 13,
          }}
        >
          Send
        </Button>
      </Flex>
    </Flex>
  );
});

