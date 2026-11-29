# Release preparation - 29 November 2026

Historical preparation snapshot. Public source and HTTPS deployment were subsequently completed; use [current submission checklist](SUBMISSION_CHECKLIST.md) and [live deployment evidence](LIVE_DEPLOYMENT.md) for current readiness. Team names and public lead contact are now supplied. Private contact values are not stored here.

## Ready locally

- Manual-testing app started and HTTP 200 checked at **http://127.0.0.1:5173/**. It uses the existing local audio; no feature or cosmetic changes were made. Do not refresh a session with valuable recordings/drafts.
- MIT applies only to original project code. Third-party dependencies and audio are explicitly excluded. Dependency and exact 258-file audio inventories are prepared.
- Git initially had no commits, tracked files or remotes. Existing author identity is configured. Git Credential Manager verified the GitHub account `saibharathrahul-afk` and repository scopes without exposing its credential. `gh` is absent; Git/API can use the existing credential. The first sandbox-only credential check could not read it; the subsequent authenticated check succeeded.
- Prospective publication files were scanned for known local secret values and common credential/private-key patterns, with no findings. Local `.env` files and generated provider caches are excluded. No extra media/private practice-recording file was found in the candidate. The 258 bundled WAV/MP3 assets are preserved on disk and excluded from the initial code-only commit, so unresolved audio does not enter its history. There was no earlier Git history to scan.
- The complete working audio remains in the local deployment package only. Source-only Git publication would lack curated audio; it is intentionally not published as a complete release.
- [Final demo plan](../DEMO_SCRIPT.md) is continuous **175 seconds**, not a measured rehearsal. [Slide manuscript](SUBMISSION_DECK.md) covers users, explicit market assumptions, dependencies/cost/fallbacks, launch and current/future boundaries. [Eight-page PDF](../output/pdf/Maths-Scribe-Rehearsal-Submission.pdf) was rendered and every page visually inspected; text extracted from all pages.
- [Static package](HTTPS_DEPLOYMENT.md) prepared under ignored `release-local/site/dist`: 274 files, 88,500,928 bytes total, largest asset 777,928 bytes. Local package smoke check passed welcome rendering, local Saathi JSON and no page exceptions. This is **not public HTTPS verification**. No source/audio was uploaded to Sites or any host.
- Existing audit results were reused because runtime source, dependencies and styling are unchanged. Affected document/link/timing checks and script syntax/package smoke checks passed. Extending link validation exposed its root-relative assumption; the checker now resolves links relative to each source document and passes for the release subdirectory too. No broad runtime test rerun was needed.

## Short manual checklist - all results still unverified

1. In Windows, select/unmute the default input and intended output/headphones; confirm the input meter moves. Allow this localhost site in Chrome/Edge. Play question audio and verify real output.
2. Record a spoken sentence, stop, replay and assess intelligibility. Confirm Stop audio works. Hand off, request a clarification and verify the original recording and scribe draft remain.
3. Use only Tab/Shift+Tab, Enter/Space and Escape through recording, handoff, entry, confirmation, retry and Saathi. Check visible focus and restoration after dialogs. Repeat with NVDA and record actual announcement results separately.

## Precise remaining blockers

1. **Audio distribution:** owner has not confirmed any audio release. 43 Zira English WAVs need generation-machine/output rights or replacement; 43 ElevenLabs Kannada MP3s need generation-time plan/output entitlement (owner checking, no separate permission reported); 172 original regional eSpeak WAVs need owner publication approval with the retained output/licence provenance. Exact paths/hashes are in [AUDIO_INVENTORY.json](AUDIO_INVENTORY.json). Official Eleven v3 GA predates generation; no assumption about account-plan rights is made. [Smallest replacement proposal](AUDIO_RIGHTS.md#smallest-replacement-proposal-not-applied) is documented, not applied. No paid generation occurred.
2. **Public verification:** no repo/deployment URL exists because publishing the complete app would distribute held audio. Sites authentication is available, and the static package is prepared; actual public playback, secure-context headers and real permission prompt remain unverified until an authorised rights-cleared deployment exists.
3. **Submission completion:** the supplied lead/member names and public lead email are recorded in SUBMISSION_CHECKLIST.md. Team name/additional roles if required, portal-specific fields, a timed rehearsal/video and actual hardware/screen-reader/native-language review remain pending. The PDF content is ready; these fields and any portal-mandated format/page limit must be finalised before submission. Market range is a transparent planning scenario, not validated demand.

The app is for practice, not live examination use. Saathi remains local help, regional speech quality varies, and no certification/participant validation is claimed.
