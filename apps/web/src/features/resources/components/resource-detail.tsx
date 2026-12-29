"use client";

import { ArrowLeft, Download, Flag, History, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { StatePanel } from "@/components/state-panel";
import { LoadingState } from "@/components/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMe } from "@/features/auth/hooks/use-auth";
import { useFileResourceReport, useRequestResourceDeletion } from "@/features/governance/hooks";
import { getErrorMessage } from "@/lib/api";
import { env } from "@/lib/env";
import {
  AUDIENCE_META,
  formatFileSize,
  formatResourceState,
  formatResourceType,
} from "../format";
import { useResourceDetail } from "../hooks";
import type { ResourceState } from "../types";

const stateVariant = (state: ResourceState) => {
  if (state === "APPROVED") return "success" as const;
  if (state === "REJECTED" || state === "DELETED") return "destructive" as const;
  if (state === "PENDING" || state === "IN_REVIEW") return "warning" as const;
  return "secondary" as const;
};

export function ResourceDetailPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const resource = useResourceDetail(params.id);
  const courseId = searchParams.get("courseId");
  const backHref = courseId ? `/courses/${encodeURIComponent(courseId)}` : "/courses";

  const me = useMe();
  const fileReport = useFileResourceReport();
  const requestDeletion = useRequestResourceDeletion();
  const [reportReason, setReportReason] = useState("");
  const [deletionReason, setDeletionReason] = useState("");
  const [showReport, setShowReport] = useState(false);
  const [showDeletion, setShowDeletion] = useState(false);

  if (resource.isPending) return <LoadingState label="Loading resource…" />;
  if (resource.isError) {
    return (
      <StatePanel
        variant="restricted"
        title="Resource unavailable"
        description="This resource may not exist or may not be visible to your account."
        action={
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button asChild variant="outline">
              <Link href={backHref}>Back to courses</Link>
            </Button>
            <Button type="button" onClick={() => void resource.refetch()}>
              Try again
            </Button>
          </div>
        }
      />
    );
  }

  const currentVersion = resource.data.versions.find((version) => version.id === resource.data.currentVersionId);
  const sortedVersions = [...resource.data.versions].sort((a, b) => b.versionNo - a.versionNo);
  const downloadHref = `${env.apiBaseUrl}/resources/${encodeURIComponent(resource.data.id)}/download`;
  const audience = AUDIENCE_META[resource.data.audience];
  const AudienceIcon = audience.icon;

  const submitReport = async () => {
    if (reportReason.trim().length < 10) {
      toast.error("Explain the issue in at least 10 characters");
      return;
    }
    try {
      await fileReport.mutateAsync({ resourceId: resource.data.id, reason: reportReason.trim() });
      setReportReason("");
      setShowReport(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const submitDeletion = async () => {
    const isApproved = resource.data.state === "APPROVED";
    if (isApproved && deletionReason.trim().length < 10) {
      toast.error("Explain the deletion request in at least 10 characters");
      return;
    }
    try {
      await requestDeletion.mutateAsync({
        resourceId: resource.data.id,
        ...(isApproved ? { reason: deletionReason.trim() } : {}),
      });
      setDeletionReason("");
      setShowDeletion(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const isOwner = Boolean(me.data && me.data.id === resource.data.uploader.id);
  const canReport = Boolean(me.data && resource.data.state === "APPROVED" && resource.data.audience !== "PRIVATE");

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      <Button asChild variant="ghost" size="sm" className="w-fit -ml-2 min-h-10">
        <Link href={backHref}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to course resources
        </Link>
      </Button>

      <PageHeader
        title={resource.data.title}
        description={`${resource.data.course.name}, ${resource.data.department.name} — uploaded by ${resource.data.uploader.name}`}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={stateVariant(resource.data.state)}>{formatResourceState(resource.data.state)}</Badge>
        <Badge variant="secondary">{formatResourceType(resource.data.resourceType)}</Badge>
        <Badge variant="outline" className="gap-1.5">
          <AudienceIcon className="size-3.5" aria-hidden="true" />
          {audience.label}
        </Badge>
        {resource.data.tags.map((tag) => (
          <Badge key={tag} variant="outline">{tag}</Badge>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Resource details</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {resource.data.description || "No description provided."}
          </p>
          {currentVersion ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <div className="text-sm">
                <p className="font-medium nk-tabular">Version {currentVersion.versionNo}</p>
                <p className="text-xs text-muted-foreground nk-tabular">{formatFileSize(currentVersion.sizeBytes)}</p>
              </div>
              <Button asChild className="min-h-11 active:scale-[0.98] transition-transform duration-150">
                <a href={downloadHref}>
                  <Download className="size-4" aria-hidden="true" />
                  Download file
                </a>
              </Button>
            </div>
          ) : (
            <p className="border-t pt-4 text-sm text-muted-foreground">No downloadable version is available.</p>
          )}
        </CardContent>
      </Card>

      {sortedVersions.length > 1 ? (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="size-4 text-muted-foreground" aria-hidden="true" />
              Version history
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y pt-0">
            {sortedVersions.map((version) => {
              const isCurrent = version.id === resource.data.currentVersionId;
              return (
                <div key={version.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium nk-tabular">Version {version.versionNo}</span>
                    {isCurrent ? <Badge variant="secondary">Current</Badge> : null}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{formatResourceState(version.state)}</span>
                    <span className="nk-tabular">{formatFileSize(version.sizeBytes)}</span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : null}

      {(canReport || isOwner) ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Governance</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {canReport ? (
              <div className="flex flex-col gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit min-h-10"
                  onClick={() => setShowReport((value) => !value)}
                >
                  <Flag className="size-4" aria-hidden="true" />
                  Report resource
                </Button>
                {showReport ? (
                  <div className="flex flex-col gap-2 rounded-lg border p-3">
                    <label htmlFor="report-reason" className="text-sm font-medium">Reason</label>
                    <textarea
                      id="report-reason"
                      rows={3}
                      maxLength={1000}
                      value={reportReason}
                      onChange={(event) => setReportReason(event.target.value)}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="ghost" size="sm" onClick={() => setShowReport(false)}>
                        Cancel
                      </Button>
                      <Button type="button" size="sm" disabled={fileReport.isPending} onClick={() => void submitReport()}>
                        Send report
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {isOwner ? (
              <div className="flex flex-col gap-3 border-t pt-4">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="w-fit min-h-10"
                  onClick={() => setShowDeletion((value) => !value)}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Request deletion
                </Button>
                {showDeletion ? (
                  <div className="flex flex-col gap-2 rounded-lg border p-3">
                    {resource.data.state === "APPROVED" ? (
                      <>
                        <label htmlFor="deletion-reason" className="text-sm font-medium">Reason</label>
                        <textarea
                          id="deletion-reason"
                          rows={3}
                          maxLength={500}
                          value={deletionReason}
                          onChange={(event) => setDeletionReason(event.target.value)}
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Pending uploads are canceled immediately. Uploads already under review are flagged for moderator confirmation.
                      </p>
                    )}
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="ghost" size="sm" onClick={() => setShowDeletion(false)}>
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={requestDeletion.isPending}
                        onClick={() => void submitDeletion()}
                      >
                        Confirm request
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
