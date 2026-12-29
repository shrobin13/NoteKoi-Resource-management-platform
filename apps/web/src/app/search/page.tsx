"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ResourceRow } from "@/components/resource-row";
import { StatePanel } from "@/components/state-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AUDIENCE_META,
  fileTileMeta,
  formatResourceType,
} from "@/features/resources/format";
import { useResourceList } from "@/features/resources/hooks";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const [draft, setDraft] = useState(query);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setDraft(query);
    setPage(1);
  }, [query]);

  const results = useResourceList({ keyword: query, page, pageSize: 20 }, Boolean(query));
  const loading = Boolean(query) && (results.isPending || results.isPlaceholderData);
  const resultPage = results.isPlaceholderData ? undefined : results.data;

  const submitQuery = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = draft.trim();
    router.push(next ? `/search?q=${encodeURIComponent(next)}` : "/search");
  };

  return (
    <div className="mx-auto flex max-w-[var(--container-list)] flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <h1 className="font-display text-[32px] font-medium leading-[40px] tracking-[-0.015em] text-[var(--text-1)]">
          Search resources
        </h1>
        <p className="text-[15px] text-[var(--text-2)]">
          {query
            ? `Showing accessible matches for “${query}”.`
            : "Find notes, slides, assignments, and past papers within your academic scope."}
        </p>
      </header>

      <form onSubmit={submitQuery} role="search" className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--text-3)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Search by title, description, or tag"
            aria-label="Search resources"
            enterKeyHint="search"
            className="h-10 w-full rounded-[var(--radius-control)] border border-[var(--line-strong)] bg-[var(--surface-1)] pl-10 pr-4 text-[15px] text-[var(--text-1)] placeholder:text-[var(--text-3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-fill)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]"
          />
        </div>
        <Button type="submit" className="h-10 px-5 shrink-0">
          Search
        </Button>
      </form>

      {!query ? (
        <StatePanel
          variant="search"
          title="Start with a topic or course keyword"
          description="Only platform, college, and session resources you are authorized to read appear here."
          action={
            <Button asChild variant="outline">
              <Link href="/courses">Browse courses</Link>
            </Button>
          }
        />
      ) : null}

      {loading ? (
        <div className="flex flex-col gap-2.5" role="status" aria-label="Searching resources">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex h-16 items-center gap-3 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface-1)] px-4">
              <div className="h-7 w-11 shrink-0 rounded-[var(--radius-control)] bg-[var(--surface-2)] animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-2/3 rounded bg-[var(--surface-2)] animate-pulse" />
                <div className="h-3 w-1/2 rounded bg-[var(--surface-2)] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {results.isError ? (
        <StatePanel
          variant="error"
          title="Couldn't load search results"
          description="Check your connection and try again."
          action={
            <Button type="button" variant="outline" onClick={() => void results.refetch()}>
              Retry search
            </Button>
          }
        />
      ) : null}

      {query && !loading && !results.isError && resultPage?.items.length === 0 ? (
        <StatePanel
          variant="search"
          title={`No resources found for “${query}”`}
          description="Try a shorter keyword or browse your semester courses directly."
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button type="button" variant="outline" onClick={() => router.push("/search")}>
                Clear search
              </Button>
              <Button asChild>
                <Link href="/courses">Browse courses</Link>
              </Button>
            </div>
          }
        />
      ) : null}

      {!loading && resultPage && resultPage.items.length > 0 ? (
        <div className="flex flex-col gap-2.5 transition-opacity duration-150">
          <p className="text-[13px] font-medium text-[var(--text-3)] tnum">
            {resultPage.total} {resultPage.total === 1 ? "result" : "results"}
          </p>
          <ul className="flex flex-col gap-2">
            {resultPage.items.map((item) => {
              const tile = fileTileMeta(item.mimeType);
              const audience = AUDIENCE_META[item.audience];
              const AudienceIcon = audience.icon;
              return (
                <li key={item.id}>
                  <ResourceRow
                    href={`/resources/${item.id}?courseId=${encodeURIComponent(item.course.id)}`}
                    fileType={tile.label}
                    title={item.title}
                    meta={`${item.course.name} · ${item.department.name} · ${item.uploader.name} · ${formatResourceType(item.resourceType)} · v${item.versionNo ?? 1}`}
                    badge={
                      <Badge variant="outline">
                        <AudienceIcon className="size-3.5" aria-hidden="true" />
                        {audience.label}
                      </Badge>
                    }
                  />
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {resultPage && resultPage.totalPages > 1 ? (
        <nav className="flex items-center justify-center gap-3 pt-2" aria-label="Search results pages">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-10 gap-1 px-3"
            disabled={page <= 1 || results.isFetching}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </Button>
          <span className="min-w-28 text-center text-sm text-[var(--text-3)] tnum">
            Page {page} of {resultPage.totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-10 gap-1 px-3"
            disabled={page >= resultPage.totalPages || results.isFetching}
            onClick={() => setPage((current) => Math.min(resultPage.totalPages, current + 1))}
          >
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </nav>
      ) : null}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[var(--container-list)] py-6 text-sm text-[var(--text-3)]" role="status">
          Loading search…
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
