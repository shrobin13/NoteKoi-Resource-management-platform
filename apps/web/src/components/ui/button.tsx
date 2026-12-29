"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] text-sm font-medium transition-[transform,background-color,border-color,color,box-shadow] duration-[var(--dur-micro)] ease-[var(--ease-out)] active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-fill)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-[var(--primary-fill)] text-[var(--primary-on)] hover:opacity-92",
        destructive: "bg-[var(--rose)] text-white dark:text-[#0B0D12] hover:opacity-92",
        outline: "border border-[var(--line-strong)] bg-[var(--surface-1)] text-[var(--text-1)] hover:bg-[var(--surface-2)]",
        secondary: "border border-[var(--line)] bg-[var(--surface-2)] text-[var(--text-1)] hover:bg-[var(--surface-3)]",
        ghost: "text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text-1)]",
        link: "text-[var(--primary-text)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-[var(--radius-control)] px-3",
        lg: "h-11 rounded-[var(--radius-control)] px-6",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Component = asChild ? Slot : "button";

  return <Component className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { buttonVariants };
