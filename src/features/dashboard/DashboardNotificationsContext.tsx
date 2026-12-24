"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import type { NotificationItem } from "./types";

interface DashboardNotificationsContextValue {
  notifications: NotificationItem[];
  unreadCount: number;
  markAllAsRead: () => void;
  markAsRead: (id: string) => void;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [];

const DashboardNotificationsContext =
  createContext<DashboardNotificationsContextValue>({
    notifications: INITIAL_NOTIFICATIONS,
    unreadCount: 0,
    markAllAsRead: () => {},
    markAsRead: () => {},
  });

export function DashboardNotificationsProvider({
  children,
  initialNotifications = INITIAL_NOTIFICATIONS,
}: PropsWithChildren<{ initialNotifications?: NotificationItem[] }>) {
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications],
  );

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.some((item) => item.unread)
        ? prev.map((item) => ({ ...item, unread: false }))
        : prev,
    );
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item)),
    );
  }, []);

  const value = useMemo(
    () => ({ notifications, unreadCount, markAllAsRead, markAsRead }),
    [notifications, unreadCount, markAllAsRead, markAsRead],
  );

  return (
    <DashboardNotificationsContext.Provider value={value}>
      {children}
    </DashboardNotificationsContext.Provider>
  );
}

export function useDashboardNotifications() {
  return useContext(DashboardNotificationsContext);
}
