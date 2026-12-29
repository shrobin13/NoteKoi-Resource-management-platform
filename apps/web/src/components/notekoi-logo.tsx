import { cn } from "@/lib/utils";

/**
 * NoteKoi "Ink and Koi" brand mark.
 * Uses CSS variables only so light and dark modes adapt automatically with zero hardcoded hex.
 */
export function NoteKoiLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <rect width="32" height="32" rx="7" fill="var(--surface-3)" stroke="var(--line-strong)" strokeWidth="1" />
      <path d="M9 10.5L16 7l7 3.5L16 14l-7-3.5Z" stroke="var(--text-1)" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M9 16l7 3.5 7-3.5" stroke="var(--text-2)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 21.5L16 25l7-3.5" stroke="var(--text-3)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22.5" cy="9.5" r="2.75" fill="var(--koi)" />
    </svg>
  );
}
