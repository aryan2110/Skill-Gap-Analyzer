import * as React from "react";
import { cn } from "@/lib/utils";

const variantStyles = {
  info: "border-[var(--marg-border)] bg-[var(--marg-surface-2)] text-[var(--marg-text)]",
  success:
    "border-[var(--marg-forest)]/30 bg-[var(--marg-soft-green)] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]",
  warning:
    "border-amber-300/70 bg-amber-50 text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200",
  error:
    "border-rose-300/80 bg-rose-50 text-rose-950 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-200",
};

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof variantStyles;
}

export function Alert({ className, variant = "info", ...props }: AlertProps) {
  return (
    <div
      role="alert"
      className={cn("rounded-md border p-4 text-sm", variantStyles[variant], className)}
      {...props}
    />
  );
}
