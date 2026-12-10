import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    className={cn(
      "flex h-10 w-full rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] px-3 py-2 text-sm text-[var(--marg-text)] placeholder:text-[var(--marg-text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--marg-forest)] disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    ref={ref}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      "flex min-h-[110px] w-full rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] px-3 py-2 text-sm text-[var(--marg-text)] placeholder:text-[var(--marg-text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--marg-forest)] disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    ref={ref}
    {...props}
  />
));
Textarea.displayName = "Textarea";
