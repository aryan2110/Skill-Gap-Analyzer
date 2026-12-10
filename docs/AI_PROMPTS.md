# Structured Runtime AI Prompts

All AI calls use versioned prompt definitions in `src/lib/ai/prompts/index.ts`, paired with Zod schemas in `src/lib/ai/schemas/`.

| Prompt ID | Purpose | Output Contract |
| --- | --- | --- |
| `resume-profile.v1` | Extract structured profile from transient resume text (no PII) | `CandidateProfileDraftSchema` |
| `occupation-discovery.v1` | Discover occupation/qualification options from live search | `OccupationDiscoveryResultSchema` |
| `occupation-requirements.v1` | Normalize selected occupation into target requirements | `TargetRequirementsSchema` |
| `jd-requirements.v1` | Extract requirements from pasted JD with quotes | `TargetRequirementsSchema` |
| `skill-comparison.v1` | Score-free 4-status comparison against profile | `ComparisonReportSchema` |
| `programme-search.v1` | Build PII-free queries for PMKVY/NSQF/NQR search | Query list |
| `source-fact-extraction.v1` | Extract verified facts with independent claim states | `SearchResearchResultSchema` |
| `course-recommendations.v1` | Explain & map verified records to user gaps | `CourseRecommendationResultSchema` |

Prompt version metadata is stored on `candidateProfiles` and `analysisReports` for auditability.
