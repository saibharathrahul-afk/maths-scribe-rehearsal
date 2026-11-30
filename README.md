# Maths Scribe Rehearsal

**Vercel production:** https://maths-scribe-rehearsal.vercel.app/ ? public HTTPS load/refresh, assets and 22 desktop/mobile browser checks verified on 30 November 2026. Hosted on Hobby/free; [deployment evidence and media-test limits](release/VERCEL_DEPLOYMENT.md). Saathi remains local guidance, not live AI. The existing ChatGPT-hosted deployment below also remains available.

A browser-local rehearsal for a student and a human scribe. Privately explore a mathematical expression, record a description, hand over, clarify without losing the draft, then compare the scribe's confirmed entry and retry.

**Live HTTPS app:** https://maths-scribe-rehearsal.hardyoak.chatgpt.site/ — [actual hosted checks and limits](release/LIVE_DEPLOYMENT.md).

Ask Saathi uses local practice guidance for the current workflow step. Its opening greeting and four suggestions provide app help; unsupported questions receive a bounded recovery message. It never receives the target, expression draft or recordings, reveals a scribe answer, changes comparison results or speaks automatically. Read aloud/Stop are optional; adapter configuration is kept in [developer diagnostics](server/README.md).

**Public source release: no prerecorded audio is included.** All 258 existing provider recordings are preserved privately and excluded from Git history. The build detects the files actually present. Without recordings it uses a matching installed local speech voice, or explicitly reports unavailable narration and keeps structural text readable. User microphone recording and replay remain available. No secrets, cloud AI or transcription are required. Saathi is local English catalog help, not live AI.

## Start without secrets

Node 24.18+ and npm are required. In Windows PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open **http://127.0.0.1:5173/**. On macOS/Linux use `npm` instead of `npm.cmd`. Initial installation needs network access. Dev binds only to loopback; port 5173 must be free. Microphone capture requires localhost or HTTPS, browser permission and a working device. Refresh loses recordings and session state; nothing is uploaded.

```powershell
npm.cmd run build
npm.cmd run preview -- --port 4173 --strictPort
```

Production preview: **http://127.0.0.1:4173/**. A fresh source build works with no WAV/MP3 files; it does not claim those clips are bundled. Do not copy the owner's private local `dist` to a host: it contains held audio. Build from the committed source for publication.

Optional environment variables: none are needed for practice. `SAATHI_ADAPTER_URL` and `SAATHI_ADAPTER_KEY` configure an existing optional server adapter in Compose only; leave unset for local help. Never expose keys through `VITE_`. Vite dev/preview falls back to local help without a server. `ELEVENLABS_API_KEY` (ignored `.env.elevenlabs.local`) and `SARVAM_API_KEY` are development-only authoring inputs, not release requirements; do not invoke paid generators. `PRACTICE_URL`, `PLAYWRIGHT_CHANNEL` and `SOURCE_ONLY_TEST` are test overrides.

## Rehearse exercise 1

1. Continue in English and acknowledge private listening. Use a local voice/screen reader for the private structural reading; without one, text is available but the audible question is unverified.
2. Record a description, stop and replay it. Choose Ready for my scribe, then I am the scribe. The private target is removed from the scribe screen.
3. Enter `x + (1 / 2)`. Ask “Does two divide the whole sum?”, pass to the student, record a separate reply and return. The original clip and draft remain.
4. Review and confirm. Read or hear, when a local voice is available: “The target divides the whole sum by two. Your entry divides only the one by two.”
5. Retry the same expression, record again, hand off, enter `(x + 1) / 2`, review and confirm to match. Retry deliberately clears the previous round.

The human interprets the audio. There is no automatic transcript or target autofill. Supported syntax: numbers, `x`, `+`, `-`, `/`, `^`, parentheses; integer powers 0-9. No multiplication, functions or equations. Structural fidelity is distinct from mathematical equivalence.

## Audio and release limits

All five text packs are drafts. Regional voices vary in quality; no language/pronunciation approval is claimed. Historical local recordings were English Zira, Kannada ElevenLabs with eSpeak fallback, and eSpeak Tamil/Telugu/Malayalam. **These are not in the public repository.** Missing recordings use only matching local browser voices, never remote or cross-language substitutes. A device voice is not guaranteed on another machine.

The [minimum English recording manifest](release/ENGLISH_DEMO_RECORDINGS.json) specifies five core team-recorded utterances and three optional ones, with exact text and new destinations. Four core files suffice if the human reads the clarification question aloud. Speaker permission and integration are pending; no old file was overwritten. [Source-specific rights assessment](release/AUDIO_RIGHTS.md) distinguishes eSpeak output rules from account-based ElevenLabs and desktop Zira terms. Original code is [MIT](LICENSE); dependencies/audio are outside that grant ([notices](THIRD_PARTY_NOTICES.md)).

Recording uses the default Windows/browser microphone. Empty recordings are rejected; nonempty silence is not automatically detected. Replay before handoff. Actual microphones, speakers/headphones, NVDA/VoiceOver and participant usability remain unverified. Keyboard/focus handling and automated checks are not accessibility certification. Shared-device privacy is cooperative: client targets remain inspectable, and screen-reader/OS history cannot be erased by the app.

## Checks and deployment

Core source-only unit checks:

```powershell
npx.cmd vitest run tests/expression.test.ts tests/session.test.ts tests/capture.test.ts
```

For the dedicated source-only browser suite, start the production preview from a clean source checkout with no audio, then in another terminal:

```powershell
$env:PRACTICE_URL = 'http://127.0.0.1:4173'
$env:SOURCE_ONLY_TEST = '1'
npx.cmd playwright test tests/e2e/source-only.spec.ts --output=test-results/source-only
```

Chrome tests use synthetic microphone input; synthesis tests are explicitly mocked. They do not prove physical microphone/speaker output. The full `npm.cmd test` and historical audio-integrity/browser suites also verify privately retained recordings and therefore require those files; do not interpret their missing-file assertions in a source-only clone as supplied audio. Historical results and current release evidence are separated in [VERIFICATION.md](VERIFICATION.md).

Docker remains optional: `docker compose -p maths-scribe up --build -d --wait` serves **http://localhost:8080/** from the files present in that checkout. It requires Docker Desktop/Linux containers; no `.env` or microphone mount is needed. Stop only that project with `docker compose -p maths-scribe down --remove-orphans`.

For HTTPS, prepare a static build from clean source and follow [deployment preparation](release/HTTPS_DEPLOYMENT.md). Actual public playback/permission prompts must be verified after deployment. Never upload the stale local package containing held recordings.

## Submission material

- [Publication status](release/PUBLICATION.md)
- [2:55 demo script](DEMO_SCRIPT.md) - a plan, not a recorded or timed human rehearsal
- [Slide manuscript](release/SUBMISSION_DECK.md) and [PDF brief](output/pdf/Maths-Scribe-Rehearsal-Submission.pdf)
- [Current submission checklist and public team details](release/SUBMISSION_CHECKLIST.md)
- [Architecture](ARCHITECTURE.md), [design history](DESIGN.md), [decisions](DECISIONS.md), [audio provenance](AUDIO_PROVENANCE.md)

Team lead P Sai Bharath and members Sai Bharath S and Nitya Malkudkar are supplied. Public contact: saibharathrahul@gmail.com. Team name/additional roles if required, recorded video, human review and portal-specific fields remain pending; see the current submission checklist. No Wispr Flow SDK integration, accessibility certification, customer traction or paid demand is claimed. Historic documents describing bundled local recordings are context; the public-release scope above governs what this repository supplies.
