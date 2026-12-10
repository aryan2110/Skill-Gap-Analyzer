# API Contracts

All routes are same-origin Next.js App Router handlers under `/api/*`. All requests and responses are validated with Zod.

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/health` | `GET` | Service health and capability flags |
| `/api/session` | `GET`, `POST`, `DELETE` | Check, create/refresh, or delete anonymous session + all data |
| `/api/profile` | `GET`, `PUT`, `DELETE` | Read, save, or delete session-scoped `CandidateProfile` |
| `/api/resume/extract` | `POST` | Consent-gated AI extraction of `CandidateProfileDraft` |
| `/api/targets/occupations` | `POST` | Live grounded search for occupation/qualification options |
| `/api/targets/occupation-requirements` | `POST` | Normalize selected occupation into `TargetRequirements` |
| `/api/targets/jd` | `POST` | Extract `TargetRequirements` from pasted job description |
| `/api/analysis/compare` | `POST` | Score-free 4-status `ComparisonReport` |
| `/api/analysis/research` | `POST` | Live PMKVY/NSQF search, URL Context, fact extraction, and recommendations |
| `/api/reports` | `GET`, `POST` | List or save session-scoped `AnalysisReport` |
| `/api/reports/[id]` | `GET`, `DELETE` | Read or delete a single session-scoped `AnalysisReport` |
| `/api/saved` | `GET`, `POST` | List or bookmark `SavedOpportunity` items |
| `/api/saved/[id]` | `DELETE` | Remove a bookmarked `SavedOpportunity` |
