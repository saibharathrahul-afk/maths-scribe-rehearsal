# Vercel production deployment ? 30 November 2026

**Verified public production URL:** https://maths-scribe-rehearsal.vercel.app/

Deployed using the existing authenticated Vercel account `saibharathrahul-afk`, scope `saibharathrahul-afk`, confirmed **Hobby/free**. No purchase, Pro trial, plan upgrade, custom domain or paid generator was used. The existing [ChatGPT-hosted app](https://maths-scribe-rehearsal.hardyoak.chatgpt.site/) remains unchanged and returned HTTP 200 after this deployment. The unrelated existing Vercel project was not changed.

## Deployment identity and source

- Project: `maths-scribe-rehearsal` (`prj_gD0gOJmCrYfHIoBHrUnasWVXYXDU`).
- Deployment: `dpl_7HHN1bubsMHhAKpUEqB1y6bUMNd8`, production, confirmed `READY` by CLI inspection.
- Immutable deployment URL: https://maths-scribe-rehearsal-aghkcy37l-saibharathrahul-afk.vercel.app
- Source: GitHub `main` commit `3188af3e1264f45afbb449a8e35e81302f5656bf`, exported using `git archive` into ignored `release-local/vercel-production-3188af3`. This documentation update follows the deployed source; frontend code is unchanged.
- CLI: 68.0.0, production archive upload, 139 files / 1,264,041 bytes. Deployment metadata records `sourceCommit`. No Git integration was connected, so future GitHub pushes do not automatically redeploy this project.
- Build machine: plan-default basic, 2 vCPU / 8 GiB. Project selected Node 26.x from the existing `>=24.18.0` engine range; the remote build succeeded. Local preflight used Node 24.18.0. Vercel warns the broad range may select future majors.

The first non-archive upload stalled before registering a deployment and was stopped. The retry used `--archive=tgz` against the same project and produced the single successful deployment above. No application fix was needed.

## Configuration and privacy

Framework **Vite**, root `.`, install **`npm ci`**, actual build **`npm run build`** (`tsc --noEmit && vite build`), output **`dist`**. Remote logs confirmed the install and build commands. No dependency or frontend changes were required. Settings are explicit in `vercel.json`; see [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build).

The clean source export and deployment inputs contain no private WAV/MP3/video recordings, environment files or ChatGPT Site identity. `.vercelignore` excludes private media, local configuration and evidence from uploads. `.vercel/` is ignored. Do not deploy the owner's working `dist`, which may contain held recordings. No environment variables or secrets were configured or uploaded.

Vercel hosts the static app. `GET /api/saathi` rewrites to static diagnostics reporting `mode: local`, `adapterConfigured: false`; it is not an adapter POST endpoint. The optional Node/Compose adapter remains intact in `server/`, with its server-only environment contract unchanged. Do not add adapter/provider keys to this static deployment or expose them through `VITE_`. Ask Saathi remains local catalog guidance; **live AI is not active**. No target, expression draft or recording is sent to a provider.

## Verified public behavior

All checks used the production alias anonymously, without Vercel login cookies, authentication bypass or a secret URL. CLI metadata lists Vercel authentication protection, but the public production alias independently served the app with HTTP 200; no protection change was necessary. Preview/deployment-specific URLs may follow different protection settings.

- Initial load and refresh: HTTP 200; `isSecureContext: true`. Header `Permissions-Policy: microphone=(self), camera=()`; browser confirmed same-origin microphone allowed and initial permission `prompt`.
- JavaScript, CSS and both role SVG illustrations: HTTP 200 with correct MIME types, followed by valid conditional cache responses after refresh. No page exceptions, failed HTTP responses or external-origin requests in the smoke journey.
- `/api/saathi`: HTTP 200, JSON content type, local/unconfigured payload.
- **22 hosted browser checks passed** across desktop and narrow projects. These covered five-language omitted-media disclosure without nonexistent audio requests, no-local-voice text fallback, matching-local-voice Play/Stop (mocked synthesis), recording/replay, hidden-target handoff, clarification preserving clip and draft, mismatch, retry and matching comparison.
- The same suite covered Saathi opening/suggestions, unsupported questions, stage guidance, private-target protection, keyboard focus/Escape, replay cancellation, requested Read aloud errors and mobile controls. Viewports included 320px-wide, keyboard-sized and enlarged-text cases.
- Simulated encoded silence and denied/missing/busy-device recovery passed in both projects. Empty handoff remained unavailable after recording errors.
- Separately, Chrome enforced microphone denial through CDP in an isolated context. Permission became `denied`; the actual app showed ?Microphone access was blocked. Allow access in your browser, then try again.?, exposed Try microphone again and prevented empty handoff. This was browser-enforced denial, not a mocked getUserMedia exception or a physical-device check.
- Public desktop, mobile Saathi and denial screenshots were captured; desktop/mobile layout screenshots were inspected.

Evidence: [public smoke report](../evidence/vercel-public-2026-11-30/public-checks.json), [22-test browser log](../evidence/vercel-public-2026-11-30/browser.log), [desktop](../evidence/vercel-public-2026-11-30/desktop.png), [mobile Saathi](../evidence/vercel-public-2026-11-30/mobile-saathi.png), [mobile denial](../evidence/vercel-public-2026-11-30/denial-mobile.png). Earlier [local preflight](../evidence/vercel-preflight-2026-11-30/RESULTS.md) passed the build, 25 unit checks and 3 optional-adapter checks.

The smoke harness initially used the wrong Chrome permission descriptor; correcting the harness to `microphone` passed. Application/deployed code was unchanged. Test helper imports used a temporary Node-only preload setting `globalThis.__BUNDLED_AUDIO_FILES__ = []`, matching the deployed empty inventory; browser code used its actual build inventory.

## Media verification limits

Recording/replay tests used Chromium synthetic microphone input; matching local speech was mocked. Device errors were simulated DOMExceptions. The separate denial check used browser permission control. **Real microphone intelligibility, speaker/headphone output, visible native Allow/Block prompts, device reconnects, screen-reader usability and human language/pronunciation approval remain unverified.** No hardware or accessibility certification is claimed. The site ships no provider narration: audible narration needs a matching installed local voice; structural text remains available.

## Future deployments

Reuse this project and confirmed Hobby scope. Export the intended committed Git source into a new clean ignored directory, verify no private audio/secrets, then link/deploy to `maths-scribe-rehearsal` using the official CLI and `--prod --archive=tgz`. Retain existing build settings. Do not change `.openai/hosting.json` or invoke ChatGPT Sites deployment tools for a Vercel update. Verify the public production alias after each release and record the deployed source SHA. GitHub pushes alone currently do not deploy.

Repeat the hosted checks with `PRACTICE_URL=https://maths-scribe-rehearsal.vercel.app`, `SOURCE_ONLY_TEST=1` and the empty-inventory Node preload for `submission-audit.spec.ts`:

```powershell
npx.cmd playwright test tests/e2e/source-only.spec.ts tests/e2e/saathi.spec.ts tests/e2e/submission-audit.spec.ts --output=test-results/vercel-public
```
