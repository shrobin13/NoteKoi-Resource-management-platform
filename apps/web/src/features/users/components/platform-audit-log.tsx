"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { StatePanel } from "@/components/state-panel";
import { LoadingState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest, getErrorMessage, toQueryString } from "@/lib/api";
import type { UserRoleType } from "@/features/auth/types";
import styles from "@/features/academic/components/admin-panel.module.css";

interface AuditEntry {
  id: string;
  actorId: string;
  actor: { id: string; name: string; email: string; roles: string[] };
  action: string;
  targetType: string;
  targetId: string;
  justification: string | null;
  createdAt: string;
}

interface AuditPage {
  items: AuditEntry[];
  page: number;
  total: number;
  totalPages: number;
}

export function PlatformAuditLog() {
  const [actor, setActor] = useState("");
  const [action, setAction] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const hasFilters = Boolean(actor.trim() || action.trim() || fromDate || toDate);
  const result = useQuery({
    queryKey: ["admin", "audit-logs", { actor, action, fromDate, toDate, page }],
    queryFn: async ({ signal }): Promise<AuditPage> => {
      const response = await apiRequest<AuditEntry[]>(`/admin/audit-logs${toQueryString({ actor, action, fromDate, toDate, page, pageSize: 25 })}`, { signal });
      return {
        items: response.data,
        page: Number(response.meta.page ?? page),
        total: Number(response.meta.total ?? response.data.length),
        totalPages: Number(response.meta.totalPages ?? 0),
      };
    },
  });
  const updateFilter = (setter: (value: string) => void) => (value: string) => { setter(value); setPage(1); };
  const clearFilters = () => { setActor(""); setAction(""); setFromDate(""); setToDate(""); setPage(1); };

  return <div className={styles.page}>
    <PageHeader title="Audit log" />
    <div className={styles.toolbar}>
      <label className={styles.filter}><span>Actor</span><Input aria-label="Filter by actor" value={actor} onChange={(event) => updateFilter(setActor)(event.target.value)} placeholder="Search actors" /></label>
      <label className={styles.filter}><span>Action</span><Input aria-label="Filter by action" value={action} onChange={(event) => updateFilter(setAction)(event.target.value)} placeholder="Search actions" /></label>
      <label className={styles.filter}><span>From</span><Input aria-label="From date" type="date" value={fromDate} max={toDate || undefined} onChange={(event) => updateFilter(setFromDate)(event.target.value)} /></label>
      <label className={styles.filter}><span>To</span><Input aria-label="To date" type="date" min={fromDate || undefined} value={toDate} onChange={(event) => updateFilter(setToDate)(event.target.value)} /></label>
    </div>
    {result.isPending ? <LoadingState label="Loading audit entries…" /> : null}
    {result.isError ? <StatePanel variant="error" title="Could not load the audit log" description={getErrorMessage(result.error)} action={<Button type="button" variant="outline" onClick={() => void result.refetch()}>Retry</Button>} /> : null}
    {result.data?.items.length === 0 ? <StatePanel variant={hasFilters ? "search" : "library"} title={hasFilters ? "No entries match your filters" : "No audit entries yet"} description={hasFilters ? "Try clearing your actor, action, or date filters." : "Governance actions, role changes, and overrides are recorded here."} action={hasFilters ? <Button type="button" variant="outline" onClick={clearFilters}>Clear filters</Button> : undefined} /> : null}
    {result.data && result.data.items.length > 0 ? <>
      <div className={styles.table} role="table" aria-label="Audit log">
        <div className={styles.tableHead} role="row" style={{ "--admin-columns": "160px minmax(0, 1fr) minmax(0, 1fr) minmax(0, .9fr) minmax(0, 1.3fr)" } as React.CSSProperties}><span role="columnheader">When</span><span role="columnheader">Actor</span><span role="columnheader">Action</span><span role="columnheader">Target</span><span role="columnheader">Justification</span></div>
        {result.data.items.map((entry) => <AuditTableRow entry={entry} key={entry.id} />)}
      </div>
      <div className={styles.mobileCards}>{result.data.items.map((entry) => <AuditMobileCard entry={entry} key={entry.id} />)}</div>
      <div className={styles.pagination}>
        <span className="nk-tabular">{result.data.total} {result.data.total === 1 ? "entry" : "entries"}</span>
        <div><Button type="button" size="icon" variant="outline" className="min-h-11 min-w-11" aria-label="Previous page" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1 || result.isFetching}><ChevronLeft /></Button><span className="nk-tabular">Page {result.data.page} of {Math.max(1, result.data.totalPages)}</span><Button type="button" size="icon" variant="outline" className="min-h-11 min-w-11" aria-label="Next page" onClick={() => setPage((value) => value + 1)} disabled={page >= result.data.totalPages || result.isFetching}><ChevronRight /></Button></div>
      </div>
    </> : null}
  </div>;
}

function ActorCell({ entry }: { entry: AuditEntry }) {
  const role = entry.actor.roles[0] ?? "USER";
  return <span className={styles.personCell}><span className={styles.avatar}>{entry.actor.name.slice(0, 1).toUpperCase()}</span><span>{entry.actor.name}<span className={styles.teacherChip}>{role.replaceAll("_", " ") as UserRoleType}</span></span></span>;
}

function AuditTableRow({ entry }: { entry: AuditEntry }) {
  return <div className={styles.tableRow} role="row" style={{ "--admin-columns": "160px minmax(0, 1fr) minmax(0, 1fr) minmax(0, .9fr) minmax(0, 1.3fr)" } as React.CSSProperties}>
    <span role="cell" className="nk-tabular">{new Date(entry.createdAt).toLocaleString()}</span><span role="cell"><ActorCell entry={entry} /></span><span role="cell"><span className={styles.neutralChip}>{entry.action.replaceAll("_", " ")}</span></span><span role="cell" className="nk-tabular">{entry.targetType} ({entry.targetId.slice(0, 8)})</span><span className={styles.justification} role="cell">{entry.justification ?? "—"}</span>
  </div>;
}

function AuditMobileCard({ entry }: { entry: AuditEntry }) {
  return <article className={styles.mobileCard}><div className={`${styles.auditWhen} nk-tabular`}>{new Date(entry.createdAt).toLocaleString()}</div><ActorCell entry={entry} /><span className={styles.neutralChip}>{entry.action.replaceAll("_", " ")}</span><p className="nk-tabular">{entry.targetType} ({entry.targetId})</p>{entry.justification ? <p className={styles.muted}>{entry.justification}</p> : null}</article>;
}