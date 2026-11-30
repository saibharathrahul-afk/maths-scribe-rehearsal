# Optional Saathi adapter

Vercel deployment is static: it does not run this Node/Compose service. On Vercel, `GET /api/saathi` is rewritten to static diagnostics reporting `mode: local`, `adapterConfigured: false`; it is not an adapter POST endpoint. The existing service and its optional server-only configuration remain available through Compose. Do not add adapter credentials to Vercel for this static deployment. See [Vercel deployment](../release/VERCEL_DEPLOYMENT.md).

The current user-facing Ask Saathi panel always uses local guidance and does not discover/call this adapter. Configuration/status remain developer diagnostics at `/api/saathi`; no Local help heading, adapter availability message or opt-in switch is shown in the panel. The API contract/tests below remain available for development, but configuring it does not turn the current panel into live AI. Local guidance receives only the workflow stage; targets, exercise IDs, drafts and recordings are not passed to it. The panel displays Read aloud/Stop status only when requested or blocked by recording/audio mode.

Core local help works without this service, credentials or a network connection. Compose runs this service internally and proxies `/api/saathi` through the same localhost origin. It has no published port and no access to targets, drafts or recordings. Help is English only.

Default: `GET /api/saathi` reports `mode: local`, `adapterConfigured: false`. No provider call occurs. This response is for developer diagnostics; the current panel remains local.

To configure an existing **server-side adapter**, supply `SAATHI_ADAPTER_URL` (HTTPS) and `SAATHI_ADAPTER_KEY` as server environment variables, then recreate the help service. Never use `VITE_` variables or put credentials in source/build arguments. Keep any local environment files ignored. These values are runtime-only; Compose's help container environment is visible to local Docker administrators.

The adapter contract is intentionally constrained: POST JSON `{ "topic": "fraction", "allowedReplyIds": ["fraction"] }` with a server-only bearer key. The adapter must return `{ "replyId": "fraction" }`. Valid topics are `start`, `fraction`, `audio`, `clarification`, `retry`, `privacy`, `general`. Raw user questions, exercise identifiers, session stages, target descriptions and conversation history are never forwarded. Privacy requests are always handled locally. Raw AI text is discarded; only the matching approved catalog reply can be displayed. This is an optional AI adapter hook for approved guidance, not open-ended generated chat or a bundled provider integration.

The endpoint rejects extra request fields, bounds incoming requests, rate limits calls, uses a six-second upstream timeout, rejects redirects and invalid reply IDs, and returns sanitized failures to developer clients. The current panel is independent of these requests and always retains local guidance. No assistant action mutates session state; retry, end and comparison remain user-operated existing controls. Read aloud is optional local English device speech through the app controller; no cloud speech or voice recording/transcription is added.

Checks: `node --test server/saathi.test.mjs`; app and browser checks are under `tests/saathi.test.ts` and `tests/e2e/saathi.spec.ts`.
