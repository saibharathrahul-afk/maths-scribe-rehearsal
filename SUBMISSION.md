# Maths Scribe Rehearsal - submission pack

Current preparation status, 29 November 2026. This is submission copy and an evidence index, not confirmation of portal submission. The project title is not an invented team name.

## Team and public contact

- Team lead: **P Sai Bharath**.
- Member: **Sai Bharath S**.
- Member: **Nitya Malkudkar**.
- Public contact: **saibharathrahul@gmail.com**.

No team name, additional member roles or affiliation has been supplied. Phone and other members' emails are not published in this pack or PDF; enter private contact directly in the submission portal only if required.

## Project description

A blind or low-vision student privately explores a practice expression and records a description for a human scribe. The scribe replays the original recording, asks for a separate clarification when needed, enters what they understood and confirms the structural readback. Deterministic comparison explains grouping differences and permits retry.

For target `(x + 1) / 2` and confirmed entry `x + (1 / 2)`: “The target divides the whole sum by two. Your entry divides only the one by two.” The human interprets the recording; the app does not transcribe speech or grade the student's ability to solve maths. No Wispr Flow SDK integration is implemented.

## Public links and artifacts

- Source: https://github.com/saibharathrahul-afk/maths-scribe-rehearsal
- Live HTTPS app: https://maths-scribe-rehearsal.hardyoak.chatgpt.site/
- [Current submission checklist](release/SUBMISSION_CHECKLIST.md)
- [Slide manuscript](release/SUBMISSION_DECK.md) and [public PDF](output/pdf/Maths-Scribe-Rehearsal-Submission.pdf)
- [2:55 demo plan](DEMO_SCRIPT.md), not a recorded video or measured rehearsal
- [Actual hosted checks](release/LIVE_DEPLOYMENT.md) and [verification history](VERIFICATION.md)
- [Minimum English recording manifest](release/ENGLISH_DEMO_RECORDINGS.json) and [source-specific audio rights assessment](release/AUDIO_RIGHTS.md)

## Implemented scope and limits

Ten fraction/bracket/power exercises; five draft text packs; private exploration and handoff; microphone recording/replay; clarification with preserved original clip/draft; confirmed-entry structural comparison; mismatch/retry/success and exercise progress. Keyboard/focus handling, text descriptions and responsive layout are implemented accessibility features, not certification or completed participant validation.

The public source/build excludes all 258 held audio files and all secrets. It reports actual included audio and uses a matching installed local speech voice or explicit unavailable status plus structural text/screen-reader use. User recording/replay remains available. Existing provider files remain privately preserved. Regional quality varies; no language/pronunciation approval is claimed. Saathi is local English catalog help, with no live AI configured.

Original code is [MIT licensed](LICENSE). Third-party dependencies and all audio are explicitly outside that grant ([notices](THIRD_PARTY_NOTICES.md)). No audio permission is inferred from the code licence.

## Run locally

Node 24.18+ and npm are required. In Windows PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://127.0.0.1:5173/ . No environment variables, account or API key are required for core practice. Browser permission and a working default microphone are required for real capture. Refresh loses tab-memory recordings/drafts. See [README](README.md) for build, preview, optional server-only adapter variables and Docker instructions. Do not run paid authoring tools during submission preparation.

## Evidence and remaining work

Reuse the recorded deployment checks: anonymous HTTPS load/refresh and matching assets, local Saathi, controlled browser microphone denial and 14 desktop/mobile automated checks passed. Recording inputs were synthetic; speech/failure cases were explicitly simulated. These results do not establish physical microphone/speaker quality, visible permission-prompt behaviour, native-language approval, screen-reader usability or user validation.

The team names and lead's public email are now supplied. Remaining portal-specific fields, team name/additional roles if required, private contact entry, a timed rehearsal and actual video URL remain pending. Physical hardware, screen-reader/participant and language/pronunciation reviews remain unverified. No portal submission has been performed. Follow the [current checklist](release/SUBMISSION_CHECKLIST.md) without inventing details or marking unperformed checks complete.
