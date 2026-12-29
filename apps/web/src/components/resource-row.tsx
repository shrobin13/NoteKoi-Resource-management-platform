import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ResourceRowProps {
  href: string;
  fileType: string;
  title: string;
  meta: string;
  badge?: ReactNode;
  trailing?: ReactNode;
  className?: string;
}

/**
 * Shared compact file row for search results, course browsing, and dashboards.
 * Uses a neutral file-type label (no decorative rainbow colours per type).
 */
export function ResourceRow({
  href,
  fileType,
  title,
  meta,
  badge,
  trailing,
  className,
}: ResourceRowProps) {
  return (
    <div
      className={cn(
        "group flex min-h-14 items-center gap-3 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface-1)] px-4 py-2.5 shadow-[var(--shadow-resting)] transition-[background-color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-standard)] hover:border-[var(--line-strong)] hover:bg-[var(--surface-2)]",
        className,
      )}
    >
      <span
        className="inline-flex h-7 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--surface-2)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-2)]"
        aria-hidden="true"
      >
        {fileType}
      </span>
      <Link
        href={href}
        className="min-w-0 flex-1 rounded-[var(--radius-control)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-fill)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-1)]"
      >
        <p className="truncate text-[15px] font-medium leading-5 text-[var(--text-1)] group-hover:text-[var(--primary-text)]">
          {title}
        </p>
        <p className="mt-0.5 truncate text-[13px] leading-5 text-[var(--text-3)] tnum">{meta}</p>
      </Link>
      {badge ? <div className="shrink-0">{badge}</div> : null}
      {trailing ? <div className="flex shrink-0 items-center gap-1.5">{trailing}</div> : null}
    </div>
  );
}
