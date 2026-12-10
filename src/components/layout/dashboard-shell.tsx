"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  Compass,
  FileSearch,
  History,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const NAV_ITEMS = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/analyze", label: "New Analysis", icon: FileSearch },
  { href: "/app/profile", label: "Candidate Profile", icon: UserCheck },
  { href: "/app/reports", label: "Report History", icon: History },
  { href: "/app/saved", label: "Saved Opportunities", icon: Bookmark },
  { href: "/app/privacy", label: "Privacy & Help", icon: ShieldCheck },
];

export function DashboardShell({
  children,
  pageTitle,
  breadcrumb,
}: {
  children: React.ReactNode;
  pageTitle: string;
  breadcrumb?: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navList = (
    <nav aria-label="Main navigation" className="flex flex-col gap-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const active =
          item.href === "/app"
            ? pathname === "/app"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-[#0F2942] text-white"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F2942] text-white">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <Link href="/" className="block truncate text-sm font-semibold text-slate-900">
              Skill Gap Analyzer
            </Link>
            <p className="truncate text-[11px] text-slate-500">PMKVY learning pathways</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">{navList}</div>
        <div className="border-t border-slate-200 p-4">
          <Badge variant="teal" className="w-full justify-center py-1">
            Anonymous Browser Session
          </Badge>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            Saved in this browser session only. Clearing cookies removes history access.
          </p>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <Link href="/app" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0F2942] text-white">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold text-slate-900">Skill Gap Analyzer</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-64 border-r border-slate-200 bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
              <span className="text-sm font-semibold text-slate-900">Navigation</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-md p-1 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navList}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="lg:pl-[240px]">
        <div className="hidden h-16 items-center justify-between border-b border-slate-200 bg-white px-8 lg:flex">
          <div>
            {breadcrumb && <p className="text-xs text-slate-500">{breadcrumb}</p>}
            <h1 className="text-lg font-semibold text-slate-900">{pageTitle}</h1>
          </div>
          <div className="text-xs text-slate-500">
            Career insights and PMKVY learning pathways
          </div>
        </div>
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-4 lg:hidden">
            {breadcrumb && <p className="text-xs text-slate-500">{breadcrumb}</p>}
            <h1 className="text-xl font-semibold text-slate-900">{pageTitle}</h1>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
