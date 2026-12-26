import {
  BATCH_STATUS_META,
  DONATION_STATUS_META,
  ORDER_STATUS_META,
  ROLE_META,
  WASTE_CATEGORIES,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import type {
  AppRole,
  BatchStatus,
  DonationStatus,
  OrderStatus,
  WasteCategory,
} from "@/types/database";

export function WasteCategoryBadge({
  category,
  compact = false,
  className,
}: {
  category: WasteCategory;
  compact?: boolean;
  className?: string;
}) {
  const meta = WASTE_CATEGORIES[category];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        meta.badgeClass,
        className,
      )}
    >
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}

export function DonationStatusBadge({ status }: { status: DonationStatus }) {
  const meta = DONATION_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        meta.badgeClass,
      )}
    >
      {meta.label}
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        meta.badgeClass,
      )}
    >
      {meta.label}
    </span>
  );
}

export function BatchStatusBadge({ status }: { status: BatchStatus }) {
  const meta = BATCH_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        meta.badgeClass,
      )}
    >
      {meta.label}
    </span>
  );
}

export function RoleBadge({ role }: { role: AppRole }) {
  const meta = ROLE_META[role];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        meta.badgeClass,
      )}
    >
      {meta.label}
    </span>
  );
}
