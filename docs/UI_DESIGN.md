# UI Design System — Skill Gap Analyzer

## Brand & Identity
- **Product Name**: Skill Gap Analyzer
- **Subtitle**: Career insights and PMKVY learning pathways
- **Theme**: Light-first professional SaaS career guidance dashboard.

## Color Tokens
- **Page background**: `#F8FAFC` (`slate-50`)
- **Surface / Cards**: `#FFFFFF` with subtle `#E2E8F0` (`slate-200`) borders
- **Primary**: Deep Navy `#0F2942` / `#1E3A5F`
- **Accent**: Restrained Teal `#0D9488` (`teal-600`)
- **Semantic Statuses**:
  - `evidenced` / confirmed: Emerald (`bg-emerald-50 text-emerald-800 border-emerald-200`)
  - `partially_evidenced` / partial: Amber (`bg-amber-50 text-amber-800 border-amber-200`)
  - `not_evidenced` / gap: Rose/Red (`bg-rose-50 text-rose-800 border-rose-200`)
  - `needs_review` / unknown: Slate (`bg-slate-100 text-slate-700 border-slate-200`)

## Typography & Layout
- Font: `Inter` via `next/font/google` (with system sans fallback).
- Desktop shell: fixed `240px` left sidebar, sticky top header with breadcrumb/session status, centered readable main content (`max-w-5xl`).
- Mobile shell: compact top bar with accessible drawer/sheet navigation.
- **Explicitly forbidden**: overall match percentages, readiness gauges, score rings, synthetic KPI metrics, or fake testimonials.
