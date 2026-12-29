"use client";

import { useTheme } from "next-themes";
import {
  BadgeCheck,
  BookOpen,
  Building2,
  CalendarRange,
  ChevronDown,
  ChevronRight,
  Flag,
  FolderOpen,
  Globe2,
  GraduationCap,
  History,
  Home,
  Inbox,
  KeyRound,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  MoreHorizontal,
  Scale,
  Search,
  Send,
  ShieldAlert,
  Sun,
  Upload,
  UserCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { NoteKoiLogo } from "@/components/notekoi-logo";
import { useLogout, useMe } from "@/features/auth/hooks/use-auth";
import { NotificationPopover } from "@/features/notifications/components/notification-popover";
import { cn } from "@/lib/utils";
import { useFixedSemesters } from "@/features/academic/hooks";

const AUTH_ROUTES = ["/login", "/register", "/verify-email", "/forgot-password", "/reset-password"];

function initials(name: string) {
  return name.trim().charAt(0).toUpperCase() || "U";
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const me = useMe();
  const semesters = useFixedSemesters(Boolean(me.data));
  const logout = useLogout();
  const { resolvedTheme, setTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [semestersExpanded, setSemestersExpanded] = useState(false);
  const [themeReady, setThemeReady] = useState(false);
  const [search, setSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setThemeReady(true), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setProfileOpen(false);
        return;
      }
      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditableTarget(event.target)
      ) {
        if (searchInputRef.current) {
          event.preventDefault();
          searchInputRef.current.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isAuthPage = AUTH_ROUTES.some((route) => pathname === route);
  if (isAuthPage) {
    return (
      <main className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[var(--canvas)] px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 flex items-center justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-[var(--radius-control)] px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-fill)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]"
            aria-label="NoteKoi home"
          >
            <NoteKoiLogo className="size-8" />
            <span className="text-[20px] font-bold leading-none tracking-tight text-[var(--text-1)]">NoteKoi</span>
          </Link>
        </div>
        {children}
      </main>
    );
  }

  const user = me.data;

  /* Guest top-bar layout (no app sidebar) */
  if (!user) {
    return (
      <div className="guest-shell">
        <header className="guest-topbar">
          <div className="guest-topbar-inner">
            <Link href="/" className="inline-flex items-center gap-2.5 rounded-[var(--radius-control)] px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-fill)]" aria-label="NoteKoi home">
              <NoteKoiLogo className="size-7" />
              <span className="text-[18px] font-bold leading-none tracking-tight text-[var(--text-1)]">NoteKoi</span>
            </Link>
            <nav className="guest-nav" aria-label="Public navigation">
              <Link href="/search" className={cn("guest-nav-link", (pathname === "/search" || pathname.startsWith("/courses")) && "active")}>
                Browse
              </Link>
              <Link href="/help" className={cn("guest-nav-link", pathname === "/help" && "active")}>
                Help
              </Link>
              <button
                type="button"
                className="topbar-icon-button theme-toggle"
                aria-label="Toggle dark mode"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              >
                {themeReady && resolvedTheme === "dark" ? <Sun /> : <Moon />}
              </button>
              <Link href="/login" className="guest-signin-link">
                Sign in
              </Link>
            </nav>
          </div>
        </header>
        <main className="guest-main">
          <div className="guest-content">{children}</div>
        </main>
      </div>
    );
  }

  const profile = user.profile;
  const isPlatformAdmin = user.roles.some((role) => role.role === "PLATFORM_ADMIN");
  const isSubAdmin = user.roles.some((role) => role.role === "SUB_ADMIN");
  const isCr = user.roles.some((role) => role.role === "CR" || role.role === "CO_CR");
  const department =
    profile?.kind === "student"
      ? profile.department.name
      : profile?.kind === "teacher"
        ? profile.departments.map((item) => item.name).join(", ")
        : "";
  const session = profile?.kind === "student" ? profile.session.name : "";
  const sessionLabel = session.startsWith(`${department}, `)
    ? session.slice(department.length + 2)
    : session.startsWith(`${department} `)
      ? session.slice(department.length + 1)
      : session;
  const roleShort = isPlatformAdmin
    ? "Platform Admin"
    : isSubAdmin
      ? "Sub Admin"
      : isCr
        ? "CR"
        : user.type === "TEACHER"
          ? "Teacher"
          : "Student";
  const profileCaption = isPlatformAdmin ? "Platform Admin" : [roleShort, [department, sessionLabel].filter(Boolean).join(" ")].filter(Boolean).join(", ");

  const mobileTitle =
    pathname === "/profile"
      ? "Profile"
      : pathname === "/help"
        ? "Help"
        : pathname === "/search"
          ? "Search"
          : isPlatformAdmin
            ? pathname === "/dashboard"
              ? "Dashboard"
              : pathname.startsWith("/admin/colleges")
                ? "Colleges"
                : pathname.startsWith("/admin/sessions")
                  ? "Sessions"
                  : pathname.startsWith("/admin/departments")
                    ? "Departments"
                    : pathname.startsWith("/admin/courses")
                      ? "Courses"
                      : pathname.startsWith("/admin/sub-admins")
                        ? "Sub Admins"
                        : pathname.startsWith("/admin/audit-log")
                          ? "Audit log"
                          : pathname.startsWith("/admin/governance")
                            ? "Governance"
                            : "Dashboard"
            : isSubAdmin
              ? pathname === "/dashboard"
                ? "Dashboard"
                : pathname === "/teachers"
                  ? "Teachers"
                  : pathname === "/cr-co-cr"
                    ? "CR and Co-CR"
                    : pathname === "/reports"
                      ? "Reports"
                      : pathname === "/platform-files"
                        ? "Platform files"
                        : pathname === "/my-files"
                          ? "My files"
                          : pathname === "/published"
                            ? "Published"
                            : "NoteKoi"
              : pathname === "/dashboard"
                ? "Dashboard"
                : pathname === "/my-files"
                  ? "My files"
                  : pathname === "/published"
                    ? "Published"
                    : pathname === "/platform-files"
                      ? "Platform files"
                      : pathname === "/students"
                        ? "Students"
                        : pathname === "/review-queue"
                          ? "Review queue"
                          : pathname.startsWith("/courses") || pathname.startsWith("/semesters")
                            ? "Semesters"
                            : "NoteKoi";

  const onLogout = async () => {
    try {
      await logout.mutateAsync();
      await queryClient.invalidateQueries();
      toast.success("Signed out");
      router.push("/login");
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  };

  const renderSemesterToggle = (onClickNav?: () => void) => (
    <div className="shell-semester-block">
      <div className="shell-semester-head">
        <Link
          href={semesters.data?.[0] ? `/semesters/${semesters.data[0].id}` : "/semesters"}
          className={cn("shell-nav-item flex-1", pathname.startsWith("/semesters") && "active")}
          title="Semesters"
          onClick={onClickNav}
        >
          <LayoutGrid />
          <span className="nav-label">Semesters</span>
        </Link>
        <button
          type="button"
          className="shell-collapse-btn"
          aria-expanded={semestersExpanded}
          aria-label={semestersExpanded ? "Collapse semesters" : "Expand semesters"}
          onClick={(e) => {
            e.stopPropagation();
            setSemestersExpanded((prev) => !prev);
          }}
        >
          {semestersExpanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
        </button>
      </div>
      {semestersExpanded && semesters.data?.length ? (
        <div className="shell-semester-list">
          {semesters.data.map((semester) => (
            <Link
              key={semester.id}
              href={`/semesters/${semester.id}`}
              className={cn("semester-link", pathname === `/semesters/${semester.id}` && "active")}
              onClick={onClickNav}
            >
              {semester.name}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );

  const renderSidebar = (inDrawer = false) => {
    const closeDrawer = inDrawer ? () => setDrawerOpen(false) : undefined;
    return (
      <div className="flex h-full flex-col px-3 py-4">
        <Link href="/dashboard" className="shell-brand flex h-[44px] items-center gap-2.5 px-2.5 pb-4" aria-label="NoteKoi home" onClick={closeDrawer}>
          <NoteKoiLogo className="size-7" />
          <span className="nav-label text-[18px] font-bold leading-none text-[var(--text-1)]">NoteKoi</span>
        </Link>

        <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto" aria-label="Main navigation">
          {isPlatformAdmin ? (
            <>
              <div className="shell-nav-group">Study</div>
              <Link href="/dashboard" className={cn("shell-nav-item", pathname === "/dashboard" && "active")} title="Dashboard" onClick={closeDrawer}>
                <Home /><span className="nav-label">Dashboard</span>
              </Link>
              <Link href="/search" className={cn("shell-nav-item", pathname === "/search" && "active")} title="Search" onClick={closeDrawer}>
                <Search /><span className="nav-label">Search</span>
              </Link>

              <div className="shell-nav-group">Manage</div>
              <Link href="/admin/colleges" className={cn("shell-nav-item", pathname.startsWith("/admin/colleges") && "active")} title="Colleges" onClick={closeDrawer}>
                <Building2 /><span className="nav-label">Colleges</span>
              </Link>
              <Link href="/admin/departments" className={cn("shell-nav-item", pathname.startsWith("/admin/departments") && "active")} title="Departments" onClick={closeDrawer}>
                <LayoutGrid /><span className="nav-label">Departments</span>
              </Link>
              <Link href="/admin/sessions" className={cn("shell-nav-item", pathname === "/admin/sessions" && "active")} title="Sessions" onClick={closeDrawer}>
                <CalendarRange /><span className="nav-label">Sessions</span>
              </Link>
              <Link href="/admin/courses" className={cn("shell-nav-item", pathname.startsWith("/admin/courses") && "active")} title="Courses" onClick={closeDrawer}>
                <BookOpen /><span className="nav-label">Courses</span>
              </Link>
              <Link href="/admin/sub-admins" className={cn("shell-nav-item", pathname.startsWith("/admin/sub-admins") && "active")} title="Sub Admins" onClick={closeDrawer}>
                <UserCog /><span className="nav-label">Sub Admins</span>
              </Link>
              <Link href="/admin/audit-log" className={cn("shell-nav-item", pathname.startsWith("/admin/audit-log") && "active")} title="Audit log" onClick={closeDrawer}>
                <History /><span className="nav-label">Audit log</span>
              </Link>
              <Link href="/admin/governance" className={cn("shell-nav-item", pathname === "/admin/governance" && "active")} title="Governance" onClick={closeDrawer}>
                <Scale /><span className="nav-label">Governance</span>
              </Link>
            </>
          ) : isSubAdmin ? (
            <>
              <div className="shell-nav-group">Study</div>
              <Link href="/dashboard" className={cn("shell-nav-item", pathname === "/dashboard" && "active")} title="Dashboard" onClick={closeDrawer}>
                <Home /><span className="nav-label">Dashboard</span>
              </Link>
              <Link href="/search" className={cn("shell-nav-item", pathname === "/search" && "active")} title="Search" onClick={closeDrawer}>
                <Search /><span className="nav-label">Search</span>
              </Link>
              <Link href="/my-files" className={cn("shell-nav-item", pathname === "/my-files" && "active")} title="My files" onClick={closeDrawer}>
                <FolderOpen /><span className="nav-label">My files</span>
              </Link>
              <Link href="/published" className={cn("shell-nav-item", pathname === "/published" && "active")} title="Published" onClick={closeDrawer}>
                <Send /><span className="nav-label">Published</span>
              </Link>
              <Link href="/platform-files" className={cn("shell-nav-item", pathname === "/platform-files" && "active")} title="Platform files" onClick={closeDrawer}>
                <Globe2 /><span className="nav-label">Platform files</span>
              </Link>

              <div className="shell-nav-group">Manage</div>
              <Link href="/teachers" className={cn("shell-nav-item", pathname === "/teachers" && "active")} title="Teachers" onClick={closeDrawer}>
                <GraduationCap /><span className="nav-label">Teachers</span>
              </Link>
              <Link href="/cr-co-cr" className={cn("shell-nav-item", pathname === "/cr-co-cr" && "active")} title="CR and Co-CR" onClick={closeDrawer}>
                <UserCheck /><span className="nav-label">CR and Co-CR</span>
              </Link>
              <Link href="/reports" className={cn("shell-nav-item", pathname === "/reports" && "active")} title="Reports" onClick={closeDrawer}>
                <Flag /><span className="nav-label">Reports</span>
              </Link>
              <Link href="/admin/verifications" className={cn("shell-nav-item", pathname === "/admin/verifications" && "active")} title="Verifications" onClick={closeDrawer}>
                <BadgeCheck /><span className="nav-label">Verifications</span>
              </Link>
              <Link href="/admin/roles" className={cn("shell-nav-item", pathname === "/admin/roles" && "active")} title="Roles" onClick={closeDrawer}>
                <KeyRound /><span className="nav-label">Roles</span>
              </Link>
              <Link href="/admin/moderation" className={cn("shell-nav-item", pathname === "/admin/moderation" && "active")} title="Moderation" onClick={closeDrawer}>
                <ShieldAlert /><span className="nav-label">Moderation</span>
              </Link>
              <Link href="/admin/governance" className={cn("shell-nav-item", pathname === "/admin/governance" && "active")} title="Governance" onClick={closeDrawer}>
                <Scale /><span className="nav-label">Governance</span>
              </Link>
            </>
          ) : user.type === "TEACHER" ? (
            <>
              <div className="shell-nav-group">Study</div>
              <Link href="/dashboard" className={cn("shell-nav-item", pathname === "/dashboard" && "active")} title="Dashboard" onClick={closeDrawer}>
                <Home /><span className="nav-label">Dashboard</span>
              </Link>
              <Link href="/search" className={cn("shell-nav-item", pathname === "/search" && "active")} title="Search" onClick={closeDrawer}>
                <Search /><span className="nav-label">Search</span>
              </Link>
              {renderSemesterToggle(closeDrawer)}
              <Link href="/my-files" className={cn("shell-nav-item", pathname === "/my-files" && "active")} title="My files" onClick={closeDrawer}>
                <FolderOpen /><span className="nav-label">My files</span>
              </Link>
              <Link href="/published" className={cn("shell-nav-item", pathname === "/published" && "active")} title="Published" onClick={closeDrawer}>
                <Send /><span className="nav-label">Published</span>
              </Link>
              <Link href="/platform-files" className={cn("shell-nav-item", pathname === "/platform-files" && "active")} title="Platform files" onClick={closeDrawer}>
                <Globe2 /><span className="nav-label">Platform files</span>
              </Link>

              {isCr ? (
                <>
                  <div className="shell-nav-group">Moderate</div>
                  <Link href="/review-queue" className={cn("shell-nav-item", pathname === "/review-queue" && "active")} title="Review queue" onClick={closeDrawer}>
                    <Inbox /><span className="nav-label">Review queue</span>
                  </Link>
                  <Link href="/admin/moderation" className={cn("shell-nav-item", pathname === "/admin/moderation" && "active")} title="Moderation" onClick={closeDrawer}>
                    <ShieldAlert /><span className="nav-label">Moderation</span>
                  </Link>
                  <Link href="/admin/verifications" className={cn("shell-nav-item", pathname === "/admin/verifications" && "active")} title="Verifications" onClick={closeDrawer}>
                    <BadgeCheck /><span className="nav-label">Verifications</span>
                  </Link>
                  <Link href="/admin/governance" className={cn("shell-nav-item", pathname === "/admin/governance" && "active")} title="Governance" onClick={closeDrawer}>
                    <Scale /><span className="nav-label">Governance</span>
                  </Link>
                </>
              ) : null}
            </>
          ) : (
            <>
              <div className="shell-nav-group">Study</div>
              <Link href="/dashboard" className={cn("shell-nav-item", pathname === "/dashboard" && "active")} title="Dashboard" onClick={closeDrawer}>
                <Home /><span className="nav-label">Dashboard</span>
              </Link>
              <Link href="/search" className={cn("shell-nav-item", pathname === "/search" && "active")} title="Search" onClick={closeDrawer}>
                <Search /><span className="nav-label">Search</span>
              </Link>
              {renderSemesterToggle(closeDrawer)}
              <Link href="/colleges" className={cn("shell-nav-item", pathname.startsWith("/colleges") && "active")} title="Other departments and colleges" onClick={closeDrawer}>
                <Globe2 /><span className="nav-label">Other departments and colleges</span>
              </Link>
              <Link href="/my-uploads" className={cn("shell-nav-item", pathname === "/my-uploads" && "active")} title="My uploads" onClick={closeDrawer}>
                <Upload /><span className="nav-label">My uploads</span>
              </Link>

              {isCr ? (
                <>
                  <div className="shell-nav-group">Moderate</div>
                  <Link href="/review-queue" className={cn("shell-nav-item", pathname === "/review-queue" && "active")} title="Review queue" onClick={closeDrawer}>
                    <Inbox /><span className="nav-label">Review queue</span>
                  </Link>
                  <Link href="/admin/moderation" className={cn("shell-nav-item", pathname === "/admin/moderation" && "active")} title="Moderation" onClick={closeDrawer}>
                    <ShieldAlert /><span className="nav-label">Moderation</span>
                  </Link>
                  <Link href="/admin/verifications" className={cn("shell-nav-item", pathname === "/admin/verifications" && "active")} title="Verifications" onClick={closeDrawer}>
                    <BadgeCheck /><span className="nav-label">Verifications</span>
                  </Link>
                  <Link href="/students" className={cn("shell-nav-item", pathname === "/students" && "active")} title="Students" onClick={closeDrawer}>
                    <Users /><span className="nav-label">Students</span>
                  </Link>
                  <Link href="/admin/governance" className={cn("shell-nav-item", pathname === "/admin/governance" && "active")} title="Governance" onClick={closeDrawer}>
                    <Scale /><span className="nav-label">Governance</span>
                  </Link>
                </>
              ) : user.type === "STUDENT" ? (
                <Link href="/students" className={cn("shell-nav-item", pathname === "/students" && "active")} title="Students" onClick={closeDrawer}>
                  <Users /><span className="nav-label">Students</span>
                </Link>
              ) : null}
            </>
          )}
        </nav>

        <div className="relative border-t border-[var(--line)] pt-3">
          {profileOpen ? (
            <div className="profile-popup">
              <Link href="/profile" onClick={() => { setProfileOpen(false); setDrawerOpen(false); }}>Profile and settings</Link>
              <Link href="/help" onClick={() => { setProfileOpen(false); setDrawerOpen(false); }}>Help</Link>
              <div className="my-1 border-t border-[var(--line)]" />
              <button type="button" className="text-[var(--rose)]" onClick={() => void onLogout()}>
                <LogOut className="mr-2 size-4" aria-hidden="true" />
                Log out
              </button>
            </div>
          ) : null}
          <button type="button" className="profile-row" aria-expanded={profileOpen} onClick={() => setProfileOpen((value) => !value)}>
            <span className="profile-avatar">{initials(user.name)}</span>
            <span className="nav-label min-w-0 flex-1 text-left">
              <span className="block truncate text-[13px] font-semibold text-[var(--text-1)]">{user.name}</span>
              <span className="block truncate text-[12px] text-[var(--text-3)]">{profileCaption}</span>
            </span>
            <ChevronDown className="nav-label size-4 shrink-0 text-[var(--text-3)]" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="app-shell">
      <aside className="app-sidebar">{renderSidebar(false)}</aside>

      {drawerOpen ? (
        <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Full navigation">
          <button type="button" aria-label="Close menu" className="drawer-backdrop" onClick={() => setDrawerOpen(false)} />
          <aside className="drawer-panel">
            {renderSidebar(true)}
            <button type="button" className="drawer-close" aria-label="Close menu" onClick={() => setDrawerOpen(false)}><X /></button>
          </aside>
        </div>
      ) : null}

      <header className="app-topbar">
        <button type="button" className="mobile-menu-button" aria-label="Open menu" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)}><Menu /></button>
        <form
          className="relative min-w-0 flex-1"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            const query = search.trim();
            if (query) router.push(`/search?q=${encodeURIComponent(query)}`);
          }}
        >
          <Search className="global-search-icon" aria-hidden="true" />
          <input
            ref={searchInputRef}
            className="global-search"
            aria-label="Search resources"
            placeholder="Search resources"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <kbd className="global-search-hint" aria-hidden="true">/</kbd>
        </form>
        <span className="topbar-spacer" />
        <button type="button" className="topbar-icon-button theme-toggle" aria-label="Toggle dark mode" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
          {themeReady && resolvedTheme === "dark" ? <Sun /> : <Moon />}
        </button>
        <NotificationPopover key={pathname} />
        <div className="mobile-page-title">{mobileTitle}</div>
      </header>

      <main className="app-main">
        <div className="app-content">{children}</div>
      </main>

      <nav className="mobile-tabs" aria-label="Mobile navigation">
        {isPlatformAdmin ? (
          <>
            <Link href="/dashboard" className={pathname === "/dashboard" ? "active" : ""}><Home />Home</Link>
            <Link href="/admin/colleges" className={pathname.startsWith("/admin/colleges") ? "active" : ""}><Building2 />Colleges</Link>
            <Link href="/admin/courses" className={pathname.startsWith("/admin/courses") ? "active" : ""}><BookOpen />Courses</Link>
            <Link href="/admin/sub-admins" className={pathname.startsWith("/admin/sub-admins") ? "active" : ""}><UserCog />Admins</Link>
          </>
        ) : isSubAdmin ? (
          <>
            <Link href="/dashboard" className={pathname === "/dashboard" ? "active" : ""}><Home />Home</Link>
            <Link href="/teachers" className={pathname === "/teachers" ? "active" : ""}><GraduationCap />Teachers</Link>
            <Link href="/cr-co-cr" className={pathname === "/cr-co-cr" ? "active" : ""}><UserCheck />CRs</Link>
            <Link href="/reports" className={pathname === "/reports" ? "active" : ""}><Flag />Reports</Link>
          </>
        ) : user.type === "TEACHER" ? (
          <>
            <Link href="/dashboard" className={pathname === "/dashboard" ? "active" : ""}><Home />Home</Link>
            <Link href="/my-files" className={pathname === "/my-files" ? "active" : ""}><FolderOpen />Files</Link>
            <Link href={semesters.data?.[0] ? `/semesters/${semesters.data[0].id}` : "/semesters"} className={pathname.startsWith("/semesters") ? "active" : ""}><LayoutGrid />Semesters</Link>
            {isCr ? (
              <Link href="/review-queue" className={pathname === "/review-queue" ? "active" : ""}><Inbox />Queue</Link>
            ) : (
              <Link href="/published" className={pathname === "/published" ? "active" : ""}><Send />Published</Link>
            )}
          </>
        ) : (
          <>
            <Link href="/dashboard" className={pathname === "/dashboard" ? "active" : ""}><Home />Home</Link>
            <Link href={semesters.data?.[0] ? `/semesters/${semesters.data[0].id}` : "/semesters"} className={pathname.startsWith("/semesters") || pathname.startsWith("/courses") ? "active" : ""}><LayoutGrid />Semesters</Link>
            <Link href="/search" className={pathname === "/search" ? "active" : ""}><Search />Search</Link>
            {isCr ? (
              <Link href="/review-queue" className={pathname === "/review-queue" ? "active" : ""}><Inbox />Queue</Link>
            ) : (
              <Link href="/my-uploads" className={pathname === "/my-uploads" ? "active" : ""}><Upload />Uploads</Link>
            )}
          </>
        )}
        <button type="button" onClick={() => setDrawerOpen(true)} aria-expanded={drawerOpen} aria-label="More navigation items">
          <MoreHorizontal />More
        </button>
      </nav>
    </div>
  );
}
