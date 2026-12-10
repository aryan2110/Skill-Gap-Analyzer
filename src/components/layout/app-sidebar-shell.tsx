"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  HelpCircle,
  LayoutDashboard,
  MapPin,
  Menu,
  Network,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

const SIDEBAR_ITEMS = [
  { href: "/skill-map", key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/skill-map", key: "skill-map", label: "Skill Map", icon: Network },
  { href: "/courses", key: "courses", label: "Saved Courses", icon: Bookmark },
  { href: "/training-centres", key: "centres", label: "Training Centres", icon: MapPin },
];

export function AppSidebarShell({
  children,
  activeSection,
}: {
  children: React.ReactNode;
  activeSection?: "dashboard" | "skill-map" | "courses" | "centres";
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetMsg, setResetMsg] = useState<string | null>(null);

  const resolvedSection =
    activeSection ??
    (pathname.startsWith("/courses")
      ? "courses"
      : pathname.startsWith("/training-centres")
        ? "centres"
        : "skill-map");

  async function handleResetSession() {
    setResetting(true);
    setResetMsg(null);
    try {
      const res = await fetch("/api/session", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      setResetMsg("Anonymous session data cleared. A fresh session will start on your next action.");
      router.refresh();
    } catch {
      setResetMsg("Could not clear session data right now. Please try again.");
    } finally {
      setResetting(false);
    }
  }

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between bg-[var(--marg-surface)]">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-[var(--marg-border)] px-5">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-[var(--marg-text)]"
          >
            MARG.
          </Link>
          <Link
            href="/analyze"
            title="New Analysis"
            aria-label="Start new analysis"
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--marg-border)] text-[var(--marg-text-muted)] transition-colors hover:bg-[var(--marg-surface-2)] hover:text-[var(--marg-text)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <nav aria-label="Workspace navigation" className="flex flex-col gap-1 px-3 py-5">
          {SIDEBAR_ITEMS.map((item) => {
            const isActive = resolvedSection === item.key;
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[var(--marg-lime)] text-[var(--marg-lime-fg)]"
                    : "text-[var(--marg-text-muted)] hover:bg-[var(--marg-surface-2)] hover:text-[var(--marg-text)]",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[var(--marg-border)] p-4">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            setHelpOpen(true);
          }}
          className="flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left text-sm font-medium text-[var(--marg-text-muted)] transition-colors hover:bg-[var(--marg-surface-2)] hover:text-[var(--marg-text)] cursor-pointer"
        >
          <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Help &amp; Feedback</span>
        </button>

        <div className="flex items-center justify-between px-2">
          <span className="text-xs font-medium text-[var(--marg-text-muted)]">Theme</span>
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-2 rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2.5 py-2 text-[11px] text-[var(--marg-text-muted)]">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--marg-forest)] dark:bg-[var(--marg-lime)]" />
          <span className="truncate">Anonymous session</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--marg-bg)] text-[var(--marg-text)]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] border-r border-[var(--marg-border)] lg:block">
        {sidebarBody}
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--marg-border)] bg-[var(--marg-surface)] px-4 lg:hidden">
        <Link href="/" className="text-lg font-bold tracking-tight text-[var(--marg-text)]">
          MARG.
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--marg-border)] text-[var(--marg-text)] cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--marg-border)] bg-[var(--marg-surface)] shadow-xl">
            <div className="flex items-center justify-end border-b border-[var(--marg-border)] px-4 py-2">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--marg-border)] text-[var(--marg-text)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{sidebarBody}</div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="lg:pl-[236px]">
        <main className="mx-auto max-w-[1140px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
          {children}
        </main>
      </div>

      {/* Help & Feedback Modal */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[var(--marg-forest)]" aria-hidden="true" />
              <span>Help, Privacy &amp; Feedback</span>
            </DialogTitle>
            <DialogDescription>
              MARG. runs in an anonymous browser session with no account required.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4 text-sm leading-relaxed text-[var(--marg-text-muted)]">
            <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3.5">
              <p className="font-medium text-[var(--marg-text)]">How your data is handled</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs">
                <li>PDF and DOCX resumes are parsed locally in your browser; raw file bytes are never stored.</li>
                <li>Your skill map, saved courses, and profile are scoped strictly to your anonymous session cookie.</li>
                <li>PMKVY courses and training centre details are retrieved from live official sources when available.</li>
              </ul>
            </div>

            <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3.5">
              <p className="font-medium text-[var(--marg-text)]">Need to start fresh?</p>
              <p className="mt-1 text-xs">
                Clearing your anonymous session removes your saved reports, profile, and bookmarked courses from this browser session.
              </p>
              <div className="mt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetSession}
                  disabled={resetting}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{resetting ? "Clearing..." : "Clear Anonymous Session"}</span>
                </Button>
              </div>
            </div>

            {resetMsg && <Alert variant="info">{resetMsg}</Alert>}
          </div>

          <DialogFooter>
            <Button type="button" onClick={() => setHelpOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
