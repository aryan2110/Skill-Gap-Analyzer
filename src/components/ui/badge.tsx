import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default:
          "border-[var(--marg-border)] bg-[var(--marg-surface-2)] text-[var(--marg-text)]",
        navy:
          "border-[var(--marg-forest)]/25 bg-[var(--marg-soft-green)] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]",
        evidenced:
          "border-[var(--marg-forest)]/25 bg-[var(--marg-soft-green)] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]",
        partial:
          "border-amber-300/60 bg-amber-50 text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200",
        gap:
          "border-stone-300 bg-[var(--marg-warm-neutral)] text-[var(--marg-text)] dark:border-stone-700",
        unknown:
          "border-[var(--marg-border)] bg-[var(--marg-surface-2)] text-[var(--marg-text-muted)]",
        teal:
          "border-[var(--marg-forest)]/25 bg-[var(--marg-soft-green)] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]",
        lime:
          "border-[var(--marg-lime)] bg-[var(--marg-lime)] text-[var(--marg-lime-fg)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
