import { BookOpen, CalendarClock, Globe, GraduationCap, Lock, Search, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { AnimatedReviewStack } from "@/components/motion/primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-[var(--container-landing)] flex-col gap-12 py-2 sm:py-6">
      <section className="grid items-center gap-10 rounded-[var(--radius-hero)] border border-[var(--line)] bg-[var(--surface-1)] p-6 shadow-[var(--shadow-resting)] sm:p-12 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)]">
        <div className="flex flex-col gap-5">
          <h1 className="font-display text-[36px] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--text-1)] sm:text-[56px] sm:leading-[60px]">
            Course notes, shared by the people who take the course.
          </h1>
          <p className="max-w-xl text-[15px] leading-[24px] text-[var(--text-2)]">
            Students share notes reviewed by their class representatives. Teachers organize private drafts and publish
            material to specific batches or the entire platform.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button asChild size="lg" className="min-h-11">
              <Link href="/register">Create an account</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="min-h-11">
              <Link href="/search">
                <Search className="size-4" aria-hidden="true" />
                Browse public resources
              </Link>
            </Button>
          </div>
        </div>
        <div className="hidden justify-center md:flex">
          <AnimatedReviewStack
            className="h-48 w-48"
            label="Three stacked note pages with a koi bookmark ribbon and a pond reviewed check stamp"
          />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2" aria-label="Platform capabilities">
        <Card className="border-[var(--pond)]/35">
          <CardHeader className="gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="grid size-9 place-items-center rounded-[var(--radius-control)] bg-[hsl(var(--success-soft))] text-[var(--pond)]">
                <BookOpen className="size-4" aria-hidden="true" />
              </span>
              <Badge variant="success">
                <span className="size-1.5 rounded-full bg-[var(--pond)]" aria-hidden="true" />
                Available now
              </Badge>
            </div>
            <CardTitle>Centralized academic resources</CardTitle>
            <CardDescription>
              Organized by college, department, session, semester, and course with version history, batch permissions,
              and traceable moderation.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="border-dashed border-[var(--line-strong)] bg-transparent shadow-none">
          <CardHeader className="gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="grid size-9 place-items-center rounded-[var(--radius-control)] bg-[var(--surface-2)] text-[var(--text-3)]">
                <CalendarClock className="size-4" aria-hidden="true" />
              </span>
              <Badge variant="planned">Planned</Badge>
            </div>
            <CardTitle>Shared examination ecosystem</CardTitle>
            <CardDescription>
              Cross-college examinations, eligibility rules, submissions, and results are planned on the roadmap and
              not yet implemented in this release.
            </CardDescription>
          </CardHeader>
        </Card>
      </section>

      <section className="flex flex-col gap-4" aria-label="Built for campus roles">
        <h2 className="text-[22px] font-semibold leading-[30px] tracking-[-0.01em] text-[var(--text-1)]">
          Built for campus roles
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="gap-2">
              <GraduationCap className="size-5 text-[var(--text-2)]" aria-hidden="true" />
              <CardTitle>Students</CardTitle>
              <CardDescription>Discover course material within your college and submit uploads for review.</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="gap-2">
              <Users className="size-5 text-[var(--text-2)]" aria-hidden="true" />
              <CardTitle>CR &amp; Co-CR</CardTitle>
              <CardDescription>Review batch uploads, verify classmates, and escalate issues when needed.</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="gap-2">
              <ShieldCheck className="size-5 text-[var(--text-2)]" aria-hidden="true" />
              <CardTitle>Teachers &amp; admins</CardTitle>
              <CardDescription>Keep drafts private, grant batch access, or share approved material across colleges.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      <section aria-label="Resource visibility levels">
        <Card>
          <CardContent className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 size-4 shrink-0 text-[var(--text-3)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[var(--text-1)]">Private</p>
                <p className="text-[13px] text-[var(--text-3)]">Visible only to the owner.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Users className="mt-0.5 size-4 shrink-0 text-[var(--text-2)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[var(--text-1)]">My session</p>
                <p className="text-[13px] text-[var(--text-3)]">Shared with selected batches.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 size-4 shrink-0 text-[var(--text-2)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[var(--text-1)]">College</p>
                <p className="text-[13px] text-[var(--text-3)]">Verified members of one college.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Globe className="mt-0.5 size-4 shrink-0 text-[var(--pond)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[var(--text-1)]">Platform</p>
                <p className="text-[13px] text-[var(--text-3)]">Accessible across colleges and guests.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
