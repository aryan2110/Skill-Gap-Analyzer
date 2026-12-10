# Privacy & Data Handling Policy

## Anonymous Sessions
- First visit creates a cryptographically random opaque session token stored in an `HttpOnly`, `SameSite=Lax` (and `Secure` in production) cookie.
- Only an HMAC-SHA256 hash of the token (using server-only `SESSION_TOKEN_PEPPER`) is stored in MongoDB (`sessions` collection).
- Sessions expire automatically via a MongoDB TTL index (`expiresAt`). Clearing browser cookies or switching devices makes anonymous history inaccessible.

## Minimal Data Collection
- **Resume files are never stored**: PDF and DOCX parsing happens locally in the user's browser (`pdfjs-dist` / `mammoth`). Uploaded bytes are never persisted to disk or MongoDB.
- **No raw text persistence by default**: Raw extracted resume text and raw pasted job descriptions are transient for the AI extraction request and are not stored in MongoDB.
- **No PII in profile schema or search queries**: Phone numbers, personal email addresses, home addresses, government IDs, dates of birth, and photos are excluded from the `CandidateProfile` schema and stripped/omitted from all search queries.
- **Explicit AI consent**: Before sending resume-derived text to Gemini, the UI presents a clear disclosure and requires explicit user confirmation.

## Data Deletion
- Users can delete:
  - their saved candidate profile (`/app/profile`),
  - individual analysis reports (`/app/reports`),
  - saved opportunities (`/app/saved`), or
  - their entire anonymous session and all associated records ("Start fresh / delete my data" in `/app/privacy`).
- Session-based ownership is enforced server-side on every read, update, and delete operation.
