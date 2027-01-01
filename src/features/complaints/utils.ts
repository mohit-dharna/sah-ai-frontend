import type {
  ComplaintItem as DashboardComplaintItem,
  ComplaintStatus as DashboardComplaintStatus,
} from "@/features/dashboard/types";
import type { ComplaintListItem, ComplaintStatus } from "./types";

const ONE_MINUTE_MS = 60 * 1000;
const ONE_HOUR_MS = 60 * ONE_MINUTE_MS;
const ONE_DAY_MS = 24 * ONE_HOUR_MS;

export function mapApiStatusToDashboardStatus(
  status: ComplaintStatus,
): DashboardComplaintStatus {
  switch (status) {
    case "IN_PROGRESS":
      return "in_progress";
    case "RESOLVED":
    case "CLOSED":
      return "resolved";
    case "REJECTED":
      return "under_review";
    case "SUBMITTED":
    default:
      return "submitted";
  }
}

export function getDefaultStatusSummary(status: ComplaintStatus): string {
  switch (status) {
    case "IN_PROGRESS":
      return "Work In Progress — Your complaint is actively being addressed by the assigned team.";
    case "RESOLVED":
      return "Resolved — This complaint has been marked as resolved.";
    case "CLOSED":
      return "Closed — This complaint has been closed.";
    case "REJECTED":
      return "Under Review — Please review the complaint details or contact support.";
    case "SUBMITTED":
    default:
      return "Submitted — Received and queued for field team inspection.";
  }
}

export function formatRelativeComplaintTime(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return "";

  const diffMs = Date.now() - timestamp;
  if (diffMs < ONE_MINUTE_MS) return "Just now";
  if (diffMs < ONE_HOUR_MS) {
    const mins = Math.floor(diffMs / ONE_MINUTE_MS);
    return `Updated ${mins} min${mins === 1 ? "" : "s"} ago`;
  }
  if (diffMs < ONE_DAY_MS) {
    const hours = Math.floor(diffMs / ONE_HOUR_MS);
    return `Updated ${hours} hr${hours === 1 ? "" : "s"} ago`;
  }
  if (diffMs < 2 * ONE_DAY_MS) {
    return "Updated yesterday";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(timestamp));
}

export function formatComplaintLocation(item: ComplaintListItem): string {
  const parts =
    item.locationType === "URBAN"
      ? [item.urbanWardName, item.urbanLocalBodyName, item.districtName]
      : [item.gramPanchayatName, item.blockName, item.districtName];
  return parts.filter(Boolean).join(", ");
}

function isCreatedRecently(isoDate: string): boolean {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return false;
  return Date.now() - timestamp < ONE_DAY_MS;
}

export function mapComplaintToCardItem(
  item: ComplaintListItem,
): DashboardComplaintItem {
  const referenceCode = item.ticketNo.startsWith("#")
    ? item.ticketNo
    : `#${item.ticketNo}`;
  const location = formatComplaintLocation(item);
  const baseTitle =
    item.grievanceSubtype?.name || item.description.trim() || "Civic complaint";
  const title = location ? `${baseTitle} · ${location}` : baseTitle;

  return {
    id: item.id,
    referenceCode,
    category: item.grievanceType?.name || "General",
    status: mapApiStatusToDashboardStatus(item.status),
    title,
    statusSummary:
      item.statusSummary?.trim() || getDefaultStatusSummary(item.status),
    updatedAtLabel: formatRelativeComplaintTime(item.updatedAt || item.createdAt),
    imageUrl: item.imageUrl ?? undefined,
    imageAlt: item.imageAlt ?? baseTitle,
    isNew:
      item.isNew ??
      (item.status === "SUBMITTED" && isCreatedRecently(item.createdAt)),
  };
}
