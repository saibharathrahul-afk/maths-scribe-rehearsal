# Vercel deployment — 30 November 2026

Status: **prepared, blocked on Vercel login; no verified Vercel URL**. Official CLI 68.0.0 `whoami` returned `login_required` (saved login invalid or expired). No Vercel project or deployment was created, no plan was changed, and no purchase was made. The existing [ChatGPT-hosted app](https://maths-scribe-rehearsal.hardyoak.chatgpt.site/) was not modified; its historical verification is in [LIVE_DEPLOYMENT.md](LIVE_DEPLOYMENT.md).

## Configuration

- Repository: `https://github.com/saibharathrahul-afk/maths-scribe-rehearsal`, root directory `.`; inspected source `d023a45f361fec4d80c8e10c1b6b6316b8fa365f` matched GitHub `main`.
- Framework: Vite. Install: `npm ci`. Actual build: `npm run build`, which runs `tsc --noEmit && vite build`. Output: `dist`. Use Node 24.x satisfying the package's `>=24.18.0` requirement. No dependency changes were needed.
- `vercel.json` configures build/output explicitly, same-origin microphone policy, static local-help diagnostics and SPA refresh fallback. Existing frontend code and styling are unchanged.
- Vercel serves static files only. `GET /api/saathi` maps to `public/deployment/saathi-status.json`, reporting `mode: local`, `adapterConfigured: false`. This is diagnostics, not a server-side adapter or supported POST endpoint. The existing optional Node adapter and Compose setup remain intact; see [server documentation](../server/README.md). Ask Saathi always uses local catalog guidance. No live AI is enabled.
- No environment variables are needed. Do not configure `SAATHI_ADAPTER_KEY`, provider credentials or `VITE_` secrets for this deployment. Browser recordings stay in the session.
- `.vercel/` is ignored. `.vercelignore` excludes private media, local environment/configuration, tests' artifacts and development material from CLI uploads. Always deploy a clean Git source export/checkout, because the owner's ignored local audio must not enter the build's media inventory. Do not deploy the working folder's existing `dist` or any old packaged build.

These settings follow [Vercel's build configuration](https://vercel.com/docs/builds/configure-a-build) and [Vite deployment guidance](https://vite.dev/guide/static-deploy.html).

## Exact login step

In Windows PowerShell, run:

```powershell
Set-Location C:\Users\lenovo\Desktop\wisperxai
npx.cmd --yes vercel@68.0.0 login
```

Open the URL printed by the CLI and approve its displayed device code in your own browser. Do not paste a token or credentials into chat. Tell the agent when login completes. Login alone does not deploy or change a plan.

## Resume after login

1. Run `npx.cmd --yes vercel@68.0.0 whoami` and inspect available account/team plans. Use an existing **Hobby/free** scope only. Do not create a Pro trial, upgrade or buy a domain. If no free scope is available, stop and report it.
2. Refresh `release-local/vercel-source` from the final committed source in a new clean directory; the prepared export is a local preflight snapshot. It has no private audio, secrets or Site identity. Build there using the configuration above. Prefer Git-based import of the authorized GitHub repository if available; otherwise use the CLI with that clean source directory.
3. Inspect existing Vercel projects first. Link the intended project if one exists; avoid overwriting unrelated deployments. For a new project, select the confirmed Hobby scope and name `maths-scribe-rehearsal`. Deploy with the official CLI's `--prod` option after checking its project/build settings. Do not invoke any ChatGPT Sites deployment or change `.openai/hosting.json`.
4. Record the actual HTTPS URL returned by Vercel, final source SHA, free scope/plan and deployment status. Check it anonymously; a login-protected deployment is not the requested public app. Do not invent a likely `.vercel.app` URL.
5. Verify the public checks below, update this document and README with the accessible URL and observed results, then commit/push documentation. Preserve honest limitations for hardware and speech output.

## Verification

Local preflight uses a fresh Git export at `release-local/vercel-source`, with existing installed dependencies reused through an ignored `node_modules` junction. The production build passed; no WAV/MP3/video files are present in the output. This is **local evidence, not Vercel verification**. The larger-than-500-kB JS chunk notice is a build warning; build succeeds.

Selected unit tests: 25 passed across expression/session/capture/Saathi. Optional server-adapter checks: 3 passed, including constrained payloads and failure recovery. Browser results and a local asset smoke report are recorded in [preflight evidence](../evidence/vercel-preflight-2026-11-30/RESULTS.md).

After deployment, run existing tests against the returned URL:

```powershell
$env:PRACTICE_URL = 'https://ACTUAL-RETURNED-HOST'
$env:SOURCE_ONLY_TEST = '1'
npx.cmd playwright test tests/e2e/source-only.spec.ts tests/e2e/saathi.spec.ts --output=test-results/vercel-public
```

Also run `tests/e2e/submission-audit.spec.ts` with a temporary Node-only preload setting `globalThis.__BUNDLED_AUDIO_FILES__ = []` for its imported content helpers. This must match the clean build's real empty inventory; do not modify browser code. It verifies simulated silence and denied/missing/busy-device recovery on desktop and narrow viewports.

Public acceptance checks still pending:

- Anonymous initial load and refresh; HTTPS/secure context and same-origin microphone policy.
- JS, CSS and role illustrations return success with correct MIME types; no page errors or unexpected external requests. Static Saathi status reports local/unconfigured.
- Missing-media disclosure across five languages, matching local-voice fallback and no-voice structural text. Mocked synthesis demonstrates control behavior only.
- Recording/replay, student-to-scribe privacy, clarification preserving clip/draft, mismatch, retry and match comparison.
- Denied/missing/busy microphone recovery and prevention of empty handoff. Synthetic input and mocked errors are simulations; browser-enforced denial should be separately identified.
- Mobile layout and Saathi controls, keyboard behavior, stage guidance and target privacy, including 320-pixel-wide/keyboard-sized layouts.

Physical microphone intelligibility, speaker/headphone playback, visible native permission prompts, hardware reconnects, screen-reader usability and human language approval remain manual checks. Neither fake-device recording nor mocked synthesis proves real hardware works. No accessibility certification or live AI capability is claimed.
