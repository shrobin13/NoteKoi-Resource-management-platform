import { Bell, BookOpen, Globe, Lock, Search, Upload, Users } from "lucide-react";
import Link from "next/link";
import { AnimatedOnboardingPath } from "@/components/motion/primitives";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Help — NoteKoi" };

export default function HelpPage() {
  return (
    <div className="mx-auto flex max-w-[var(--container-reading)] flex-col gap-6">
      <header className="flex flex-col items-start justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface-1)] p-6 shadow-[var(--shadow-resting)] sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[32px] font-medium leading-[40px] tracking-[-0.015em] text-[var(--text-1)]">
            Help
          </h1>
          <p className="mt-1 text-[15px] text-[var(--text-2)]">
            Resources follow your academic path: college, batch, and course.
          </p>
          <div className="mt-4">
            <Button asChild>
              <Link href="/search">
                <Search className="size-4" aria-hidden="true" />
                Open search
              </Link>
            </Button>
          </div>
        </div>
        <AnimatedOnboardingPath
          className="h-28 w-28 shrink-0"
          label="Path connecting college, batch, and course nodes"
        />
      </header>

      <div className="grid gap-3">
        <section className="flex items-start gap-4 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface-1)] p-5 shadow-[var(--shadow-resting)]">
          <span className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-control)] bg-[var(--surface-2)] text-[var(--text-2)]">
            <Search className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-[17px] font-semibold leading-6 text-[var(--text-1)]">Find a resource</h2>
            <p className="mt-1 text-sm text-[var(--text-2)]">
              Search by title, description, or tag. Open any result to inspect its audience, version history, and downloadable file.
            </p>
          </div>
        </section>

        <section className="flex items-start gap-4 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface-1)] p-5 shadow-[var(--shadow-resting)]">
          <span className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-control)] bg-[var(--surface-2)] text-[var(--text-2)]">
            <Upload className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-[17px] font-semibold leading-6 text-[var(--text-1)]">Share a resource</h2>
            <p className="mt-1 text-sm text-[var(--text-2)]">
              Choose a course and upload a file. Student uploads go through batch moderation; teacher uploads start as Private until shared.
            </p>
            <Link href="/my-uploads" className="mt-2 inline-block text-sm font-medium text-[var(--primary-text)] underline underline-offset-4">
              View my uploads
            </Link>
          </div>
        </section>

        <section className="flex items-start gap-4 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface-1)] p-5 shadow-[var(--shadow-resting)]">
          <span className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-control)] bg-[var(--surface-2)] text-[var(--text-2)]">
            <Bell className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-[17px] font-semibold leading-6 text-[var(--text-1)]">Follow decisions</h2>
            <p className="mt-1 text-sm text-[var(--text-2)]">
              Notifications report when a resource is approved, needs changes, shared with your batch, or removed.
            </p>
            <Link href="/notifications" className="mt-2 inline-block text-sm font-medium text-[var(--primary-text)] underline underline-offset-4">
              View notifications
            </Link>
          </div>
        </section>
      </div>

      <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface-1)] p-5 shadow-[var(--shadow-resting)]">
        <h2 className="text-[17px] font-semibold leading-6 text-[var(--text-1)]">How visibility works</h2>
        <ul className="mt-3 grid gap-3 text-sm text-[var(--text-2)] sm:grid-cols-2">
          <li className="flex items-start gap-2.5">
            <Lock className="mt-0.5 size-4 shrink-0 text-[var(--text-3)]" aria-hidden="true" />
            <span><strong className="text-[var(--text-1)]">Private:</strong> only the uploader can read it.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Users className="mt-0.5 size-4 shrink-0 text-[var(--text-2)]" aria-hidden="true" />
            <span><strong className="text-[var(--text-1)]">My session:</strong> visible only to granted batches.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <BookOpen className="mt-0.5 size-4 shrink-0 text-[var(--text-2)]" aria-hidden="true" />
            <span><strong className="text-[var(--text-1)]">College:</strong> visible to verified members of one college.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Globe className="mt-0.5 size-4 shrink-0 text-[var(--pond)]" aria-hidden="true" />
            <span><strong className="text-[var(--text-1)]">Platform:</strong> shared across colleges and visible to guests.</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
