import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-4 whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[var(--primary-fill)] text-[var(--primary-on)]",
        secondary: "border-transparent bg-[var(--surface-2)] text-[var(--text-2)]",
        outline: "border-[var(--line-strong)] bg-transparent text-[var(--text-2)]",
        planned: "border-dashed border-[var(--line-strong)] bg-transparent text-[var(--text-2)]",
        success: "border-transparent bg-[hsl(var(--success-soft))] text-[var(--pond)]",
        warning: "border-transparent bg-[hsl(var(--warning-soft))] text-[var(--amber)]",
        destructive: "border-transparent bg-[hsl(var(--danger-soft))] text-[var(--rose)]",
        koi: "border-transparent bg-[var(--koi)] text-white",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
