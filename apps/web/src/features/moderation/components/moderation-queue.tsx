"use client";

import { Check, ChevronLeft, ChevronRight, ExternalLink, Eye, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { StatePanel } from "@/components/state-panel";
import { LoadingState } from "@/components/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { AUDIENCE_META, formatResourceState } from "@/features/resources/format";
import { getErrorMessage } from "@/lib/api";
import { env } from "@/lib/env";
import { useApproveResource, useModerationQueue, useOpenResourceForReview, useRejectResource } from "../hooks";
import type { ModerationQueueItem, ModerationQueueState } from "../types";

const stateVariant = (state: string) => {
  if (state === "APPROVED") return "success" as const;
  if (state === "REJECTED") return "destructive" as const;
  if (state === "PENDING" || state === "IN_REVIEW") return "warning" as const;
  return "secondary" as const;
};

export function ModerationQueue() {
  const [state, setState] = useState<ModerationQueueState | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const queue = useModerationQueue(state, page);
  const open = useOpenResourceForReview();
  const approve = useApproveResource();
  const reject = useRejectResource();
  const isMutating = open.isPending || approve.isPending || reject.isPending;
  const isForbidden =
    queue.isError &&
    queue.error instanceof Error &&
    "status" in queue.error &&
    queue.error.status === 403;

  const runAction = async (action: () => Promise<unknown>): Promise<boolean> => {
    try {
      await action();
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    }
  };

  const rejectItem = (id: string, reason: string): Promise<boolean> =>
    runAction(() => reject.mutateAsync({ id, reason }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Moderation queue"
        description="Review uploads within your assigned batch or college scope. Every decision is audited."
      />

      {!isForbidden ? (
        <div className="flex justify-end">
          <div className="w-full sm:w-52">
            <Select
              aria-label="Filter moderation queue"
              value={state}
              onChange={(event) => {
                setState(event.target.value as ModerationQueueState | "ALL");
                setPage(1);
              }}
            >
              <option value="ALL">All open items</option>
              <option value="PENDING">Pending review</option>
              <option value="IN_REVIEW">In review</option>
            </Select>
          </div>
        </div>
      ) : null}

      {queue.isPending ? <LoadingState label="Loading moderation queue…" /> : null}

      {isForbidden ? (
        <StatePanel
          variant="restricted"
          title="No moderation scope"
          description="Your account has no active CR, Co-CR, or Sub Admin role for a batch or college."
          action={
            <Button asChild variant="outline">
              <Link href="/dashboard">Back to dashboard</Link>
            </Button>
          }
        />
      ) : queue.isError ? (
        <StatePanel
          variant="error"
          title="Could not load moderation queue"
          description={getErrorMessage(queue.error)}
          action={
            <Button type="button" variant="outline" onClick={() => void queue.refetch()}>
              Retry
            </Button>
          }
        />
      ) : null}

      {queue.data && queue.data.items.length === 0 ? (
        <StatePanel
          variant="queue"
          title="No resources need review"
          description={
            state === "ALL"
              ? "All uploads in your assigned scope have been handled."
              : "No items match the selected review state."
          }
          action={
            state !== "ALL" ? (
              <Button type="button" variant="outline" onClick={() => setState("ALL")}>
                Show all open items
              </Button>
            ) : undefined
          }
        />
      ) : null}

      <ul className="flex flex-col gap-3">
        {queue.data?.items.map((item) => (
          <li key={item.id}>
            <ModerationRow
              item={item}
              busy={isMutating}
              onOpen={() => void runAction(() => open.mutateAsync(item.id))}
              onApprove={() => void runAction(() => approve.mutateAsync(item.id))}
              onReject={(reason) => rejectItem(item.id, reason)}
            />
          </li>
        ))}
      </ul>

      {queue.data && queue.data.totalPages > 1 ? (
        <nav aria-label="Moderation queue pages" className="flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="min-h-11 min-w-11"
            aria-label="Previous page"
            disabled={page <= 1 || queue.isFetching}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <span className="min-w-28 text-center text-sm text-muted-foreground nk-tabular">
            Page {queue.data.page} of {queue.data.totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="min-h-11 min-w-11"
            aria-label="Next page"
            disabled={page >= queue.data.totalPages || queue.isFetching}
            onClick={() => setPage((value) => Math.min(queue.data?.totalPages ?? value, value + 1))}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      ) : null}
    </div>
  );
}

function ModerationRow({
  item,
  busy,
  onOpen,
  onApprove,
  onReject,
}: {
  item: ModerationQueueItem;
  busy: boolean;
  onOpen: () => void;
  onApprove: () => void;
  onReject: (reason: string) => Promise<boolean>;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const isPending = item.versionState === "PENDING";
  const audience = AUDIENCE_META[item.audience];
  const AudienceIcon = audience.icon;
  const trimmedLen = reason.trim().length;

  const submitReject = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (trimmedLen < 5 || trimmedLen > 500) {
      toast.error("Give the uploader a reason between 5 and 500 characters");
      return;
    }

    const completed = await onReject(reason.trim());
    if (!completed) return;
    setRejecting(false);
    setReason("");
  };

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="break-words text-base font-semibold">{item.title}</h2>
            <p className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">{item.course.name}</span>
              {item.session ? <span>{item.session.name}</span> : null}
              <span>{item.uploader.name}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant={stateVariant(item.state)}>{formatResourceState(item.state)}</Badge>
            {item.versionState ? (
              <Badge variant={stateVariant(item.versionState)} className="nk-tabular">
                v{item.versionNo} {formatResourceState(item.versionState)}
              </Badge>
            ) : null}
            <Badge variant="outline" className="gap-1">
              <AudienceIcon className="size-3.5" aria-hidden="true" />
              {audience.label}
            </Badge>
          </div>
        </div>

        {item.description ? <p className="text-sm text-muted-foreground">{item.description}</p> : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
          <Link
            href={`/resources/${item.id}`}
            className="inline-flex min-h-10 items-center gap-1 text-sm font-medium hover:text-primary hover:underline"
          >
            Open details <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
          <div className="flex flex-wrap gap-2">
            {isPending ? (
              <Button type="button" variant="secondary" size="sm" className="min-h-10" disabled={busy} onClick={onOpen}>
                <Eye className="size-4" aria-hidden="true" /> Start review
              </Button>
            ) : (
              <>
                <Button type="button" size="sm" className="min-h-10" disabled={busy} onClick={onApprove}>
                  <Check className="size-4" aria-hidden="true" /> Approve
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-10"
                  disabled={busy}
                  onClick={() => setRejecting((value) => !value)}
                >
                  <X className="size-4" aria-hidden="true" /> Reject
                </Button>
              </>
            )}
          </div>
        </div>

        {isPending ? null : (
          <a
            href={`${env.apiBaseUrl}/resources/${encodeURIComponent(item.id)}/download`}
            className="w-fit text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            Download current version
          </a>
        )}

        {rejecting ? (
          <form className="flex flex-col gap-3 border-t pt-3" onSubmit={submitReject}>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`reject-reason-${item.id}`} className="text-sm font-medium">
                Reason for rejection
              </label>
              <span className="text-xs text-muted-foreground nk-tabular">{trimmedLen} / 500</span>
            </div>
            <textarea
              id={`reject-reason-${item.id}`}
              rows={3}
              minLength={5}
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Explain what the uploader should fix (at least 5 characters)."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              required
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setRejecting(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="destructive" size="sm" disabled={busy || trimmedLen < 5}>
                Confirm reject
              </Button>
            </div>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
