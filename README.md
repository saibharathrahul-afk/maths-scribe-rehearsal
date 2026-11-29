# Maths Scribe Rehearsal

Latest evidence: [fresh submission audit, 29 November](VERIFICATION.md#fresh-submission-audit--29-november-2026-current). Automated build, container and browser checks pass; real hardware, screen-reader and language approval remain pending. GitHub publication and demo video are still missing. The [PDF submission brief](output/pdf/Maths-Scribe-Rehearsal-Submission.pdf) is prepared; team/contact and portal-specific finalisation remain. Historical "left running" statements are not proof of current availability.

Release preparation: original code is [MIT licensed](LICENSE); third-party material and all audio are excluded. [Audio distribution remains held](release/AUDIO_RIGHTS.md). The [2:55 demo script](DEMO_SCRIPT.md), [slide manuscript](release/SUBMISSION_DECK.md) and [HTTPS package instructions](release/HTTPS_DEPLOYMENT.md) are prepared. No provider audio may be uploaded while permissions are unresolved.

The initial release-preparation commit excludes all WAV/MP3 binaries through `.gitignore`; it retains their manifests and exact hashed inventory. The working local files remain present. A fresh clone of that code-only candidate will lack curated audio and is **not a complete runnable release** until rights-cleared audio is supplied. Do not push an incomplete release as if it has the audited audio coverage, and do not force-add held binaries to Git history.

Female voice work is paused for submission. The pending Voice selector is hidden and practice always uses the existing recordings, including the working Kannada integration. Saved language choices are retained; stale female preferences return to current audio. Language changes preserve exercise progress and drafts. The [development sample tools](dev/elevenlabs-samples/FEMALE.md) are retained for later; no new generation is part of this pause.

A local React, TypeScript and Vite practice session for a blind/low-vision student and a human scribe. The human interprets the original audio; only the scribe's confirmed expression is compared. No API keys, accounts or backend are required.

There are now **ten fraction, bracket and power exercises**. Choose an exercise before starting. Retry keeps that target; **Next exercise** clears the round and advances, wrapping after exercise ten. All five language packs contain draft UI, validation, structural readings and ten specific contrast explanations. Text review, audio availability and pronunciation review are shown separately; see [CONTENT_REVIEW.md](CONTENT_REVIEW.md).

Submission pack: [SUBMISSION.md](SUBMISSION.md), [three-minute demo script](DEMO_SCRIPT.md), and [per-language audio-review checklist](AUDIO_REVIEW_CHECKLIST.md). Validate its local links, pending flags and timing plan with `node scripts/check-submission.mjs`. Regenerate the checklist from the current audio manifests with `node scripts/prepare-audio-review.mjs`.

## Start locally

Node 24.18+ and npm are required. The commands below use `npm.cmd` for Windows PowerShell; use `npm` on macOS/Linux.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open **http://127.0.0.1:5173/** (or **http://localhost:5173/**). The dev server binds only to loopback and requires port 5173 to be free. A microphone requires localhost or HTTPS and browser permission. No server-side microphone or key is needed. The first install needs network access; production assets, including core English narration, are bundled locally.

Environment: **none required** for local practice. Optional server-only `SAATHI_ADAPTER_URL` and `SAATHI_ADAPTER_KEY` configure an existing help adapter in Compose; leave unset for local Saathi. Vite dev/preview does not proxy that optional service and continues with local help. Never put keys in `VITE_` variables. `ELEVENLABS_API_KEY` in ignored `.env.elevenlabs.local` and `SARVAM_API_KEY` in the authoring shell are development-only generation inputs, not startup/deployment requirements. Do not invoke generators during release preparation. `PRACTICE_URL` and `PLAYWRIGHT_CHANNEL` are test-only overrides.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

## Try the two-attempt demonstration

1. Begin English private practice. Use headphones, acknowledge private listening, and explore the whole expression, numerator and denominator. The student may reveal the visual expression. The target is `(x + 1) / 2`.
2. Record a description, stop, replay and choose **Ready for my scribe**. Confirm the scribe handoff. The app removes the private target from the scribe screen.
3. As the scribe, replay the recording and enter `x + (1 / 2)`. Optionally ask for clarification: type a question, pass to the student, record a separate reply and pass back. Your original recording and entry remain intact.
4. Review the entry, listen to its meaning, then **Confirm and compare**. Choose **Listen to feedback** to hear: “The target divides the whole sum by two. Your entry divides only the one by two.” The relationship is also explained separately.
5. Choose **Try the same expression again**. Old recordings and entry are cleared. Hand back to the student, record again, then enter `(x + 1) / 2` as the scribe. Review and confirm to obtain a match. Spacing and redundant parentheses are accepted.

Do not auto-fill an answer into the scribe screen or use the original audio as a machine transcript. A denied or absent microphone keeps the student in the recording step with a recovery action; no fake recording is supplied by the app.

## Audio, privacy and accessibility

The user approved voice quality of the three original Kannada ElevenLabs samples. Kannada now prefers 43 validated complete MP3 utterances using the tested model/voice; all new clips still need listening review. The original Kannada WAVs and all other languages are preserved. See the [Kannada integration, inventory, caching and approval guide](dev/elevenlabs-samples/KANNADA.md). Start `node scripts/serve-sarvam-samples.mjs` and open **http://localhost:8082/** to review the full set and original [Sarvam samples](dev/sarvam-samples/README.md). Runtime and Compose need no API key.

The latest audio audit added explicit private Play/Stop controls, predictable cancellation and bounded loading/error reporting. It fixed old audio continuing after a part change and loading-message layout shifts during rapid clicks. Regional pronunciation remains unapproved; no replacement voice/provider or keys were added. See the latest [verification results](VERIFICATION.md) and [technical audio findings](AUDIO_PROVENANCE.md).

- All 215 original synthetic WAVs remain available. Kannada playback prefers 43 offline-generated ElevenLabs MP3s; English retains Zira and Tamil, Telugu and Malayalam retain their eSpeak voices. Curated playback needs no installed browser voice or keys. Other dynamic readbacks still need a matching local browser voice. Human text/audio/pronunciation review remains pending, apart from the user's scoped voice-quality approval of three Kannada samples. See [AUDIO_PROVENANCE.md](AUDIO_PROVENANCE.md).
- Choose **Screen reader first** to disable app narration; recordings can still be played explicitly. Every expression has a structural text reading. Tab/Shift+Tab and native keyboard controls operate the flow. Stop audio is available in the header.
- Recordings live in browser memory. No uploads, persistent storage or analytics are used. Retry/end discard recording URLs and session state. Refresh loses the session. Playback stops before recording; interrupted capture is offered for review.
- Shared-device privacy is cooperative: targets are bundled in the client, inspectable in devtools. The app cannot erase a screen reader's speech history or OS audio caches. Use headphones for private exploration.
- English, Kannada, Tamil, Telugu and Malayalam have complete **draft text** packs. Regional packs still require unreviewed-content acknowledgement. Bundled curated audio is available in all five; device voice availability is reported separately for other readbacks. Availability does not imply reviewed wording or pronunciation.
- Supported syntax: numbers, `x`, `+`, `-`, `/`, `^`, parentheses. Powers use integer literals 0–9. No multiplication/functions/equations. Structural mismatch is independent of mathematical equivalence; a bounded checker may return unknown rather than mislabel equivalent mathematics.

## Browser checks

```powershell
npm.cmd run test:e2e
```

The repository browser tests use installed Google Chrome and a test-only fake microphone. They cover the mismatch → retry → match demonstration, clarification, failure recovery, keyboard focus and desktop/narrow layouts. Screenshots go to `test-results/`. If Chrome is absent, install Playwright Chromium with `npx.cmd playwright install chromium`, then set `$env:PLAYWRIGHT_CHANNEL = 'chromium'` before running the tests. Fake audio does not establish real microphone quality, real permission UX, assistive-technology behavior or spoken intelligibility. See `VERIFICATION.md` for actual results.

To check fresh production startup after building, use a separate artifact directory:

Start `npm.cmd run preview -- --port 4173 --strictPort` in a separate terminal, then run:

```powershell
$env:PRACTICE_URL = 'http://127.0.0.1:4173'
npm.cmd run test:e2e -- --grep 'fresh startup' --output production-results
Remove-Item Env:PRACTICE_URL
```

When `PRACTICE_URL` is set, Playwright uses that existing server and does not start a fallback. Stop the preview terminal afterward. Avoid concurrent browser test runs sharing an output directory. Regenerate narration manifests with `node scripts/generate-manifests.mjs`; the optional Windows audio authoring script is documented in `CONTENT_REVIEW.md`.

## Docker Compose (verified)

Start Docker Desktop with Linux containers and a working Compose plugin, then run from the repository root:

```powershell
docker compose -p maths-scribe-submission up --build -d --wait
docker compose -p maths-scribe-submission ps
```

Open **http://localhost:8080/**. No `.env`, API keys or microphone mounts are required. The host browser handles microphone permission. Leave Compose running during manual testing; stop it when finished with `docker compose -p maths-scribe-submission down --remove-orphans`.

The clean build, healthy startup, read-only operation and five installed-Chrome checks passed on 27 November 2026. Those checks covered five language previews, target/mismatch/success playback completion, synthetic recording, clarification and successful retry. Human listening, real microphone quality, native-language review and participant screen-reader checks remain pending. See [VERIFICATION.md](VERIFICATION.md) for exact results and [SUBMISSION.md](SUBMISSION.md) for the clean verification procedure.

The multi-stage image serves static assets with unprivileged nginx on 8080. Compose exposes only loopback, uses a read-only filesystem and temporary `/tmp`, with no persistent volumes. Initial images and npm packages require network access. If Windows reports that `docker-credential-desktop` is missing, add your Docker Desktop installation's `resources\bin` directory to the terminal PATH and retry; do not remove credential settings.

## Project and publication notes

Official component documentation and registry details informed the native local components; no generated shadcn installation or Wispr Flow SDK/API integration is claimed.

The prepared commit contains source, tests, lockfile, Docker configuration, audio manifests/provenance, third-party notices and selected `evidence/` files. Bundled WAV/MP3 binaries are currently excluded under the owner's rights hold; they are required for the audited audio coverage. Generated dependency/build/cache/test directories and local settings are ignored. Historical verification results are preserved; selected screenshots and container logs live under `evidence/` so publication does not depend on ignored test output.

Before publication, confirm distribution rights for bundled synthetic audio. MIT is chosen for original code only; audio/dependencies remain outside that grant. Supply the team name, member names/roles and a public contact, then create the public repository, record the demo and complete the submission portal. No team identities or public URLs have been invented. The current `private: true` package flag prevents accidental npm publication; it does not prevent publishing the source repository.

See [ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN.md](DESIGN.md) and [DECISIONS.md](DECISIONS.md). The original planning documents are retained. Source is organized into `app`, `features`, `components`, `domain`, `content` and `services`; tests and deployment configuration are separate.
# Ask Saathi and practice theme — 28 November 2026

The guided interface uses the peach/plum palette with visible focus, prominent Listen/Stop controls and responsive layouts. **Ask Saathi** opens an English help dialog with typed questions and suggestions for starting, fractions, audio, clarification and retry. Closing it restores focus; practice drafts, recordings and progress remain in place. Optional spoken replies use a local English device voice and share the app's recording/playback lock. Without a voice, readable help remains available.

Default mode is **Local help**, with no credentials required. An [optional server-side adapter](server/README.md) can be configured at runtime. It is limited to approved guidance IDs; this is not general AI chat, target solving or transcription. Questions, hidden targets, exercise IDs, drafts and recordings are never sent to the adapter. Saathi cannot retry/end/edit/compare for you; use the existing practice controls and confirmations. Review statuses and regional provider coverage remain unchanged.
