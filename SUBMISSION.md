# Maths Scribe Rehearsal

**Current public-release scope:** source-only, with all held audio excluded. See [publication status](release/PUBLICATION.md), [corrected PDF](output/pdf/Maths-Scribe-Rehearsal-Submission.pdf) and [minimum English recording manifest](release/ENGLISH_DEMO_RECORDINGS.json). App narration depends on matching local voices or structural text/screen-reader use. User recording/replay remains implemented. Earlier bundled-audio claims below describe the private local build, not what the public repository distributes. Saathi is local help; all language/human accessibility reviews remain pending.

Submission preparation for the **Scaler × Wispr Flow hackathon**. Deadline: **30 November 2026**. Status: working prototype with automated container verification passed; human listening, language and accessibility review remain pending. This document is the submission copy and evidence pack, not confirmation of portal submission.

**Release preparation update:** [MIT](LICENSE) is selected for original code only. All audio/dependencies remain outside that grant, and the owner has held audio publication pending rights confirmation. [Slide content](release/SUBMISSION_DECK.md), [PDF brief](output/pdf/Maths-Scribe-Rehearsal-Submission.pdf), [2:55 final demo plan](DEMO_SCRIPT.md), [audio inventory/rights](release/AUDIO_RIGHTS.md) and [HTTPS package procedure](release/HTTPS_DEPLOYMENT.md) are prepared. GitHub authentication is verified; no public repository or deployment is created while unresolved audio would be distributed. Original-code licensing is resolved; historical statements below about choosing it are superseded. Team/contact, video and portal-specific requirements remain missing.

**Fresh audit, 29 November:** 81 app tests and 3 server tests passed; production build passed. Broad browser run: 68 passed/2 optional development checks skipped. A separate secret-free temporary Compose copy built with no cache and passed core, audio, recovery and layout checks. Axe found zero detected violations in 33 settled screen states at 1440/390/320px. Fixed microphone errors retaining the old language after a language change. Silence is retained for replay and is not automatically detected. See the current section of [VERIFICATION.md](VERIFICATION.md) for precise evidence and limitations. Git has no initial commit/remote; video, PDF, team/contact, license and audio distribution decisions remain incomplete. Historical run/"left running" statements below are not current status.

**Current submission scope, 27 November:** female voice work is paused at the user's request. The pending Voice selector is hidden; practice uses the existing recordings. Saved language choices remain available, and language changes retain exercise progress, recordings and scribe drafts. Stale pending-voice preferences use current audio. Development generators, cache and candidate configuration are retained for later; no new generation requests are made. The user reported that the tested Kannada app flow and audio work properly and previously approved voice quality of three Kannada samples. This is scoped feedback, not full review of every clip or language. The Compose app is left running at **http://localhost:8080/**.

## Project description

A blind or low-vision student privately explores a practice expression and records a description for a human scribe. The scribe listens, asks for clarification, enters what they understood and confirms the app's structural readback. Deterministic comparison then explains the difference in text and speech, helping the pair practise clear mathematical communication.

For target `(x + 1) / 2` and confirmed entry `x + (1 / 2)`, the app says: **“The target divides the whole sum by two. Your entry divides only the one by two.”** Retry lets the pair record again and capture the original structure successfully.

The human interprets the original audio. The app compares the confirmed structured entry; it does not transcribe the recording or grade the student's ability to solve mathematics.

## Implemented

- Ten fraction, bracket and power exercises, private exploration and part-by-part readback; explicit student/scribe handoff hides the target until comparison is confirmed.
- Local recording, review/replay and separate clarification replies. Clarification preserves the original recording, entry, question and cursor. Playback stops before recording; cancellation and interruption release capture safely.
- Bounded expression parsing and deterministic structural comparison. Spacing and redundant parentheses are harmless. Structural mismatch is separate from equivalent, different or unknown mathematical relation.
- English, Kannada, Tamil, Telugu and Malayalam draft text, with all **215 original bundled WAVs preserved**. Kannada prefers 43 validated complete ElevenLabs MP3s; English, Tamil, Telugu and Malayalam retain their current recordings. Curated audio does not require installed device voices or keys. Other readbacks need a matching local voice. Female candidate tools remain development-only and are excluded from submission runtime.
- Keyboard-operated native controls, focus handling, labels, status announcements, peach/plum screens, reduced motion and tested narrow reflow. The written-reference redesign is applied; exact image-reference matching remains unverified. These are implemented accessibility features, not a claim of certified accessibility or completed user validation.
- React, TypeScript, Vite; no accounts, backend, telemetry, uploads or required secret keys. Recording/session state stays in memory and is cleared on retry/end.

**Integration disclosure:** no Wispr Flow SDK/API or automatic speech-to-math integration is implemented. The prototype demonstrates a voice-first student–human-scribe workflow using browser recording. Do not claim an integration that is absent.

## Run and demonstrate

From this workspace, with Node 24.18+:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open **http://127.0.0.1:5173/**. Use a microphone and headphones; permit capture on localhost. `npm.cmd` avoids the blocked PowerShell npm launcher. No `.env`, API key or cloud account is required. Initial dependency installation needs network access; bundled practice assets are local.

Follow [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for the three-minute plan. The main live flow uses English exercise 1, deliberate grouping mismatch, clarification, feedback and successful retry. The language picker also exposes draft/review status honestly.

## Verified evidence

| Evidence | Actual result |
| --- | --- |
| Current submission pause checks | Voice selector hidden; existing audio/tools unchanged. 79 app tests, production/Compose build and 18 desktop/narrow container-flow checks passed. App healthy and left running at `http://localhost:8080/`. Zero generation requests. |
| Earlier full unit/interaction run | 56 tests passed; retained as baseline, not claimed rerun after every edit. |
| Retained regional-audio affected checks | 16 tests passed: matching language voice/provenance, exact transcripts, hashes, PCM format, non-silent samples and playback selection. Latest pause verification is recorded in VERIFICATION.md. |
| Latest regional browser checks | 8 desktop/mobile flows passed without matching regional device voices. Bundled targets and feedback played; locale-specific WAV requests and 320px feedback reflow checked. |
| Production build | Passed TypeScript and Vite checks. |
| Fresh local production preview | 2 checks passed: no keys or external runtime asset requests. This was not a container test. |
| Clean Docker Compose run | Clean image build and healthy, read-only startup passed on `desktop-linux`; 5 container-served Chrome checks passed at `http://localhost:8080/`, including five language previews and mismatch/success rehearsal. Human listening remains pending. Project stopped after verification. |
| Other retained regression evidence | Correct/mismatched entry, clarification, retry, microphone failures, keyboard flow and End-dialog focus; details and repaired failures in the verification record. |

Browser tests use synthetic microphone input. They do not establish real speech quality or assistive-technology usability. See [VERIFICATION.md](VERIFICATION.md) for exact runs and remaining limits; [AUDIO_REVIEW_CHECKLIST.md](AUDIO_REVIEW_CHECKLIST.md) gives native reviewers file paths and intended meanings.

## Docker: clean verification procedure and actual result

**Run on 27 November 2026:** Docker Desktop 4.100.1, Engine 29.9.3, Compose v5.7.1, `desktop-linux`. Clean build, healthy startup and five automated Chrome checks passed without application secret keys. All five previews and English target/mismatch/success audio reached media playback completion. Real microphone and human audible-playback review remain pending. See [VERIFICATION.md](VERIFICATION.md) for actual commands, evidence and limitations.

On a new machine, install [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/), complete its Linux-container backend setup, launch it and wait for the engine to run. Docker Desktop includes the [Compose plugin](https://docs.docker.com/compose/install/). This terminal needed the installed Docker `resources\bin` directory prepended to its process PATH so `docker-credential-desktop` could run; no credential settings were changed.

Then run this isolated, project-scoped clean verification (do not use a machine-wide prune):

```powershell
docker version
docker compose version
docker compose -p maths-scribe-submission config
docker compose -p maths-scribe-submission down --remove-orphans
docker compose -p maths-scribe-submission build --pull --no-cache
docker compose -p maths-scribe-submission up --build -d --wait
docker compose -p maths-scribe-submission ps
```

Open **http://localhost:8080/** in a fresh browser session. Confirm no keys are requested. Play **Preview audio** in each language, then run the exercise-1 mismatch and successful retry, listening to target, mismatch and success audio. Record health/startup and playback outcomes; an HTTP 200 or a WAV file alone does not establish audible playback. The host browser owns microphone permission; the container does not need microphone mounts. Finish with `docker compose -p maths-scribe-submission down --remove-orphans`.

Image pulls/build, healthy startup, read-only operation and automated container-served recording/playback passed. The clean verification run removed its container/network afterward. A later manual-testing restart on 27 November is **healthy and left running**, with **HTTP 200** confirmed at **http://localhost:8080/**. Use that URL for the outstanding human listening check; see the verification record for both runs.

## Honest submission status

Publication preparation: source and required bundled audio are retained, generated/local/credential files are ignored, personal documentation paths are generalized and selected verification evidence is preserved under `evidence/`. A local Git repository exists on `main`; there is no commit, remote or upload yet. The pattern-based source/evidence scan found no credential values; there is no prior Git commit history to scan.

Remaining publication steps:

1. Choose the project's license and confirm ownership/distribution permission for code and bundled synthetic audio; retain the existing eSpeak third-party notice and provenance. A project-wide license has not been chosen on the team's behalf.
2. Provide the team name, member names and roles, a primary contact name and email, and any affiliation or other fields actually requested by the portal. Choose which contact details may appear publicly; keep private portal contact data out of the repository.
3. Configure the owner's Git author name/email, review the initial file set, commit and create/push to the chosen public repository. Add its actual URL here and in the portal.
4. Complete the human checks below, record/upload the demo and add its actual URL. If hosting a public demo, use HTTPS for browser microphone support; the current localhost URL is local testing only.
5. Check the portal's actual required fields and integration requirements, then submit. No public repository, video, deployment or portal submission is claimed.

- **Pending:** comprehensive native-speaker mathematical wording, audio and pronunciation review for all five languages. The user's Kannada tested-flow feedback and three-sample voice-quality approval are recorded separately; remaining clip reviews are pending. Regional acknowledgement and the persistent draft label remain visible. Synthetic speech availability is not human approval.
- **Pending:** real microphone/headphone testing and a blind/low-vision participant's NVDA/Chrome or Edge / VoiceOver/Safari walkthrough. Actual zoom, forced-colors and other-device font checks remain incomplete.
- **Partial:** arbitrary entry/question readback needs matching local voices; native numeral input is not implemented. Shared-device privacy is cooperative, since bundled targets can be inspected and screen-reader history cannot be erased by the app.
- **Not recorded here:** team/contact details, public repository/video URLs or a completed portal submission. Add actual values in the submission portal; no public deployment or submission has been performed in this task.

The remaining priority before 30 November is human language/audio review and a real participant walkthrough, including actual microphone/headphone use through the container-served app. Keep those limitations in the demo and submission copy.
