"use client";

import { memo } from "react";
import { Image, Modal, type UploadFile } from "antd";

const VIDEO_EXTENSION_REGEX = /\.(mp4|webm|ogg|mov|m4v|avi|mkv|3gp)$/i;

export function isVideoUploadFile(file: UploadFile): boolean {
  const mime = file.type || file.originFileObj?.type || "";
  if (mime.startsWith("video/")) return true;
  if (mime.startsWith("image/")) return false;
  return VIDEO_EXTENSION_REGEX.test(file.name);
}

export function getUploadFilePreviewUrl(file: UploadFile): string {
  return file.url || file.thumbUrl || "";
}

interface ComplaintMediaPreviewProps {
  file: UploadFile | null;
  open: boolean;
  onClose: () => void;
}

export const ComplaintMediaPreview = memo(function ComplaintMediaPreview({
  file,
  open,
  onClose,
}: ComplaintMediaPreviewProps) {
  if (!file) return null;

  const previewUrl = getUploadFilePreviewUrl(file);
  if (!previewUrl) return null;

  if (isVideoUploadFile(file)) {
    return (
      <Modal
        open={open}
        title={file.name}
        footer={null}
        onCancel={onClose}
        destroyOnHidden
        centered
      >
        <video
          src={previewUrl}
          controls
          playsInline
          className="w-full rounded-lg"
        />
      </Modal>
    );
  }

  return (
    <Image
      alt={file.name}
      src={previewUrl}
      wrapperStyle={{ display: "none" }}
      preview={{
        visible: open,
        onVisibleChange: (visible) => {
          if (!visible) onClose();
        },
      }}
    />
  );
});
