"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { App, Col, Row, type UploadFile } from "antd";
import { useAuth } from "@/features/auth/useAuth";
import {
  useCreateComplaintMutation,
} from "@/features/complaints/complaintsApi";
import type { CreateComplaintRequest } from "@/features/complaints/types";
import { getAxiosErrorMessage } from "@/lib/axios";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  resetComplaintForm,
  selectComplaintForm,
  setAnalyzeFailed,
  setAnalyzedResult,
  setAnalyzeStarted,
} from "../complaintFormSlice";
import { MAX_MEDIA_FILES } from "../constants";
import type { ChatMessage, ComplaintCategoryOption } from "../types";
import { type ComplaintChatComposerHandle } from "./ComplaintChatComposer";
import { ComplaintChatHeader } from "./ComplaintChatHeader";
import { ComplaintChatPanel } from "./ComplaintChatPanel";
import { ComplaintChatWelcome } from "./ComplaintChatWelcome";
import {
  ComplaintDetailsForm,
  type ComplaintDetailsFormSubmitPayload,
} from "./ComplaintDetailsForm";
import { ComplaintFormPanelSlot } from "./ComplaintFormPanelSlot";
import {
  ComplaintMediaPreview,
  isVideoUploadFile,
} from "./ComplaintMediaPreview";
import { ComplaintSuccessModal } from "./ComplaintSuccessModal";
import { useAnalyzeComplaintMutation } from "@/features/locations/locationsApi";

export interface ComplaintChatWorkspaceProps {
  /** Optional override for the greeting first name. Defaults to the signed-in user's first name. */
  userFirstName?: string;
  /** Optional AI assistant avatar image URL. Falls back to the themed icon avatar. */
  avatarSrc?: string;
  /** Optional initial messages. Leaving this empty shows the fresh centered welcome screen. */
  initialMessages?: ChatMessage[];
  /** Optional override handler invoked on submit. When omitted, calls the analyzeComplaint RTK Query mutation (POST /analyze) and updates Redux. */
  onSendMessage?: (text: string) => Promise<string | void> | string | void;
  /** Optional handler invoked when the auto-filled complaint form is submitted. */
  onSubmitComplaint?: (
    payload: ComplaintDetailsFormSubmitPayload,
  ) => Promise<boolean | void> | boolean | void;
  /** Optional custom content for the right-hand panel. Defaults to ComplaintDetailsForm. */
  formSlot?: ReactNode;
}

function getFirstName(fullName?: string | null): string {
  const trimmed = fullName?.trim();
  if (!trimmed) return "Citizen";
  return trimmed.split(/\s+/)[0] || "Citizen";
}

function createMessage(
  id: string,
  role: ChatMessage["role"],
  content: string,
): ChatMessage {
  return {
    id,
    role,
    content,
    createdAt: new Date().toISOString(),
  };
}

function formatRtkError(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null) {
    const maybeErr = err as { status?: number | string; message?: string };
    if (maybeErr.status === 401) {
      return "Your session has expired or you are signed out. Please sign in and try again.";
    }
    if (typeof maybeErr.message === "string" && maybeErr.message.trim()) {
      return maybeErr.message;
    }
  }
  return getAxiosErrorMessage(err, fallback);
}

function formatAnalyzeError(err: unknown): string {
  return formatRtkError(
    err,
    "Sorry, I could not analyze your complaint right now. Please try again.",
  );
}

function formatSubmitError(err: unknown): string {
  return formatRtkError(
    err,
    "Unable to submit your complaint right now. Please try again.",
  );
}

interface SubmittedComplaintSnapshot {
  ticketNo: string;
  category: string;
  location: string;
}

export function ComplaintChatWorkspace({
  userFirstName,
  avatarSrc,
  initialMessages = [],
  onSendMessage,
  onSubmitComplaint,
  formSlot,
}: ComplaintChatWorkspaceProps) {
  const router = useRouter();
  const { message, notification } = App.useApp();
  const { user, accessToken } = useAuth();
  const dispatch = useAppDispatch();
  const complaintForm = useAppSelector(selectComplaintForm);
  const [analyzeComplaint] = useAnalyzeComplaintMutation();
  const [createComplaint, { isLoading: isSubmittingComplaint }] =
    useCreateComplaintMutation();
  const [submittedComplaint, setSubmittedComplaint] =
    useState<SubmittedComplaintSnapshot | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => initialMessages);
  const [isReplying, setIsReplying] = useState(false);
  const [workspaceResetKey, setWorkspaceResetKey] = useState(0);
  const [attachments, setAttachments] = useState<UploadFile[]>([]);
  const [previewFile, setPreviewFile] = useState<UploadFile | null>(null);

  const welcomeComposerRef = useRef<ComplaintChatComposerHandle>(null);
  const messageCounterRef = useRef(0);
  const objectUrlsRef = useRef<Map<string, string>>(new Map());

  const revokeUnusedObjectUrls = useCallback((nextList: UploadFile[]) => {
    const activeUids = new Set(nextList.map((file) => file.uid));
    for (const [uid, url] of objectUrlsRef.current.entries()) {
      if (!activeUids.has(uid)) {
        URL.revokeObjectURL(url);
        objectUrlsRef.current.delete(uid);
      }
    }
  }, []);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      for (const url of urls.values()) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
    };
  }, []);

  useEffect(() => {
    if (initialMessages.length === 0) {
      dispatch(resetComplaintForm());
    }
  }, [dispatch, initialMessages.length]);

  const hasStarted = messages.length > 0;
  const resolvedFirstName =
    userFirstName ?? getFirstName(user?.fullName || user?.name);

  const nextId = useCallback((prefix: string) => {
    messageCounterRef.current += 1;
    return `${prefix}-${messageCounterRef.current}`;
  }, []);

  const handleSend = useCallback(
    async (text: string) => {
      const userMessage = createMessage(nextId("user"), "user", text);
      setMessages((prev) => [...prev, userMessage]);
      setIsReplying(true);

      if (onSendMessage) {
        try {
          const reply = await onSendMessage(text);
          if (typeof reply === "string" && reply.trim().length > 0) {
            const assistantMessage = createMessage(
              nextId("assistant"),
              "assistant",
              reply.trim(),
            );
            setMessages((prev) => [...prev, assistantMessage]);
          }
        } finally {
          setIsReplying(false);
        }
        return;
      }

      dispatch(setAnalyzeStarted(text));
      try {
        const data = await analyzeComplaint({
          body: { text },
          accessToken: accessToken ?? undefined,
        }).unwrap();
        dispatch(setAnalyzedResult(data));
        const assistantMessage = createMessage(
          nextId("assistant"),
          "assistant",
          `I categorized this as ${data.type.name} \u2192 ${data.subtype.name}. Please review the details on the right.`,
        );
        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        const errorText = formatAnalyzeError(err);
        dispatch(setAnalyzeFailed(errorText));
        const errorMessage = createMessage(
          nextId("assistant"),
          "assistant",
          errorText,
        );
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsReplying(false);
      }
    },
    [accessToken, analyzeComplaint, dispatch, nextId, onSendMessage],
  );

  const handleSelectCategory = useCallback(
    (category: ComplaintCategoryOption) => {
      welcomeComposerRef.current?.setDraft(category.prompt);
      welcomeComposerRef.current?.focus();
    },
    [],
  );

  const handleAttachmentsChange = useCallback(
    (nextList: UploadFile[]) => {
      if (nextList.length > MAX_MEDIA_FILES) {
        message.warning(
          `Only ${MAX_MEDIA_FILES} files can be attached. Extra files were ignored.`,
        );
      }

      const normalized = nextList.slice(0, MAX_MEDIA_FILES).map((file) => {
        if (file.url || !file.originFileObj) {
          return file;
        }
        let objectUrl = objectUrlsRef.current.get(file.uid);
        if (!objectUrl) {
          objectUrl = URL.createObjectURL(file.originFileObj);
          objectUrlsRef.current.set(file.uid, objectUrl);
        }
        const isVideo = isVideoUploadFile(file);
        return {
          ...file,
          url: objectUrl,
          thumbUrl: isVideo ? undefined : file.thumbUrl || objectUrl,
        };
      });
      revokeUnusedObjectUrls(normalized);
      setAttachments(normalized);
      setPreviewFile((prev) =>
        prev && !normalized.some((f) => f.uid === prev.uid) ? null : prev,
      );
    },
    [message, revokeUnusedObjectUrls],
  );

  const handlePreviewAttachment = useCallback((file: UploadFile) => {
    setPreviewFile(file);
  }, []);

  const handleClosePreview = useCallback(() => {
    setPreviewFile(null);
  }, []);

  const handleClearAndRestart = useCallback(() => {
    setMessages([]);
    setIsReplying(false);
    messageCounterRef.current = 0;
    welcomeComposerRef.current?.setDraft("");
    revokeUnusedObjectUrls([]);
    setAttachments([]);
    setPreviewFile(null);
    setWorkspaceResetKey((prev) => prev + 1);
    dispatch(resetComplaintForm());
  }, [dispatch, revokeUnusedObjectUrls]);

  const handleSubmitComplaint = useCallback(
    async (payload: ComplaintDetailsFormSubmitPayload): Promise<boolean> => {
      if (onSubmitComplaint) {
        const result = await onSubmitComplaint(payload);
        return result ?? false;
      }

      if (!accessToken) {
        notification.error({
          message: "Sign in required",
          description: "Please sign in before submitting a complaint.",
        });
        return false;
      }

      const description = payload.description?.trim() ?? "";
      const isUrban = payload.areaType === "urban";
      const body: CreateComplaintRequest = {
        channel: "WEB",
        description,
        grievanceTypeId: payload.typeId ?? "",
        grievanceSubtypeId: payload.subtypeId ?? "",
        locationType: isUrban ? "URBAN" : "RURAL",
        ...(isUrban
          ? { urbanWardCode: payload.wardCode }
          : { gramPanchayatCode: payload.wardCode }),
        ...(payload.assemblyConstituencyCode
          ? { assemblyConstituencyCode: payload.assemblyConstituencyCode }
          : {}),
      };

      try {
        const created = await createComplaint({ body, accessToken }).unwrap();
        const locationParts = isUrban
          ? [complaintForm.wardName, complaintForm.districtName]
          : [
            complaintForm.wardName,
            complaintForm.blockName,
            complaintForm.districtName,
          ];
        const locationLabel =
          locationParts.filter(Boolean).join(", ") ||
          complaintForm.urbanLocalBodyName ||
          complaintForm.stateName ||
          "—";
        const categoryLabel =
          payload.typeName?.trim() ||
          complaintForm.type?.name ||
          payload.subtypeName?.trim() ||
          "—";

        setSubmittedComplaint({
          ticketNo: created.ticketNo,
          category: categoryLabel,
          location: locationLabel,
        });
        if (payload.mediaFiles.length > 0) {
          message.info(
            "Complaint saved. Media attachment upload will be available soon.",
          );
        }
        return true;
      } catch (err) {
        notification.error({
          message: "Could not submit complaint",
          description: formatSubmitError(err),
        });
        return false;
      }
    },
    [
      accessToken,
      complaintForm.blockName,
      complaintForm.districtName,
      complaintForm.stateName,
      complaintForm.type,
      complaintForm.urbanLocalBodyName,
      complaintForm.wardName,
      createComplaint,
      message,
      notification,
      onSubmitComplaint,
    ],
  );

  const handleViewMyComplaints = useCallback(() => {
    setSubmittedComplaint(null);
    router.push("/complaints");
  }, [router]);

  const handleBackToDashboard = useCallback(() => {
    setSubmittedComplaint(null);
    router.push("/dashboard");
  }, [router]);

  return (
    <div style={{ width: "100%" }}>
      <ComplaintChatHeader />

      {!hasStarted ? (
        <ComplaintChatWelcome
          key={workspaceResetKey}
          firstName={resolvedFirstName}
          avatarSrc={avatarSrc}
          onSend={handleSend}
          onSelectCategory={handleSelectCategory}
          attachments={attachments}
          maxAttachments={MAX_MEDIA_FILES}
          onAttachmentsChange={handleAttachmentsChange}
          onPreviewAttachment={handlePreviewAttachment}
          composerRef={welcomeComposerRef}
        />
      ) : (
        <Row gutter={[20, 20]} align="stretch">
          <Col xs={24} lg={12}>
            <ComplaintChatPanel
              key={`chat-${workspaceResetKey}`}
              messages={messages}
              isReplying={isReplying}
              avatarSrc={avatarSrc}
              onSend={handleSend}
              attachments={attachments}
              maxAttachments={MAX_MEDIA_FILES}
              onAttachmentsChange={handleAttachmentsChange}
              onPreviewAttachment={handlePreviewAttachment}
            />
          </Col>

          <Col xs={24} lg={12}>
            <ComplaintFormPanelSlot>
              {formSlot ?? (
                <ComplaintDetailsForm
                  key={`form-${workspaceResetKey}`}
                  isSubmitting={isSubmittingComplaint}
                  fileList={attachments}
                  onFileListChange={handleAttachmentsChange}
                  onPreviewAttachment={handlePreviewAttachment}
                  onClearAndRestart={handleClearAndRestart}
                  onSubmitComplaint={handleSubmitComplaint}
                />
              )}
            </ComplaintFormPanelSlot>
          </Col>
        </Row>
      )}

      <ComplaintMediaPreview
        file={previewFile}
        open={previewFile !== null}
        onClose={handleClosePreview}
      />

      <ComplaintSuccessModal
        open={submittedComplaint !== null}
        ticketNo={submittedComplaint?.ticketNo ?? ""}
        category={submittedComplaint?.category ?? ""}
        location={submittedComplaint?.location ?? ""}
        onViewComplaints={handleViewMyComplaints}
        onBackToDashboard={handleBackToDashboard}
      />
    </div>
  );
}
