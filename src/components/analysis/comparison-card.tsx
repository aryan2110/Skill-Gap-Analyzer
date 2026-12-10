"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  HelpCircle,
  MinusCircle,
} from "lucide-react";
import type { ComparisonItem, ComparisonStatus, SourceRef } from "@/lib/ai/schemas";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const STATUS_META: Record<
  ComparisonStatus,
  {
    label: string;
    badgeVariant: "evidenced" | "partial" | "gap" | "unknown";
    icon: typeof CheckCircle2;
  }
> = {
  evidenced: {
    label: "Evidenced",
    badgeVariant: "evidenced",
    icon: CheckCircle2,
  },
  partially_evidenced: {
    label: "Partially evidenced",
    badgeVariant: "partial",
    icon: AlertCircle,
  },
  not_evidenced: {
    label: "Not evidenced",
    badgeVariant: "gap",
    icon: MinusCircle,
  },
  needs_review: {
    label: "Needs review",
    badgeVariant: "unknown",
    icon: HelpCircle,
  },
};

function deriveShortClusterName(item: ComparisonItem): string {
  if (item.clusterLabel && item.clusterLabel.trim()) {
    return item.clusterLabel.trim();
  }
  const cleaned = item.requirementName
    .replace(/\(\s*\d+\s*hours?\s*\)/gi, "")
    .replace(
      /^(develop and design|monitor and manage|package software for|migrate|implement|design and develop|maintain and manage|create and maintain)\s+/i,
      "",
    )
    .replace(/\s+/g, " ")
    .trim();
  const words = cleaned.split(" ").filter(Boolean);
  if (words.length <= 4) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  return words.slice(0, 4).join(" ");
}

function getFirstSentence(text: string): { first: string; hasMore: boolean } {
  const cleaned = text.trim();
  if (!cleaned) return { first: "", hasMore: false };
  const match = cleaned.match(/^(.+?[.!?])(\s+|$)/);
  if (!match) {
    return { first: cleaned, hasMore: false };
  }
  const first = match[1]!.trim();
  return { first, hasMore: cleaned.length > first.length + 2 };
}

function isOfficialCompetencyCode(id: string): boolean {
  // Official NOS/QP codes look like "SSC/N0514" or "ELE/N1002", never internal IDs like "req_1" or "src_occ_1"
  return /^[A-Z]{2,6}\/[NQ]\d+/i.test(id.trim());
}

function sanitizeHumanText(value: string | null | undefined): string | null {
  if (!value) return null;
  const cleaned = value
    .replace(/\bsrc_(?:occ|cat|req|ref)_\d+\b/gi, "Official source")
    .trim();
  return cleaned || null;
}

function buildMissingSummary(item: ComparisonItem): string | null {
  if (item.status === "evidenced") return null;
  if (item.status === "partially_evidenced") {
    return "Your profile shows related groundwork, but deeper hands-on or full-scope evidence for this official competency is not yet documented.";
  }
  if (item.status === "not_evidenced") {
    return "No direct evidence for this competency appeared in your confirmed resume (this does not prove you lack the skill—only that it was not evidenced).";
  }
  return "Available profile details were too brief or ambiguous to confirm this competency automatically.";
}

export function ComparisonCard({
  item,
  targetSources = [],
  forceExpanded = false,
}: {
  item: ComparisonItem;
  targetSources?: SourceRef[];
  forceExpanded?: boolean;
}) {
  const [detailsOpen, setDetailsOpen] = useState(forceExpanded);

  useEffect(() => {
    if (forceExpanded) {
      setDetailsOpen(true);
    }
  }, [forceExpanded]);

  const meta = STATUS_META[item.status];
  const Icon = meta.icon;
  const clusterName = deriveShortClusterName(item);
  const { first: oneSentenceSummary, hasMore: hasLongerExplanation } = getFirstSentence(
    item.explanation,
  );
  const humanEvidenceSource = sanitizeHumanText(item.evidenceSource);
  const missingSummary = buildMissingSummary(item);
  const officialCode = isOfficialCompetencyCode(item.requirementId) ? item.requirementId : null;
  const primarySource = targetSources[0] ?? null;

  return (
    <Card className="transition-colors">
      <CardContent className="p-4 sm:p-5 space-y-3">
        {/* Compact Default Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-[var(--marg-text)] sm:text-base">
                {clusterName}
              </h3>
              <Badge variant={meta.badgeVariant}>
                <Icon className="h-3 w-3" aria-hidden="true" />
                <span>{meta.label}</span>
              </Badge>
              {item.importance && item.importance !== "unclear" && (
                <span className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2 py-0.5 text-[10px] font-medium capitalize text-[var(--marg-text-muted)]">
                  {item.importance}
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-[var(--marg-text-muted)] sm:text-sm">
              {oneSentenceSummary}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setDetailsOpen((prev) => !prev)}
            aria-expanded={detailsOpen}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--marg-forest)] transition-colors hover:bg-[var(--marg-surface-2)] dark:text-[var(--marg-lime)] cursor-pointer"
          >
            <span>{detailsOpen ? "Hide details" : "View details"}</span>
            {detailsOpen ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Progressive Disclosure: Full Evidence, Missing Areas, Next Step & Official Reference */}
        {detailsOpen && (
          <div className="space-y-3 border-t border-[var(--marg-border)] pt-3.5 text-xs">
            <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
                Official Requirement
              </p>
              <p className="font-medium text-[var(--marg-text)]">{item.requirementName}</p>
            </div>

            {hasLongerExplanation && (
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
                  Why this status was assigned
                </p>
                <p className="leading-relaxed text-[var(--marg-text)]">{item.explanation}</p>
              </div>
            )}

            <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
                  Evidence from your confirmed resume
                </p>
                {humanEvidenceSource && (
                  <span className="text-[11px] text-[var(--marg-text-muted)]">
                    Section: {humanEvidenceSource}
                  </span>
                )}
              </div>
              {item.evidenceExcerpts.length > 0 ? (
                <ul className="list-disc space-y-1 pl-4 text-[var(--marg-text)]">
                  {item.evidenceExcerpts.map((excerpt, idx) => (
                    <li key={idx}>{excerpt}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-[var(--marg-text-muted)]">
                  No direct matching excerpt was found in your confirmed profile.
                </p>
              )}
            </div>

            {missingSummary && (
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
                  What remains missing
                </p>
                <p className="leading-relaxed text-[var(--marg-text-muted)]">{missingSummary}</p>
              </div>
            )}

            <div className="rounded-md border border-[var(--marg-forest)]/25 bg-[var(--marg-soft-green)] p-3 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                Suggested next step
              </p>
              <p className="leading-relaxed text-[var(--marg-text)]">{item.nextStep}</p>
            </div>

            {(officialCode || primarySource) && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--marg-border)] pt-2.5 text-[11px] text-[var(--marg-text-muted)]">
                <span>
                  Official reference:{" "}
                  <strong className="font-medium text-[var(--marg-text)]">
                    {officialCode ? `NOS ${officialCode}` : "National Qualifications Register"}
                  </strong>
                  {primarySource ? ` · ${primarySource.publisher}` : ""}
                </span>
                {primarySource && (
                  <a
                    href={primarySource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                  >
                    <span>{primarySource.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
