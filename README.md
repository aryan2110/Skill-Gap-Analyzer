# Skill Gap Analyzer for PMKVY

**Career insights and PMKVY learning pathways** — an anonymous, evidence-first skill-gap analyzer built with Next.js App Router, TypeScript, Tailwind CSS, MongoDB Atlas (Mongoose), and Gemini (`@google/genai` with Google Search grounding and URL Context).

## Key Features
- **Anonymous browser sessions**: `HttpOnly` cookie with HMAC-SHA256 hashed tokens in MongoDB and TTL expiration.
- **Browser-side resume parsing**: PDF (`pdfjs-dist`) and DOCX (`mammoth`) text extraction locally in the browser; file bytes are never stored.
- **Two target modes**: Live occupation discovery (official NQR/NSDC/Skill India sources) and pasted job description extraction.
- **No numerical score**: Requirement-by-requirement comparison (`evidenced`, `partially_evidenced`, `not_evidenced`, `needs_review`).
- **Live PMKVY discovery (no static catalogue)**: Dynamic Google Search grounding + URL Context + source verification at request time.

## Setup
1. Copy `.env.example` to `.env.local` and fill in `GEMINI_API_KEY`, `MONGODB_URI`, and `SESSION_TOKEN_PEPPER`.
2. Install dependencies: `npm install`
3. Run development server: `npm run dev`
4. Run full verification gate: `npm run verify`
5. Run Playwright E2E tests: `npm run e2e`

See `docs/DEPLOYMENT.md` for Render deployment instructions.
