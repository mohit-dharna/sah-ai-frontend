import type { AppTokens } from "@/theme";
import type {
  ComplaintItem,
  ComplaintStats,
  ComplaintStatus,
  NotificationKind,
  UserDashboardRole,
} from "./types";

export function computeComplaintStats(
  complaints: ComplaintItem[],
): ComplaintStats {
  return complaints.reduce<ComplaintStats>(
    (acc, complaint) => {
      acc.total += 1;
      if (complaint.status === "submitted") {
        acc.submitted += 1;
      } else if (
        complaint.status === "in_progress" ||
        complaint.status === "under_review"
      ) {
        acc.inProgress += 1;
      } else if (complaint.status === "resolved") {
        acc.resolved += 1;
      }
      return acc;
    },
    { total: 0, submitted: 0, inProgress: 0, resolved: 0 },
  );
}

export function resolveDashboardRole(roles?: string[]): UserDashboardRole {
  const normalized = (roles ?? []).map((r) => r.toLowerCase());
  if (normalized.some((r) => r.includes("super") && r.includes("admin"))) {
    return "super_admin";
  }
  if (normalized.some((r) => r.includes("leader"))) {
    return "leader";
  }
  return "citizen";
}

export function getRoleBadgeLabel(role: UserDashboardRole): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "leader":
      return "Verified Leader";
    case "citizen":
    default:
      return "Verified Citizen";
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "C";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface StatusVisualStyle {
  label: string;
  bg: string;
  border: string;
  text: string;
  dot: string;
  isResolved: boolean;
}

export function getComplaintStatusStyle(
  status: ComplaintStatus,
  tokens: AppTokens,
): StatusVisualStyle {
  switch (status) {
    case "in_progress":
      return {
        label: "In Progress",
        bg: tokens.tagProgressBg,
        border: tokens.tagProgressBorder,
        text: tokens.tagProgressText,
        dot: tokens.dotProgress,
        isResolved: false,
      };
    case "under_review":
      return {
        label: "Under Review",
        bg: tokens.tagReviewBg,
        border: tokens.tagReviewBorder,
        text: tokens.tagReviewText,
        dot: tokens.dotReview,
        isResolved: false,
      };
    case "resolved":
      return {
        label: "Resolved",
        bg: tokens.tagResolvedBg,
        border: tokens.tagResolvedBorder,
        text: tokens.tagResolvedText,
        dot: tokens.dotResolved,
        isResolved: true,
      };
    case "submitted":
    default:
      return {
        label: "Submitted",
        bg: tokens.tagCategoryBg,
        border: tokens.tagCategoryBorder,
        text: tokens.tagCategoryText,
        dot: tokens.tagCategoryBorder,
        isResolved: false,
      };
  }
}

export interface NotificationVisualStyle {
  iconSrc: string;
  bg: string;
}

export function getNotificationVisualStyle(
  kind: NotificationKind,
  tokens: AppTokens,
): NotificationVisualStyle {
  switch (kind) {
    case "status_update":
      return {
        iconSrc: "/images/dashboard/icon-notif-status.svg",
        bg: tokens.surfaceNotifStatus,
      };
    case "resolved":
      return {
        iconSrc: "/images/dashboard/icon-notif-resolved.svg",
        bg: tokens.surfaceNotifResolved,
      };
    case "notice":
    default:
      return {
        iconSrc: "/images/dashboard/icon-notif-notice.svg",
        bg: tokens.surfaceNotifNotice,
      };
  }
}
