# Deployment Guide (Render + MongoDB Atlas)

## Prerequisites
1. **MongoDB Atlas**:
   - Create a dedicated cluster and separate database users for staging (`skill_gap_analyzer_staging`) and production (`skill_gap_analyzer`).
   - Grant `readWrite` on the target database only.
   - Configure IP access list (or Render outbound IPs / Atlas VPC peering).
2. **Gemini API**:
   - Obtain an API key from Google AI Studio / Vertex AI Gemini API.
   - Verify your key and tier support `GEMINI_MODEL` (default `gemini-3.5-flash-lite`) with Google Search grounding and URL Context.

## Environment Variables (Server-Only)
Configure these in Render Dashboard -> Service -> Environment (never commit `.env` or put secrets in `render.yaml` or `NEXT_PUBLIC_*`):

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Server-side Gemini API key |
| `GEMINI_MODEL` | Yes | Model ID (default `gemini-3.5-flash-lite`) |
| `MONGODB_URI` | Yes | MongoDB Atlas SRV connection string |
| `MONGODB_DB_NAME` | Yes | Database name (e.g. `skill_gap_analyzer`) |
| `SESSION_TOKEN_PEPPER` | Yes | Random 32+ char secret for HMAC-hashing session tokens |
| `APP_BASE_URL` | Yes | Public HTTPS origin (e.g. `https://your-app.onrender.com`) |
| `NODE_ENV` | Yes | `production` |
| `MAX_RESUME_BYTES` | No | Max resume size in bytes (default `8388608`) |
| `AI_REQUEST_TIMEOUT_MS` | No | Per-call AI timeout in ms (default `30000`) |

## Render Node Web Service Setup
- **Build Command**: `npm ci && npm run build`
- **Start Command**: `npm run start -- -H 0.0.0.0 -p ${PORT:-3000}`
- **Health Check Path**: `/api/health`
- **Node Engine**: `>=20.11.0`

## Post-Deploy Smoke Test
1. Visit `GET /api/health` — verify HTTP `200` and `"status": "ok"`.
2. Visit `/` and click **Get started** — verify anonymous session cookie is set (`HttpOnly`, `Secure`, `SameSite=Lax`).
3. Run a test resume extraction and confirm MongoDB writes a `sessions` and `candidateProfiles` document.
4. Run an occupation search and confirm live source citations load with real retrieval dates.
