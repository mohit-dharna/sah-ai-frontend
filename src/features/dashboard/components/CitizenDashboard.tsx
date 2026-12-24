"use client";

import { useMemo, useState } from "react";
import { App, Col, Grid, Row } from "antd";
import { useAuth } from "@/features/auth/useAuth";
import { useDashboardNotifications } from "../DashboardNotificationsContext";
import type { ComplaintItem } from "../types";
import { computeComplaintStats } from "../utils";
import { ComplaintStatsRow } from "./ComplaintStatsRow";
import { DashboardWelcomeHeader } from "./DashboardWelcomeHeader";
import { NotificationsPanel } from "./NotificationsPanel";
import { RecentComplaintsSection } from "./RecentComplaintsSection";

const { useBreakpoint } = Grid;

// Initially no complaints — counters show 0 and empty states render cleanly.
const INITIAL_COMPLAINTS: ComplaintItem[] = [];

export function CitizenDashboard() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const screens = useBreakpoint();
  const isDesktop = Boolean(screens.lg);

  const [complaints] = useState<ComplaintItem[]>(INITIAL_COMPLAINTS);
  const { notifications, unreadCount, markAllAsRead, markAsRead } =
    useDashboardNotifications();

  const stats = useMemo(() => computeComplaintStats(complaints), [complaints]);

  const displayName = user?.fullName || user?.name || "Citizen";

  const handleReportComplaint = () => {
    message.info("Complaint reporting flow coming soon.");
  };

  const handleViewComplaint = (complaint: ComplaintItem) => {
    message.info(`Opening complaint ${complaint.referenceCode}.`);
  };

  const handleViewAllNotifications = () => {
    message.info("Notifications center coming soon.");
  };

  return (
    <>
      <DashboardWelcomeHeader
        displayName={displayName}
        onReportComplaint={handleReportComplaint}
      />

      <ComplaintStatsRow stats={stats} />

      <Row
        gutter={[18, 20]}
        align="top"
        style={{ marginTop: 26 }}
      >
        <Col xs={24} lg={17} xl={18}>
          <RecentComplaintsSection
            complaints={complaints}
            onViewComplaint={handleViewComplaint}
          />
        </Col>

        <Col
          xs={24}
          lg={7}
          xl={6}
          style={{
            marginTop: isDesktop ? 34 : 0,
          }}
        >
          <NotificationsPanel
            notifications={notifications}
            unreadCount={unreadCount}
            onMarkAllAsRead={markAllAsRead}
            onMarkAsRead={markAsRead}
            onViewAll={handleViewAllNotifications}
          />
        </Col>
      </Row>
    </>
  );
}
