export type UserDashboardRole = "citizen" | "leader" | "super_admin";

export type ComplaintStatus =
  | "submitted"
  | "under_review"
  | "in_progress"
  | "resolved";

export interface ComplaintItem {
  id: string;
  referenceCode: string;
  category: string;
  status: ComplaintStatus;
  title: string;
  statusSummary: string;
  updatedAtLabel: string;
  imageUrl?: string;
  imageAlt?: string;
  isNew?: boolean;
}

export interface ComplaintStats {
  total: number;
  submitted: number;
  inProgress: number;
  resolved: number;
}

export type NotificationKind = "status_update" | "notice" | "resolved";

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  title: string;
  description: string;
  meta: string;
  unread: boolean;
}
