"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe,
  History,
  Loader2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type {
  CentreDiscoveryResponse,
  DiscoveredCentreRecord,
} from "@/lib/centres/discovery-schema";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDisplayDate } from "@/lib/utils";

function formatSchemeBadge(status: DiscoveredCentreRecord["schemeAssociationStatus"]): {
  label: string;
  variant: "evidenced" | "partial" | "unknown";
} {
  if (status === "confirmed") return { label: "PMKVY confirmed", variant: "evidenced" };
  if (status === "unconfirmed") return { label: "PMKVY unconfirmed", variant: "partial" };
  return { label: "PMKVY not established", variant: "unknown" };
}

function formatActiveBadge(status: DiscoveredCentreRecord["activeStatus"]): {
  label: string;
  variant: "evidenced" | "gap" | "unknown";
} {
  if (status === "confirmed_active") return { label: "Confirmed active", variant: "evidenced" };
  if (status === "confirmed_inactive") return { label: "Confirmed inactive", variant: "gap" };
  return { label: "Activity & batches unconfirmed", variant: "unknown" };
}

function DiscoveredCentreCard({
  centre,
  category,
}: {
  centre: DiscoveredCentreRecord;
  category: "official_current" | "official_historical" | "secondary_source";
}) {
  const schemeBadge = formatSchemeBadge(centre.schemeAssociationStatus);
  const activeBadge = formatActiveBadge(centre.activeStatus);

  return (
    <article
      data-testid={`discovered-centre-${category}`}
      className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-semibold text-[var(--marg-text)] sm:text-base">
              {centre.centreName}
            </h4>
            {centre.centreId && (
              <span className="font-mono text-[11px] text-[var(--marg-text-muted)]">
                ID: {centre.centreId}
              </span>
            )}
          </div>
          {centre.trainingPartner && (
            <p className="text-xs text-[var(--marg-text-muted)]">
              Training partner:{" "}
              <strong className="font-medium text-[var(--marg-text)]">
                {centre.trainingPartner}
              </strong>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {category === "secondary_source" ? (
            <Badge variant="partial">
              Potential listing — not verified as a current PMKVY centre.
            </Badge>
          ) : (
            <>
              <Badge variant={schemeBadge.variant}>{schemeBadge.label}</Badge>
              <Badge variant={activeBadge.variant}>{activeBadge.label}</Badge>
            </>
          )}
        </div>
      </div>

      <dl className="grid gap-2.5 text-xs sm:grid-cols-2">
        <div>
          <dt className="text-[var(--marg-text-muted)]">Location</dt>
          <dd className="mt-0.5 flex items-start gap-1 font-medium text-[var(--marg-text)]">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--marg-text-muted)]" />
            <span>
              {[centre.address, centre.district, centre.stateOrUT].filter(Boolean).join(", ")}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-[var(--marg-text-muted)]">Source &amp; Listing Date</dt>
          <dd className="mt-0.5 font-medium text-[var(--marg-text)]">
            {centre.sourceAuthority}
            {centre.sourceDate ? ` · ${centre.sourceDate}` : " · Date not stated"}
          </dd>
        </div>
      </dl>

      <p className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-2.5 text-xs leading-relaxed text-[var(--marg-text-muted)]">
        <strong className="font-medium text-[var(--marg-text)]">Retrieved evidence: </strong>
        {centre.supportingEvidence}
      </p>

      {centre.courseMappings.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-medium text-[var(--marg-text-muted)]">
            Source-mentioned courses:
          </span>
          {centre.courseMappings.map((course) => (
            <span
              key={course}
              className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2 py-0.5 text-[var(--marg-text)]"
            >
              {course}
            </span>
          ))}
        </div>
      )}

      {category === "official_historical" && (
        <p className="text-[11px] text-[var(--marg-text-muted)]">
          Historical official listing — current operational activity, course offerings, and live
          batches are unconfirmed and must be checked on Skill India Digital Hub.
        </p>
      )}

      {category === "secondary_source" && (
        <p className="text-[11px] text-amber-800 dark:text-amber-300">
          Unconfirmed: PMKVY 4.0 scheme association, current operational status, and active batches
          are not verified by an official government source. Not counted in verified PMKVY centres.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--marg-border)] pt-2.5 text-xs">
        <a
          href={centre.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
        >
          <span className="max-w-[300px] truncate">{centre.sourceTitle}</span>
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>

        {centre.additionalSourceUrls.length > 0 && (
          <span className="text-[11px] text-[var(--marg-text-muted)]">
            +{centre.additionalSourceUrls.length} corroborating{" "}
            {centre.additionalSourceUrls.length === 1 ? "source" : "sources"}
          </span>
        )}
      </div>
    </article>
  );
}

export function PublicDiscoverySection({
  city,
  district,
  stateOrUT,
  occupation,
  localIndividualCount,
  discoveryResult,
  discovering,
  discoveryError,
  googleMapsSearchUrl,
  onTriggerDiscovery,
}: {
  city: string;
  district: string;
  stateOrUT: string;
  occupation: string | null;
  localIndividualCount: number;
  discoveryResult: CentreDiscoveryResponse | null;
  discovering: boolean;
  discoveryError: string | null;
  googleMapsSearchUrl: string;
  onTriggerDiscovery: () => void;
}) {
  const [sourcesOpen, setSourcesOpen] = useState(false);

  const locationDisplay =
    city && city.toLowerCase() !== district.toLowerCase()
      ? `${city} (${district}), ${stateOrUT}`
      : `${district}, ${stateOrUT}`;

  return (
    <section
      aria-label="On-demand public training centre discovery"
      data-testid="public-discovery-section"
      className="space-y-4 border-t border-[var(--marg-border)] pt-5"
    >
      {/* Explicit On-Demand Trigger Bar */}
      <div className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Globe
                className="h-4 w-4 text-[var(--marg-forest)] dark:text-[var(--marg-lime)]"
                aria-hidden="true"
              />
              <h2 className="text-base font-semibold text-[var(--marg-text)]">
                Public-Source Centre Discovery
              </h2>
              {discoveryResult?.cached && (
                <Badge variant="navy" className="text-[10px]">
                  Cached · 24h
                </Badge>
              )}
            </div>
            <p className="text-xs leading-relaxed text-[var(--marg-text-muted)]">
              {localIndividualCount === 0
                ? `MARG has no local individual centre records for ${locationDisplay}. Run an on-demand public-source search grounded in official government & public citations.`
                : `Check whether additional publicly documented PMKVY/PMKK listings exist for ${locationDisplay} beyond MARG's local directory.`}
              {occupation ? ` Context: ${occupation}.` : ""}
            </p>
          </div>

          <Button
            type="button"
            variant={discoveryResult ? "outline" : "default"}
            size="sm"
            onClick={onTriggerDiscovery}
            disabled={discovering}
            data-testid="explore-public-listings-btn"
          >
            {discovering ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Searching public sources...</span>
              </>
            ) : (
              <>
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Explore additional public listings</span>
              </>
            )}
          </Button>
        </div>

        {discoveryError && (
          <Alert variant="warning" className="text-xs">
            {discoveryError}
          </Alert>
        )}
      </div>

      {/* Loading skeleton */}
      {discovering && (
        <div className="space-y-2.5 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--marg-text)]">
            Running grounded public-source lookup for {locationDisplay}...
          </p>
          <p className="text-[11px] text-[var(--marg-text-muted)]">
            Prioritising official SIDH, MSDE, NSDC, parliamentary annexures, and state skill
            mission records. Inspecting up to 3 public URLs and verifying citations.
          </p>
          <div className="h-20 animate-pulse rounded bg-[var(--marg-bg)]" />
        </div>
      )}

      {/* Categorized Results */}
      {discoveryResult && !discovering && (
        <div className="space-y-5" data-testid="discovery-results-container">
          {/* Category A: Official Current Listings */}
          {discoveryResult.officialCurrent.length > 0 && (
            <div className="space-y-2.5" data-testid="category-official-current">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 text-[var(--marg-forest)] dark:text-[var(--marg-lime)]"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-[var(--marg-text)]">
                    Official current listings ({discoveryResult.officialCurrent.length})
                  </h3>
                </div>
                <Badge variant="evidenced">Official Source Verified</Badge>
              </div>
              <div className="space-y-2.5">
                {discoveryResult.officialCurrent.map((c, idx) => (
                  <DiscoveredCentreCard
                    key={`${c.centreName}-${idx}`}
                    centre={c}
                    category="official_current"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Category B: Official Historical Listings (discovered) */}
          {discoveryResult.officialHistorical.length > 0 && (
            <div className="space-y-2.5" data-testid="category-official-historical">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-[var(--marg-text-muted)]" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-[var(--marg-text)]">
                    Official historical listings ({discoveryResult.officialHistorical.length})
                  </h3>
                </div>
                <Badge variant="unknown">Current activity &amp; batches unconfirmed</Badge>
              </div>
              <div className="space-y-2.5">
                {discoveryResult.officialHistorical.map((c, idx) => (
                  <DiscoveredCentreCard
                    key={`${c.centreName}-${idx}`}
                    centre={c}
                    category="official_historical"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Category C: Potential Centre Leads (Secondary Sources — Never Counted as Verified PMKVY) */}
          {discoveryResult.potentialLeads.length > 0 && (
            <div className="space-y-2.5" data-testid="category-potential-leads">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className="h-4 w-4 text-amber-600 dark:text-amber-400"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-[var(--marg-text)]">
                    Potential centre leads ({discoveryResult.potentialLeads.length})
                  </h3>
                </div>
                <Badge variant="partial">Unverified Secondary Leads</Badge>
              </div>
              <div className="space-y-2.5">
                {discoveryResult.potentialLeads.map((c, idx) => (
                  <DiscoveredCentreCard
                    key={`${c.centreName}-${idx}`}
                    centre={c}
                    category="secondary_source"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Category E: No Verifiable Individual Records Found */}
          {discoveryResult.totalIndividualRecords === 0 && (
            <div
              data-testid="discovery-no-results"
              className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-5 space-y-3"
            >
              <p className="text-sm font-semibold text-[var(--marg-text)]">
                No publicly verifiable individual PMKVY centre listing was found for this location.
              </p>
              <p className="text-xs leading-relaxed text-[var(--marg-text-muted)]">
                This does not mean no training centres operate in {locationDisplay}—many accredited
                centres and active batches are only searchable inside the authenticated Skill India
                Digital Hub portal. Review any official district-level aggregate count below or
                verify live centres directly on SIDH.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button asChild size="sm">
                  <a
                    href="https://www.skillindiadigital.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Check live PMKVY batches on Skill India Digital Hub</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <a
                    href={googleMapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>External search results — not verified PMKVY centres</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </div>
          )}

          {/* Collapsible Public-Source Citations & Verification Notes */}
          <div className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]">
            <button
              type="button"
              onClick={() => setSourcesOpen((prev) => !prev)}
              aria-expanded={sourcesOpen}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 font-medium text-[var(--marg-text)]">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-[var(--marg-forest)] dark:text-[var(--marg-lime)]"
                  aria-hidden="true"
                />
                <span>
                  {discoveryResult.sources.length} public{" "}
                  {discoveryResult.sources.length === 1 ? "citation" : "citations"} retrieved via{" "}
                  {discoveryResult.providerUsage.searchProvider === "openai"
                    ? "OpenAI web search"
                    : "Gemini grounded search"}{" "}
                  · {discoveryResult.providerUsage.inspectedUrlCount} URLs inspected · Checked{" "}
                  {formatDisplayDate(discoveryResult.retrievedAt)}
                </span>
              </span>
              {sourcesOpen ? (
                <ChevronUp className="h-4 w-4 text-[var(--marg-text-muted)]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[var(--marg-text-muted)]" />
              )}
            </button>

            {sourcesOpen && (
              <div className="space-y-3 border-t border-[var(--marg-border)] p-4 text-xs">
                {discoveryResult.sources.length > 0 && (
                  <ul className="space-y-1.5">
                    {discoveryResult.sources.map((src) => (
                      <li
                        key={src.sourceRefId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-3 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-[var(--marg-text)]">
                            {src.title}
                          </p>
                          <p className="text-[11px] text-[var(--marg-text-muted)]">
                            {src.publisher} ({src.domain}) ·{" "}
                            {src.retrievalStatus === "success"
                              ? "URL inspected"
                              : src.retrievalStatus === "blocked_or_unreadable" ||
                                  src.retrievalStatus === "failed"
                                ? "URL unreadable (citation only)"
                                : src.retrievalStatus === "skipped_private"
                                  ? "Skipped (private/auth path)"
                                  : "Search citation"}
                          </p>
                        </div>
                        <a
                          href={src.resolvedUrl ?? src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                        >
                          <span>Open</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}

                {discoveryResult.limitations.length > 0 && (
                  <ul className="list-disc space-y-1 pl-4 text-[11px] text-[var(--marg-text-muted)]">
                    {discoveryResult.limitations.map((lim, i) => (
                      <li key={i}>{lim}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
