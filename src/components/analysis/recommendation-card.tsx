import { Bookmark, ExternalLink } from "lucide-react";
import type {
  CourseRecommendationItem,
  RecommendationType,
  SourceFactRecord,
  SourceRef,
} from "@/lib/ai/schemas";
import { formatDisplayDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const RECOMMENDATION_LABELS: Record<
  RecommendationType,
  { label: string; variant: "evidenced" | "navy" | "teal" | "unknown" }
> = {
  pmkvy_association_confirmed: {
    label: "PMKVY 4.0 Verified",
    variant: "evidenced",
  },
  official_qualification_only: {
    label: "Official NQR qualification · PMKVY association unconfirmed",
    variant: "navy",
  },
  related_learning_option: {
    label: "Related learning option",
    variant: "teal",
  },
  unverified_candidate: {
    label: "Unverified — not recommended as a confirmed PMKVY programme",
    variant: "unknown",
  },
};

export function RecommendationCard({
  recommendation,
  record,
  sourcesById,
  retrievedAt,
  onSave,
  isSaved = false,
}: {
  recommendation: CourseRecommendationItem;
  record: SourceFactRecord;
  sourcesById: Map<string, SourceRef>;
  retrievedAt: string;
  onSave?: () => void;
  isSaved?: boolean;
}) {
  const typeMeta = RECOMMENDATION_LABELS[recommendation.recommendationType];
  const linkedSources = record.sourceRefIds
    .map((id) => sourcesById.get(id))
    .filter((s): s is SourceRef => Boolean(s));

  const eligibilityItems =
    record.eligibilityAlternatives && record.eligibilityAlternatives.length > 0
      ? record.eligibilityAlternatives
      : record.eligibility.statedText
        ? [record.eligibility.statedText]
        : [];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <Badge variant={typeMeta.variant}>{typeMeta.label}</Badge>
            <CardTitle className="text-lg">
              {record.officialTitle ?? "Title not confirmed in retrieved sources"}
            </CardTitle>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--marg-text-muted)]">
              <span>
                Identifier:{" "}
                <strong className="font-mono font-medium text-[var(--marg-text)]">
                  {record.officialIdentifier ?? "Not found"}
                </strong>
              </span>
              {record.qualificationLevel && (
                <span>
                  Level:{" "}
                  <strong className="font-medium text-[var(--marg-text)]">
                    {record.qualificationLevel}
                  </strong>
                </span>
              )}
              {record.awardingBody && (
                <span>
                  Awarding body:{" "}
                  <strong className="font-medium text-[var(--marg-text)]">
                    {record.awardingBody}
                  </strong>
                </span>
              )}
            </div>
          </div>

          {onSave && (
            <Button
              type="button"
              variant={isSaved ? "secondary" : "outline"}
              size="sm"
              onClick={onSave}
              disabled={isSaved}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSaved ? "Saved" : "Save"}</span>
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4 text-sm">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
            Why this is relevant to your gaps
          </p>
          <p className="mt-1 leading-relaxed text-[var(--marg-text)]">
            {recommendation.whyRecommended}
          </p>
        </div>

        {recommendation.gapCoverage.length > 0 && (
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
              Curriculum-to-Gap Coverage
            </p>
            <ul className="mt-1.5 space-y-1.5">
              {recommendation.gapCoverage.map((gap) => (
                <li
                  key={gap.requirementId}
                  className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-3 py-2 text-xs space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-[var(--marg-text)]">
                      {gap.requirementName}
                    </span>
                    <Badge
                      variant={gap.coverage === "direct" ? "evidenced" : "partial"}
                      className="text-[10px]"
                    >
                      {gap.coverage === "direct"
                        ? "Direct"
                        : gap.coverage === "partial"
                          ? "Partial"
                          : "Not established"}
                    </Badge>
                  </div>
                  {gap.curriculumModuleTitle && (
                    <p className="text-[11px] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                      Official module: {gap.curriculumModuleTitle}
                      {gap.nosReference ? ` (${gap.nosReference})` : ""}
                    </p>
                  )}
                  <p className="text-[var(--marg-text-muted)]">{gap.reason}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-3 rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3 text-xs sm:grid-cols-2">
          <div>
            <span className="font-semibold text-[var(--marg-text)]">Notional duration: </span>
            <span className="text-[var(--marg-text-muted)]">
              {record.duration.numericHours
                ? `${record.duration.numericHours} hours (Official NQR)`
                : record.duration.statedText ?? "Not found in retrieved sources"}
            </span>
            {record.durationDiscrepancyNote && (
              <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-300">
                {record.durationDiscrepancyNote}
              </p>
            )}
          </div>
          <div>
            <span className="font-semibold text-[var(--marg-text)]">Eligibility: </span>
            {eligibilityItems.length > 0 ? (
              <ul className="mt-1 space-y-0.5 text-[var(--marg-text-muted)]">
                {eligibilityItems.map((alt, i) => (
                  <li key={i}>
                    {i > 0 ? "OR " : ""}
                    {alt}
                  </li>
                ))}
              </ul>
            ) : (
              <span className="text-[var(--marg-text-muted)]">Not found in retrieved sources</span>
            )}
          </div>
          <div>
            <span className="font-semibold text-[var(--marg-text)]">
              Training partner / centre:{" "}
            </span>
            <span className="text-[var(--marg-text-muted)]">
              Check live centres on Skill India Digital Hub
            </span>
          </div>
          <div>
            <span className="font-semibold text-[var(--marg-text)]">
              Current batch availability:{" "}
            </span>
            <span className="text-[var(--marg-text-muted)]">
              Availability not confirmed locally
            </span>
          </div>
        </div>

        <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-warm-neutral)] p-3 text-xs text-[var(--marg-text)]">
          <p className="font-semibold">Eligibility &amp; Limitations</p>
          <p className="mt-1 text-[var(--marg-text-muted)]">
            {recommendation.eligibilityAssessment}
          </p>
          {recommendation.limitations.length > 0 && (
            <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[var(--marg-text-muted)]">
              {recommendation.limitations.map((lim, idx) => (
                <li key={idx}>{lim}</li>
              ))}
            </ul>
          )}
        </div>

        {linkedSources.length > 0 && (
          <div className="border-t border-[var(--marg-border)] pt-3">
            <p className="text-xs font-semibold text-[var(--marg-text-muted)]">
              Sources (retrieved {formatDisplayDate(retrievedAt)}):
            </p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {linkedSources.map((src) => (
                <a
                  key={src.sourceRefId}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--marg-forest)] hover:bg-[var(--marg-surface-2)] dark:text-[var(--marg-lime)]"
                >
                  <span className="max-w-[220px] truncate">{src.title}</span>
                  <span className="text-[var(--marg-text-muted)]">({src.domain})</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
