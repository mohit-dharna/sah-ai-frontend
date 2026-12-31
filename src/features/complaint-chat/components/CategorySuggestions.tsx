"use client";

import { memo, type ReactNode } from "react";
import {
  BgColorsOutlined,
  BulbOutlined,
  CarOutlined,
  DeleteOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { Button, Flex } from "antd";
import { useAppTheme } from "@/theme";
import { COMPLAINT_CATEGORIES } from "../constants";
import type { ComplaintCategoryId, ComplaintCategoryOption } from "../types";

const CATEGORY_ICONS: Record<ComplaintCategoryId, ReactNode> = {
  roads: <CarOutlined />,
  water: <BgColorsOutlined />,
  streetlight: <BulbOutlined />,
  garbage: <DeleteOutlined />,
  electrical: <ThunderboltOutlined />,
};

interface CategorySuggestionsProps {
  onSelect: (category: ComplaintCategoryOption) => void;
}

export const CategorySuggestions = memo(function CategorySuggestions({
  onSelect,
}: CategorySuggestionsProps) {
  const { tokens } = useAppTheme();

  return (
    <Flex
      wrap="wrap"
      justify="center"
      gap={8}
      role="group"
      aria-label="Complaint categories"
    >
      {COMPLAINT_CATEGORIES.map((category) => (
        <Button
          key={category.id}
          size="small"
          shape="round"
          icon={CATEGORY_ICONS[category.id]}
          onClick={() => onSelect(category)}
          style={{
            height: 28,
            paddingInline: 12,
            fontSize: 12,
            borderColor: tokens.borderDashboardCard,
            background: tokens.colorBgContainer,
            color: tokens.colorTextBase,
          }}
        >
          {category.label}
        </Button>
      ))}
    </Flex>
  );
});
