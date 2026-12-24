"use client";

import { Flex, Spin } from "antd";
import { useAuth } from "@/features/auth/useAuth";
import { CitizenDashboard } from "@/features/dashboard/components/CitizenDashboard";
import { resolveDashboardRole } from "@/features/dashboard/utils";

export default function DashboardPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Flex justify="center" align="center" style={{ minHeight: 360 }}>
        <Spin size="large" />
      </Flex>
    );
  }

  const role = resolveDashboardRole(user?.roles);

  switch (role) {
    // Leader and Super Admin dashboards will plug in here next.
    case "leader":
    case "super_admin":
    case "citizen":
    default:
      return <CitizenDashboard />;
  }
}
