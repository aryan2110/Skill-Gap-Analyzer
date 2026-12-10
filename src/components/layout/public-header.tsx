"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const PUBLIC_NAV = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/#pmkvy", label: "PMKVY" },
  { href: "/courses", label: "Explore Courses" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--marg-border)] bg-[var(--marg-bg)]/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-[var(--marg-text)]"
        >
          MARG.
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {PUBLIC_NAV.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : !item.href.startsWith("/#") && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium transition-colors",
                  isActive
                    ? "text-[var(--marg-text)] underline decoration-[var(--marg-forest)] decoration-2 underline-offset-8"
                    : "text-[var(--marg-text-muted)] hover:text-[var(--marg-text)]",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <Link
            href="/analyze"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-[var(--marg-forest)] px-4 text-xs font-medium text-[var(--marg-forest-fg)] transition-opacity hover:opacity-90"
          >
            <span>Start Analysis</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] text-[var(--marg-text)] cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--marg-border)] bg-[var(--marg-surface)] px-5 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1 text-sm font-medium text-[var(--marg-text)]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/analyze"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--marg-forest)] px-4 text-sm font-medium text-[var(--marg-forest-fg)]"
            >
              <span>Start Analysis</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
