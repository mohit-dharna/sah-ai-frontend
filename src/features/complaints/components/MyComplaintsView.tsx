"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PlusOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  Empty,
  Flex,
  Grid,
  Input,
  Pagination,
  Skeleton,
  Typography,
  type BreadcrumbProps,
  type PaginationProps,
} from "antd";
import { useAuth } from "@/features/auth/useAuth";
import { ComplaintCard } from "@/features/dashboard/components/ComplaintCard";
import type { ComplaintItem as DashboardComplaintItem } from "@/features/dashboard/types";
import { useAppTheme } from "@/theme";
import { useGetComplaintsQuery } from "../complaintsApi";
import type { ComplaintListItem, ComplaintStatus } from "../types";
import { mapComplaintToCardItem } from "../utils";
import { ComplaintDetailsModal } from "./ComplaintDetailsModal";

const { Title, Paragraph, Text } = Typography;
const { useBreakpoint } = Grid;

const PAGE_SIZE = 10;

type ComplaintFilterKey = "ALL" | "IN_PROGRESS" | "RESOLVED";

interface FilterOption {
  key: ComplaintFilterKey;
  label: string;
  apiStatus?: ComplaintStatus;
}

const FILTER_OPTIONS: readonly FilterOption[] = [
  { key: "ALL", label: "All" },
  { key: "IN_PROGRESS", label: "In Progress", apiStatus: "IN_PROGRESS" },
  { key: "RESOLVED", label: "Resolved", apiStatus: "RESOLVED" },
] as const;

function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}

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

export function MyComplaintsView() {
  const { tokens } = useAppTheme();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { accessToken, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [activeFilter, setActiveFilter] = useState<ComplaintFilterKey>("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [selectedComplaint, setSelectedComplaint] =
    useState<ComplaintListItem | null>(null);

  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);

  const selectedFilterOption = FILTER_OPTIONS.find(
    (option) => option.key === activeFilter,
  );

  const shouldSkip = !isAuthenticated || !accessToken;

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetComplaintsQuery(
      {
        accessToken: accessToken ?? "",
        params: {
          page,
          limit: PAGE_SIZE,
          status: selectedFilterOption?.apiStatus,
          search: debouncedSearch || undefined,
        },
      },
      { skip: shouldSkip },
    );

  const rawComplaints = useMemo(() => data?.data ?? [], [data?.data]);
  const totalComplaints = data?.meta?.total ?? data?.total ?? rawComplaints.length;
  const currentLimit = data?.meta?.limit ?? data?.limit ?? PAGE_SIZE;

  const complaintsById = useMemo(() => {
    const map = new Map<string, ComplaintListItem>();
    for (const item of rawComplaints) {
      map.set(item.id, item);
    }
    return map;
  }, [rawComplaints]);

  const cardItems = useMemo(
    () => rawComplaints.map(mapComplaintToCardItem),
    [rawComplaints],
  );

  const filterCounts = useMemo<Partial<Record<ComplaintFilterKey, number>>>(
    () => ({
      ALL: data?.counts?.all ?? (activeFilter === "ALL" ? totalComplaints : undefined),
      IN_PROGRESS:
        data?.counts?.inProgress ??
        (activeFilter === "IN_PROGRESS" ? totalComplaints : undefined),
      RESOLVED:
        data?.counts?.resolved ??
        (activeFilter === "RESOLVED" ? totalComplaints : undefined),
    }),
    [activeFilter, data?.counts, totalComplaints],
  );

  const breadcrumbItems = useMemo<BreadcrumbProps["items"]>(
    () => [
      { title: <Link href="/dashboard">Dashboard</Link> },
      { title: "My Complaints" },
    ],
    [],
  );

  const handleFilterChange = useCallback((nextFilter: ComplaintFilterKey) => {
    setActiveFilter(nextFilter);
    setPage(1);
  }, []);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchInput(e.target.value);
      setPage(1);
    },
    [],
  );

  const handlePageChange = useCallback((nextPage: number) => {
    setPage(nextPage);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const handleViewComplaint = useCallback(
    (cardItem: DashboardComplaintItem) => {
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

  const totalPages = Math.max(1, Math.ceil(totalComplaints / currentLimit));
  const paginationItemRender = useCallback<
    NonNullable<PaginationProps["itemRender"]>
  >(
    (_, type, originalElement) => {
      if (type === "prev") {
        const isDisabled = page <= 1;
        return (
          <span
            className="rounded-lg inline-flex items-center justify-center px-3"
            style={{
              height: 32,
              border: `1px solid ${tokens.borderCard}`,
              color: isDisabled ? tokens.textMuted : tokens.colorTextBase,
              background: tokens.colorBgContainer,
              opacity: isDisabled ? 0.55 : 1,
              fontSize: 13,
              lineHeight: "30px",
              display: "inline-flex",
            }}
          >
            &lsaquo; Previous
          </span>
        );
      }
      if (type === "next") {
        const isDisabled = page >= totalPages;
        return (
          <span
            className="rounded-lg inline-flex items-center justify-center px-3"
            style={{
              height: 32,
              border: `1px solid ${tokens.borderCard}`,
              color: isDisabled ? tokens.textMuted : tokens.colorTextBase,
              background: tokens.colorBgContainer,
              opacity: isDisabled ? 0.55 : 1,
              fontSize: 13,
              lineHeight: "30px",
              display: "inline-flex",
            }}
          >
            Next &rsaquo;
          </span>
        );
      }
      return originalElement;
    },
    [
      page,
      tokens.borderCard,
      tokens.colorBgContainer,
      tokens.colorTextBase,
      tokens.textMuted,
      totalPages,
    ],
  );

  const showSkeleton = isAuthLoading || isLoading || (isFetching && rawComplaints.length === 0);
  const rangeStart = totalComplaints === 0 ? 0 : (page - 1) * currentLimit + 1;
  const rangeEnd = Math.min(page * currentLimit, totalComplaints);
  const isFiltered = activeFilter !== "ALL" || Boolean(debouncedSearch);

  return (
    <div style={{ width: "100%" }}>
      <header style={{ marginBottom: isMobile ? 16 : 20 }}>
        <Breadcrumb
          items={breadcrumbItems}
          separator="/"
          style={{
            fontSize: 12.5,
            marginBottom: isMobile ? 10 : 12,
          }}
        />

        <Title
          level={1}
          className="font-marcellus"
          style={{
            fontSize: isMobile ? 24 : 30,
            lineHeight: isMobile ? "30px" : "36px",
            letterSpacing: "-0.6px",
            color: tokens.colorTextBase,
            fontWeight: 400,
            margin: "0 0 6px",
          }}
        >
          My Complaints
        </Title>

        <Paragraph
          style={{
            fontSize: isMobile ? 13.5 : 15,
            lineHeight: isMobile ? "20px" : "22px",
            color: tokens.textSecondary,
            marginBottom: 0,
          }}
        >
          Track, filter, and review all complaints registered in your account.
        </Paragraph>
      </header>

      <Flex
        vertical={isMobile}
        justify="space-between"
        align={isMobile ? "stretch" : "center"}
        gap={12}
        style={{ marginBottom: 18 }}
      >
        <Flex align="center" gap={8} wrap="wrap">
          {FILTER_OPTIONS.map((option) => {
            const isActive = activeFilter === option.key;
            const count = filterCounts[option.key];
            const label =
              typeof count === "number"
                ? `${option.label} (${count})`
                : option.label;

            return (
              <Button
                key={option.key}
                type={isActive ? "primary" : "default"}
                className="rounded-full"
                onClick={() => handleFilterChange(option.key)}
                style={{
                  height: 34,
                  paddingInline: 14,
                  fontSize: 13,
                  ...(isActive
                    ? {}
                    : {
                        background: tokens.colorBgContainer,
                        borderColor: tokens.borderDashboardCard,
                        color: tokens.colorTextBase,
                      }),
                }}
              >
                {label}
              </Button>
            );
          })}
        </Flex>

        <Input
          allowClear
          value={searchInput}
          onChange={handleSearchChange}
          placeholder="Search complaints by ID, category, or keyword..."
          aria-label="Search complaints"
          prefix={<SearchOutlined style={{ color: tokens.textMuted }} />}
          className="rounded-full"
          style={{
            width: isMobile ? "100%" : 380,
            maxWidth: "100%",
            height: 38,
            background: tokens.colorBgContainer,
            borderColor: tokens.borderDashboardCard,
          }}
        />
      </Flex>

      {shouldSkip && !isAuthLoading ? (
        <Alert
          type="warning"
          showIcon
          message="Sign in required"
          description="Please sign in to view your raised complaints."
        />
      ) : isError ? (
        <Alert
          type="error"
          showIcon
          message="Could not load complaints"
          description={formatQueryError(error)}
          action={
            <Button
              size="small"
              icon={<ReloadOutlined />}
              onClick={() => refetch()}
            >
              Retry
            </Button>
          }
        />
      ) : showSkeleton ? (
        <Flex vertical gap={12}>
          {[0, 1, 2, 3].map((idx) => (
            <Card
              key={idx}
              style={{
                borderColor: tokens.borderDashboardCard,
                background: tokens.colorBgContainer,
                boxShadow: tokens.shadowDashboardCard,
              }}
              styles={{ body: { padding: "14px 16px" } }}
            >
              <Skeleton active avatar={{ shape: "square", size: 80 }} paragraph={{ rows: 2 }} />
            </Card>
          ))}
        </Flex>
      ) : cardItems.length === 0 ? (
        <Card
          style={{
            borderColor: tokens.borderDashboardCard,
            background: tokens.colorBgContainer,
            boxShadow: tokens.shadowDashboardCard,
          }}
          styles={{ body: { paddingBlock: 56, paddingInline: 24 } }}
        >
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <Flex vertical gap={6} align="center">
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: 500,
                    color: tokens.colorTextBase,
                  }}
                >
                  {isFiltered
                    ? "No matching complaints found"
                    : "No complaints raised yet"}
                </Text>
                <Text style={{ fontSize: 13, color: tokens.textMuted }}>
                  {isFiltered
                    ? "Try adjusting your status filter or search query."
                    : "Report your first civic issue to start tracking resolution updates here."}
                </Text>
              </Flex>
            }
          >
            {!isFiltered && (
              <Link href="/complaints/new">
                <Button type="primary" icon={<PlusOutlined />}>
                  Report New Complaint
                </Button>
              </Link>
            )}
          </Empty>
        </Card>
      ) : (
        <Flex
          vertical
          gap={12}
          style={{ opacity: isFetching ? 0.65 : 1, transition: "opacity 0.15s" }}
        >
          {cardItems.map((cardItem) => (
            <ComplaintCard
              key={cardItem.id}
              complaint={cardItem}
              onViewComplaint={handleViewComplaint}
            />
          ))}
        </Flex>
      )}

      {!showSkeleton && !isError && !shouldSkip && totalComplaints > 0 && (
        <Flex
          vertical={isMobile}
          align="center"
          justify="space-between"
          gap={12}
          style={{ marginTop: 22 }}
        >
          <Text style={{ fontSize: 13, color: tokens.textMuted }}>
            Showing {rangeStart}&ndash;{rangeEnd} of {totalComplaints}{" "}
            {totalComplaints === 1 ? "complaint" : "complaints"}
          </Text>

          <Pagination
            current={page}
            pageSize={currentLimit}
            total={totalComplaints}
            showSizeChanger={false}
            onChange={handlePageChange}
            itemRender={paginationItemRender}
          />
        </Flex>
      )}

      <ComplaintDetailsModal
        complaint={selectedComplaint}
        open={selectedComplaint !== null}
        onClose={handleCloseModal}
      />
    </div>
  );
}
