import type { PropsWithChildren } from "react";
import { DashboardShell } from "@/features/dashboard/components/DashboardShell";

export default function DashboardLayout({ children }: PropsWithChildren) {
  return <DashboardShell>{children}</DashboardShell>;
}
