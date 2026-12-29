"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Building2,
  Flag,
  FolderOpen,
  Inbox,
  LayoutGrid,
  Plus,
  Send,
  ShieldAlert,
  Upload,
  UserCog,
} from "lucide-react";
import { RequireAuth } from "@/components/auth-guard";
import { StatePanel } from "@/components/state-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMe } from "@/features/auth/hooks/use-auth";
import { useOpenEscalationTotal, usePendingReportTotal } from "@/features/governance/hooks";

function QuickRow({
  href,
  title,
  description,
  icon: Icon,
  count,
}: {
  href: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}) {
  return (
    <Link
      href={href}
      className="group flex min-h-14 items-center gap-3 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface-1)] px-4 py-3 shadow-[var(--shadow-resting)] transition-[background-color,border-color] duration-[var(--dur-micro)] hover:border-[var(--line-strong)] hover:bg-[var(--surface-2)]"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-control)] bg-[var(--surface-2)] text-[var(--text-2)]">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-[var(--text-1)]">{title}</span>
        <span className="block truncate text-[13px] text-[var(--text-3)]">{description}</span>
      </span>
      {count !== undefined && count > 0 ? (
        <Badge variant="warning" className="tnum shrink-0">
          {count} pending
        </Badge>
      ) : null}
      <ArrowRight className="size-4 shrink-0 text-[var(--text-3)] transition-transform duration-[var(--dur-micro)] group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

function DashboardContent() {
  const me = useMe();
  const user = me.data;
  if (!user) return null;

  const profile = user.profile;
  const college = profile?.kind === "student" ? profile.college.name : profile?.kind === "teacher" ? profile.college.name : "";
  const department =
    profile?.kind === "student"
      ? profile.department.name
      : profile?.kind === "teacher"
        ? profile.departments.map((item) => item.name).join(", ")
        : "";
  const session = profile?.kind === "student" ? profile.session.name : "";
  const isPlatformAdmin = user.roles.some((role) => role.role === "PLATFORM_ADMIN");
  const isSubAdmin = user.roles.some((role) => role.role === "SUB_ADMIN");
  const isCr = user.roles.some((role) => role.role === "CR" || role.role === "CO_CR");
  const roleLabel = isPlatformAdmin
    ? "Platform Admin"
    : isSubAdmin
      ? "Sub Admin"
      : isCr
        ? ["CR", department, session].filter(Boolean).join(", ")
        : user.type === "TEACHER"
          ? "Teacher"
          : "Student";

  if (isPlatformAdmin) {
    return (
      <div className="mx-auto flex max-w-[var(--container-list)] flex-col gap-6">
        <header className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-[32px] font-medium leading-[40px] tracking-[-0.015em] text-[var(--text-1)]">
              Welcome back, {user.name}
            </h1>
            <Badge variant="outline">{roleLabel}</Badge>
          </div>
          <p className="text-[15px] text-[var(--text-2)]">
            Manage colleges, academic catalogs, and administrator access across NoteKoi.
          </p>
        </header>
        <section className="flex flex-col gap-2.5" aria-label="Platform administration">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-3)]">Administration</h2>
          <QuickRow href="/admin/colleges" title="Colleges" description="Create and manage participating colleges." icon={Building2} />
          <QuickRow href="/admin/courses" title="Courses" description="Maintain the semester course catalog." icon={BookOpen} />
          <QuickRow href="/admin/sub-admins" title="Sub Admins" description="Appoint administrators for each college." icon={UserCog} />
        </section>
      </div>
    );
  }

  if (isSubAdmin && profile?.kind === "teacher") {
    return <SubAdminDashboard name={user.name} college={profile.college.name} />;
  }

  if (user.type === "TEACHER" && profile?.kind === "teacher") {
    return (
      <div className="mx-auto flex max-w-[var(--container-list)] flex-col gap-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-[32px] font-medium leading-[40px] tracking-[-0.015em] text-[var(--text-1)]">
                Welcome back, {user.name}
              </h1>
              <Badge variant="outline">{isCr ? "Teacher, CR" : "Teacher"}</Badge>
            </div>
            <p className="text-[15px] text-[var(--text-2)]">
              {[college, department].filter(Boolean).join(" — ")}
            </p>
          </div>
          <Button asChild className="shrink-0">
            <Link href="/my-files">
              <Plus className="size-4" aria-hidden="true" />
              Upload a file
            </Link>
          </Button>
        </header>
        <section className="flex flex-col gap-2.5" aria-label="Teaching workspace">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-3)]">Continue</h2>
          <QuickRow href="/my-files" title="My files" description="Draft and organize course files and batch permissions." icon={FolderOpen} />
          <QuickRow href="/published" title="Published" description="Review files shared with batches or everyone." icon={Send} />
          {isCr ? (
            <QuickRow href="/review-queue" title="Review queue" description="Check resources submitted for your assigned batch." icon={Inbox} />
          ) : null}
        </section>
      </div>
    );
  }

  /* Student / CR / Co-CR Dashboard — no duplicate 6-tile shortcut grid */
  return (
    <div className="mx-auto flex max-w-[var(--container-list)] flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-[32px] font-medium leading-[40px] tracking-[-0.015em] text-[var(--text-1)]">
              Welcome back, {user.name}
            </h1>
            <Badge variant="outline">{roleLabel}</Badge>
          </div>
          <p className="text-[15px] text-[var(--text-2)]">
            {college || "Your course library, organized by semester and course."}
          </p>
        </div>
        <Button asChild className="shrink-0">
          <Link href="/upload">
            <Plus className="size-4" aria-hidden="true" />
            Upload a file
          </Link>
        </Button>
      </header>

      {isCr ? (
        <section className="flex flex-col gap-2.5" aria-label="Needs your review">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-3)]">
            Needs your review
          </h2>
          <QuickRow
            href="/review-queue"
            title="Review queue"
            description="Approve or return student uploads for your batch."
            icon={Inbox}
          />
          <QuickRow
            href="/admin/verifications"
            title="Student verifications"
            description="Verify classmates waiting for batch access."
            icon={BadgeCheck}
          />
          <QuickRow
            href="/admin/moderation"
            title="Moderation"
            description="Review flagged uploads and escalations."
            icon={ShieldAlert}
          />
        </section>
      ) : null}

      <section className="flex flex-col gap-2.5" aria-label="Continue">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-3)]">Continue</h2>
        <QuickRow href="/semesters" title="Semesters" description="Open notes organized by semester and course." icon={LayoutGrid} />
        <QuickRow href="/my-uploads" title="My uploads" description="Track approved, in-review, and returned files." icon={Upload} />
      </section>
    </div>
  );
}

function SubAdminDashboard({ name, college }: { name: string; college: string }) {
  const reports = usePendingReportTotal();
  const escalations = useOpenEscalationTotal();
  const pendingCount =
    reports.data !== undefined && escalations.data !== undefined ? reports.data + escalations.data : undefined;

  return (
    <div className="mx-auto flex max-w-[var(--container-list)] flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-[32px] font-medium leading-[40px] tracking-[-0.015em] text-[var(--text-1)]">
            Welcome back, {name}
          </h1>
          <Badge variant="outline">Sub Admin</Badge>
        </div>
        <p className="text-[15px] text-[var(--text-2)]">{college}</p>
      </header>

      <section className="flex flex-col gap-2.5" aria-label="Needs your attention">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-3)]">
          Needs your review
        </h2>
        {pendingCount === 0 ? (
          <StatePanel
            variant="queue"
            title="No pending reports or escalations"
            description="You are caught up for your college."
            action={
              <Button asChild variant="outline">
                <Link href="/reports">Open reports</Link>
              </Button>
            }
          />
        ) : (
          <QuickRow
            href="/reports"
            title="Reports and escalations"
            description="Review flagged resources and escalations for your college."
            icon={Flag}
            count={pendingCount}
          />
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
