"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, ShieldCheck } from "lucide-react";
import type { SourceRef } from "@/lib/ai/schemas";
import { formatDisplayDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

function formatPublisherTypeLabel(type: SourceRef["publisherType"]): string {
  switch (type) {
    case "nqr":
      return "Official NQR";
    case "msde_pmkvy":
      return "Official MSDE / PMKVY";
    case "skill_india_digital":
      return "Official SIDH";
    case "nsdc_ssc":
      return "NSDC / Sector Skill Council";
    case "government_awarding_body":
      return "Government Awarding Body";
    case "training_provider":
      return "Training Provider";
    case "reputable_secondary":
      return "Secondary Reference";
    default:
      return "Public Reference";
  }
}

export function SourcesPanel({
  sources,
  retrievedAt,
  limitations = [],
  defaultOpen = false,
}: {
  sources: SourceRef[];
  retrievedAt: string;
  limitations?: string[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  // Deduplicate by URL and never expose internal sourceRefIds like "src_occ_1" or "src_cat_1"
  const uniqueSources: SourceRef[] = [];
  const seenUrls = new Set<string>();
  for (const src of sources) {
    if (!src?.url || seenUrls.has(src.url)) continue;
    seenUrls.add(src.url);
    uniqueSources.push(src);
  }

  const refCount = uniqueSources.length;

  return (
    <section
      aria-label="Official references and verification details"
      data-testid="sources-panel"
      className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 p-4 sm:px-5 text-left cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[var(--marg-forest)] dark:text-[var(--marg-lime)]"
            aria-hidden="true"
          />
          <span className="text-sm font-semibold text-[var(--marg-text)]">
            {refCount} official {refCount === 1 ? "reference" : "references"} used
          </span>
          <span className="text-xs text-[var(--marg-text-muted)]">
            · Checked {formatDisplayDate(retrievedAt)}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
          <span>{open ? "Hide sources" : "View sources"}</span>
          {open ? (
            <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
        </span>
      </button>

      {open && (
        <div className="space-y-4 border-t border-[var(--marg-border)] p-4 sm:p-5 text-xs">
          {uniqueSources.length === 0 ? (
            <p className="text-[var(--marg-text-muted)]">
              No external references were attached to this report.
            </p>
          ) : (
            <ul className="space-y-2">
              {uniqueSources.map((src) => (
                <li
                  key={src.url}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-3.5 py-2.5"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-[var(--marg-text)]">{src.title}</p>
                      <Badge variant="navy" className="text-[10px]">
                        {formatPublisherTypeLabel(src.publisherType)}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-[var(--marg-text-muted)]">
                      {src.publisher} · {src.domain}
                      {src.publicationOrValidityDate
                        ? ` · Date/Validity: ${src.publicationOrValidityDate}`
                        : ""}
                    </p>
                  </div>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                  >
                    <span>Open source</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}

          {limitations.length > 0 && (
            <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3 text-[var(--marg-text-muted)]">
              <p className="font-semibold text-[var(--marg-text)]">Verification notes &amp; caveats</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {Array.from(new Set(limitations)).map((lim, idx) => (
                  <li key={idx}>{lim}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
