"use client";

import { memo, type ReactNode } from "react";
import { Card } from "antd";
import { useAppTheme } from "@/theme";

interface ComplaintFormPanelSlotProps {
  /**
   * Sideways slot reserved for the upcoming Ant Design Form.
   * Deliberately kept unbuilt until the form schema and UI are wired in.
   */
  children?: ReactNode;
}

export const ComplaintFormPanelSlot = memo(function ComplaintFormPanelSlot({
  children,
}: ComplaintFormPanelSlotProps) {
  const { tokens } = useAppTheme();

  return (
    <section
      aria-label="Complaint form panel"
      style={{ height: "100%", width: "100%" }}
    >
      <Card
        style={{
          height: "100%",
          minHeight: 520,
          borderColor: tokens.borderDashboardCard,
          background: tokens.colorBgContainer,
          boxShadow: tokens.shadowDashboardCard,
        }}
        styles={{
          body: {
            height: "100%",
            padding: 20,
          },
        }}
      >
        {children}
      </Card>
    </section>
  );
});

