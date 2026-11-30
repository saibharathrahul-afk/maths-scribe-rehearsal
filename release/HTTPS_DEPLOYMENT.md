# HTTPS deployment preparation

For the separately requested Vercel deployment, follow [current Vercel preparation/status](VERCEL_DEPLOYMENT.md). It uses the existing Vite build and leaves the ChatGPT-hosted deployment running.

**Now deployed:** https://maths-scribe-rehearsal.hardyoak.chatgpt.site/ — see [actual checks](LIVE_DEPLOYMENT.md). The preparation-only and no-public-URL statements below are historical. The deployed package excludes all held audio and retains local-voice/text fallbacks.

## Current source-only update

Public code publication is now authorised independently of held audio. A **new package built from clean Git source with zero audio binaries** can be deployed with truthful local-voice/text limitations. Never deploy `release-local/site/dist`, the earlier package with privately retained provider files. Build the source-only checkout; its Vite inventory must be empty, and verify `/audio` contains only JSON provenance. Use a new package destination such as `release-local/source-site/dist`. The held asset gate applies to provider recordings, not to this source-only package. Real public playback and microphone prompts remain separate checks. Earlier blocking/package statements below are historical.

Prepared for a **static deployment at the origin root**; app code/design unchanged. Do not host under a GitHub Pages repository subpath without separately checking asset paths. The current build uses root-relative paths for help discovery and manifests.

## Available authenticated account

Sites connector responded successfully to an owner-only read. No unrelated Site was edited. Git Credential Manager also verified a GitHub login with repository/workflow scopes; `gh` CLI is absent but not required for Git/API publication. No account credential is stored in this release pack.

## Blocking gate

The owner has explicitly withheld audio publication pending permissions. The prepared full build contains those same assets; public hosting would distribute them just as GitHub would. Therefore no build/audio was uploaded, no Site was registered/deployed and no public URL exists. No hosting purchase was made. See [AUDIO_RIGHTS.md](AUDIO_RIGHTS.md).

## Prepared package

Run `node scripts/prepare-static-release.mjs` after a passing build. It copies dist to the ignored `release-local/site/dist`, adds a **local-only** `/api/saathi` status response (`mode: local`, `adapterConfigured: false`) and static-host headers. This avoids an unnecessary help endpoint 404 while retaining existing local catalog replies. It does not add an AI adapter or change frontend logic. No user data, dev generators, `.env`, secrets or browser recordings are copied. The script checks asset sizes and writes `release-local/PACKAGE_REPORT.json`. A safety marker says publication is held; the package must not be pushed automatically.

Primary prepared route: new Sites static project using its existing authenticated connector, `static.directory: dist`. Create/persist a real project ID and use the Sites source/archive workflow only **after** rights are resolved. No placeholder ID or expected URL is a deployment result. Use its native public-access operation only with the user's existing public-release authorisation and resolved audio gate. Confirm no purchase/upgrade is required before completing deployment.

Alternative free tier: [Cloudflare Pages](https://www.cloudflare.com/products/pages/) with [documented limits](https://developers.cloudflare.com/pages/platform/limits/) (500 builds/month on Free, maximum asset 25 MiB, HTTPS). No Cloudflare account authentication is claimed. The static package is compatible with direct root deployment; no functions or paid storage are needed.

## Public verification to perform after authorised upload

1. Verify the returned URL is HTTPS and the browser reports `isSecureContext`; check the response's microphone Permissions-Policy permits self and test top-level navigation. Do not infer microphone access from HTTPS alone. Browser/OS permission and device availability also control capture [MDN](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia).
2. Run existing container-audio/practice tests against `PRACTICE_URL=<actual HTTPS URL>` with a distinct output directory. Label fake-device capture **simulated**; observe all five audio sources, completion, cancellation, target privacy, clarification and retry. Reject unexpected external requests.
3. Use a separate real Chrome/Edge profile without test flags. Confirm the actual Allow/Block prompt, denied recovery, real recording/replay and selected input/output. Verify Saathi stays local and that recordings/drafts are not uploaded. Keep this explicitly manual until someone performs it.

**Current public verification:** not performed; no public deployment exists. Existing localhost and clean Compose evidence does not prove public playback, hosted microphone behaviour, MIME/range serving or permission prompts.
