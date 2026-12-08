# Architecture — Skill Gap Analyzer for PMKVY

## Modular Monolith
Built with Next.js App Router (React + TypeScript), Tailwind CSS, shadcn/ui primitives, Mongoose (MongoDB Atlas), Zod, and the official `@google/genai` SDK.

```text
Browser (React + PDF.js + Mammoth)
  ├─ Local PDF/DOCX text extraction (no file bytes persisted)
  ├─ Consent-gated POST /api/resume/extract
  └─ Same-origin API calls (HttpOnly session cookie)
       ▼
Next.js Route Handlers (/api/*)
  ├─ Zod request validation + rate limiting + session verification
  ├─ Mongoose models (sessions, candidateProfiles, analysisReports, savedOpportunities)
  └─ AI & Research Orchestrator (server-only)
       ├─ @google/genai structured output (Zod-validated)
       ├─ Google Search grounding (live source URLs + citation metadata)
       └─ URL Context / safe source verification (no static course catalogue)
```

## Key Boundaries
- **No static catalogue**: No `courses.json`, `programmes.json`, or global `courses` MongoDB collection. Each report stores only a per-report source evidence snapshot for auditability.
- **Session isolation**: All profile, report, and saved-opportunity queries are strictly scoped by `ownerSessionId` derived from the HMAC-verified `HttpOnly` cookie.
- **Zero numerical scores**: Comparison items classify each requirement individually into `evidenced`, `partially_evidenced`, `not_evidenced`, or `needs_review`.
