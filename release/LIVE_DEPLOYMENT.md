# Live HTTPS deployment - 29 November 2026

**Public URL:** https://maths-scribe-rehearsal.hardyoak.chatgpt.site/

**Current version: 2 (Ask Saathi UX update).** App source `55e2a0f`; hosting source `6ef5e71cced39087399d956fe75769e3a0118175`. The existing public Site/audience were preserved. The clean build, 20 hosted browser checks, ten helper axe states and current asset/refresh/permission smoke checks passed. See [current evidence and limits](SAATHI_UX.md#verified-public-deployment). The version-1 deployment record below is retained as history, not a claim that the UI still shows its earlier helper.

Published through the existing authenticated Sites account, version 1, public access. No purchase, paid generator, custom domain, plan upgrade or credentials upload was used. Site ID: `appgprj_6b0c226714f081918719da4ab51dab47`; saved source commit: `efa22e290ac9c759cfd6c99da559086be47e539c`. The deployment source was a separate clean export of public GitHub commit `6f8a04502eb2bdf8ffd38af882f5f80870f3fe1b`, plus `.openai/hosting.json` and a hosting-only script that emits local Saathi status JSON. Frontend code and styling are unchanged.

The isolated checkout is `release-local/https-deploy`; its tracked `.openai/hosting.json` retains the Site identity. Reuse that ID for future Sites updates. Do not create a second Site or rebuild the owner's audio-bearing working checkout for public hosting. The hosting source repository contains only the public source export; its credential was passed through hidden stdin, never a file or command argument. All 258 held recordings remain on the owner's machine. The final deployment archive contains no WAV/MP3/video or `.env` files.

## Actual public checks

- Anonymous HTTPS navigation returned 200; reload returned to the welcome screen. Chrome reported `isSecureContext: true`, self microphone policy allowed, and initial microphone permission `prompt`.
- JavaScript, CSS and both role SVGs returned 200 with correct MIME types and byte-for-byte SHA-256 matches to the prepared build. No page exceptions, failed HTTP responses or external-origin requests were observed in the smoke journey.
- `/api/saathi` returned `mode: local`, `adapterConfigured: false`; no live AI/provider call was configured.
- Browser-enforced denial in the isolated Chrome context reported permission `denied`. Recording displayed the actual blocked-access recovery message, focused the alert, showed Try microphone again and did not allow an empty handoff. This used CDP permission control, not a mocked getUserMedia error and not a physical microphone.
- **14 desktop/narrow hosted tests passed.** They covered omitted-media disclosure for all five languages without nonexistent media requests/false Playing states, local-voice Play/Stop using mocked speech, synthetic recording/replay, hidden-target handoff, clarification with preserved clip/draft, mismatch, retry and success; encoded silence; simulated denied/missing/unreadable-device recovery after a language change. Browser recording used fake-device synthetic input. It does not prove audible physical output.
- Fresh desktop welcome and mobile denial screenshots were inspected. [Smoke report](../evidence/https-deployment-2026-11-29/public-checks.json), [browser log](../evidence/https-deployment-2026-11-29/browser.log), [desktop](../evidence/https-deployment-2026-11-29/public-desktop.png), [denial](../evidence/https-deployment-2026-11-29/public-denial-mobile.png).

The first test-run attempt could not import a Vite-defined constant into Node-side test helpers. A temporary test preload supplied the deployed empty inventory to those Node imports; browser code still used its actual built inventory. The first permission assertion addressed Chrome's default context instead of the isolated test context; using its actual context ID verified denied state. Neither issue required an application or deployed-code change. Cookies and credentials are excluded from saved reports.

## Still unverified

Physical microphone intelligibility, speaker/headphone output, the visible native Allow/Block prompt, device unplug/reconnect, screen-reader usability and human language/pronunciation approval were not performed. The browser's initial `prompt` state is not a visual prompt check. The site intentionally ships no provider narration: app speech needs an installed matching local voice; structural text and user recording/replay remain available. A reproducible English narrated video still needs a verified device voice or the [minimum permitted team recordings](ENGLISH_DEMO_RECORDINGS.json), permission/review/integration and a timed human rehearsal. No accessibility certification is claimed.
