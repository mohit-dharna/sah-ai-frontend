"use client";

import { useCallback, useMemo, useState } from "react";
import { App, Col, Grid, Row } from "antd";
import { useAuth } from "@/features/auth/useAuth";
import {
  ComplaintDetailsModal,
  mapComplaintToCardItem,
  useGetComplaintsQuery,
  type ComplaintListItem,
} from "@/features/complaints";
import { useDashboardNotifications } from "../DashboardNotificationsContext";
import type { ComplaintItem } from "../types";
import { computeComplaintStats } from "../utils";
import { ComplaintStatsRow } from "./ComplaintStatsRow";
import { DashboardWelcomeHeader } from "./DashboardWelcomeHeader";
import { NotificationsPanel } from "./NotificationsPanel";
import { RecentComplaintsSection } from "./RecentComplaintsSection";

const { useBreakpoint } = Grid;

const RECENT_COMPLAINTS_LIMIT = 5;

function formatQueryError(err: unknown): string {
  if (typeof err === "object" && err !== null) {
    const maybeErr = err as { status?: number | string; message?: string };
    if (maybeErr.status === 401) {
      return "Your session has expired or you are signed out. Please sign in and try again.";
    }
    if (typeof maybeErr.message === "string" && maybeErr.message.trim()) {
      return maybeErr.message;
    }
  }
  return "Unable to load your complaints right now. Please try again.";
}

export function CitizenDashboard() {
  const { message } = App.useApp();
  const {
    user,
    accessToken,
    isAuthenticated,
    isLoading: isAuthLoading,
  } = useAuth();
  const screens = useBreakpoint();
  const isDesktop = Boolean(screens.lg);

  const [selectedComplaint, setSelectedComplaint] =
    useState<ComplaintListItem | null>(null);
  const { notifications, unreadCount, markAllAsRead, markAsRead } =
    useDashboardNotifications();

  const shouldSkip = !isAuthenticated || !accessToken;

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetComplaintsQuery(
      {
        accessToken: accessToken ?? "",
        params: {
          page: 1,
          limit: RECENT_COMPLAINTS_LIMIT,
        },
      },
      { skip: shouldSkip },
    );

  const rawComplaints = useMemo(() => data?.data ?? [], [data?.data]);

  const complaintsById = useMemo(() => {
    const map = new Map<string, ComplaintListItem>();
    for (const item of rawComplaints) {
      map.set(item.id, item);
    }
    return map;
  }, [rawComplaints]);

  const complaints = useMemo(
    () => rawComplaints.map(mapComplaintToCardItem),
    [rawComplaints],
  );

  const stats = useMemo(() => {
    const fallback = computeComplaintStats(complaints);
    if (!data?.counts) return fallback;
    return {
      total: data.counts.all ?? fallback.total,
      submitted: data.counts.submitted ?? fallback.submitted,
      inProgress: data.counts.inProgress ?? fallback.inProgress,
      resolved: data.counts.resolved ?? fallback.resolved,
    };
  }, [complaints, data?.counts]);

  const displayName = user?.fullName || user?.name || "Citizen";

  const handleViewComplaint = useCallback(
    (cardItem: ComplaintItem) => {
      const fullItem = complaintsById.get(cardItem.id);
      if (fullItem) {
        setSelectedComplaint(fullItem);
      }
    },
    [complaintsById],
  );

  const handleCloseModal = useCallback(() => {
    setSelectedComplaint(null);
  }, []);

  const handleViewAllNotifications = () => {
    message.info("Notifications center coming soon.");
  };

  const showLoading =
    isAuthLoading || isLoading || (isFetching && rawComplaints.length === 0);

  return (
    <>
      <DashboardWelcomeHeader displayName={displayName} />

      <ComplaintStatsRow stats={stats} />

      <Row
        gutter={[18, 20]}
        align="top"
        style={{ marginTop: 26 }}
      >
        <Col xs={24} lg={17} xl={18}>
          <RecentComplaintsSection
            complaints={complaints}
            isLoading={showLoading}
            isError={isError}
            errorMessage={isError ? formatQueryError(error) : undefined}
            onRetry={() => refetch()}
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

      <ComplaintDetailsModal
        complaint={selectedComplaint}
        open={selectedComplaint !== null}
        onClose={handleCloseModal}
      />
    </>
  );
}
