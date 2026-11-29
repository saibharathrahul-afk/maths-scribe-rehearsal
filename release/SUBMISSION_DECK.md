# Maths Scribe Rehearsal - submission slide manuscript

Prepared 29 November 2026 for the public source-only build. Team names and public lead contact were supplied by the owner. No team name or additional member roles are assigned. No provider audio binaries are distributed. No claim of a recorded demo, user study, accessibility certification or live AI. Runtime changes are limited to truthful missing-asset detection/fallback; visual design is frozen.

## 1. Practise communicating the structure of maths

A student and a human scribe need a shared understanding of grouping, fractions and powers. Saying “x plus one over two” can describe two different structures. Maths Scribe Rehearsal gives the pair a private rehearsal and precise feedback.

Current prototype: browser-local React/TypeScript app, ten exercises, five draft languages. It compares the scribe's confirmed entry. It does not transcribe audio or grade the student's ability to solve maths.

**Team lead: P Sai Bharath. Members: Sai Bharath S; Nitya Malkudkar.**

**Public contact: saibharathrahul@gmail.com.** Team name and additional roles are unspecified. Private portal contact fields are not included in this public brief.

## 2. A complete student-to-scribe practice loop

The student privately explores structural text, using an installed local voice or screen reader where available, and records a description. The scribe replays that original recording, enters what they understood and can request a separate clarification reply without losing the draft. Handoff removes the private target from the scribe screen. The public source build contains no prerecorded question/feedback audio; without a matching local voice, app narration reports unavailable and text remains readable.

Review and confirm the entry, then compare. For `(x + 1) / 2` versus `x + (1 / 2)`: “The target divides the whole sum by two. Your entry divides only the one by two.” Retry keeps the exercise and clears the round; the correct structure succeeds. Structural fidelity and mathematical equivalence are reported separately.

## 3. Users and a bounded market estimate

Primary users: blind/low-vision learners who practise maths with a human scribe. Secondary users: volunteer scribes, special educators and support coordinators. Initial outreach would target inclusive schools, colleges and disability-support organisations in the five supported languages. These are proposed channels, not signed partners.

India's NSS 2018 survey estimated disability prevalence at 2.2% across all disability types [1]. This is dated social context, not a count of maths learners, scribe users or customers; it is not multiplied by a current population to claim a market.

Bottom-up planning range: **10-20 prospective partner organisations x 10-20 eligible learner-scribe pairs per year = 100-400 pairs/year**. All inputs are explicit outreach/participation assumptions, not measured demand or contracted customers. First pilot capacity: **3 partners x 10 pairs = 30 pairs**. Validate partner counts, maths/scribe eligibility, language, device access and consent before calling this a serviceable market. National payable TAM and willingness to pay are unknown; no revenue forecast is claimed.

## 4. Implemented now, with clear limits

Implemented: private exploration, recording/replay, preserved clarification drafts/replies, parser/structural comparison, mismatch/retry/success, exercise progress, keyboard/focus handling and responsive reflow. Saathi provides local English help from a fixed catalog; optional adapter code is present but no live AI is configured. No Wispr Flow SDK integration exists.

The public source build omits all 258 held audio files and reports their absence. App narration needs a matching installed local voice; otherwise use structural text or a screen reader. Live user recording/replay still works. Historical local assets used Zira, ElevenLabs and eSpeak; those files remain private on the owner's machine. Regional voice quality varies. All five text packs remain drafts; no reviewed language or pronunciation is claimed. Recordings stay in tab memory and are lost on refresh. Shared-device privacy is cooperative because targets are bundled client-side.

## 5. Dependencies, costs and fallbacks

React/React DOM, TypeScript and Vite; browser MediaRecorder/getUserMedia, HTML audio and optional local speech synthesis. Node 24.18+ supports local build. Docker Compose serves static assets with unprivileged nginx and an optional local-help service. No runtime account/key, transcription API or paid speech call is required.

Marginal cloud synthesis cost per practice session: **zero** in the current architecture. The source-only app is live through the existing Sites account, with no hosting purchase, custom domain or paid generation. Cloudflare Pages is a documented free-tier fallback [2], not the current host. Content review, participant time, support and connectivity are real costs, not budgeted here.

Public-build fallbacks: installed matching local speech, structural text and screen-reader mode; explicit unavailable-voice status; recoverable microphone errors; local Saathi. There is no guaranteed prerecorded narration in this release. Silence is not detected automatically: replay is essential. A five-utterance team-recording manifest prepares one English demo without replacing every language; recordings, speaker permission and integration remain pending.

## 6. Evidence supports engineering, not user validation

Historical local build with held audio: 81 app tests, 3 server tests, production build and clean Compose passed; 68 browser checks passed and 2 optional checks were skipped. Axe found no detected violations in 33 screen states. These results do not establish public bundled-audio availability. The source-only release is separately built and checked without secrets/audio for honest availability, local-voice/text fallback, recording/replay and the complete rehearsal. Exact release results are recorded in the repository's source-publication evidence.

The deployed source-only app passed 14 desktop/mobile browser checks, including synthetic recording/replay and simulated failure recovery. Anonymous HTTPS load/refresh, matching assets and browser-enforced microphone denial were verified. These are the recorded deployment results; no new hardware or participant checks are claimed.

Automated recording uses synthetic input. Physical microphone/speaker/headphone tests, NVDA/VoiceOver walkthroughs, participant usability and native-speaker approval remain unverified. Automated checks are not accessibility certification. Exact visual-reference matching is unverified; the written-reference redesign is implemented.

## 7. Launch plan - future work, not completed adoption

Source is published and the source-only HTTPS app is live, with held audio excluded. For an independently audible English video, record the minimum five team utterances with permission, integrate their manifest mappings, and check real recording/output and the visible native microphone prompt. Original code is MIT; dependencies/audio remain outside that licence. Hardware, language and participant review remain launch gates, not completed work.

Proposed pilot: recruit 3 consenting partner organisations and up to 30 learner-scribe pairs; start with a reviewed language and a small exercise set. Observe setup success, unaided journey completion, clarification usage and misunderstanding reports. Collect only consented aggregate/manual notes; no analytics/upload feature is currently implemented.

After the pilot: prioritise human-reviewed language/audio corrections and only then consider broader exercise coverage. New transcription, live AI, persistent accounts and automated grading are not implemented or part of this frozen release. Do not promise them as existing capabilities.

## 8. Submission and sources

Live app: https://maths-scribe-rehearsal.hardyoak.chatgpt.site/ . Public source: https://github.com/saibharathrahul-afk/maths-scribe-rehearsal . Both omit held audio. The 2:55 demo plan covers recording/replay, private handoff, clarification, mismatch and retry; it needs a verified local voice or the minimum permitted English recordings. Team names and the lead's public email are supplied. Team name, additional roles and portal-specific fields remain unspecified; enter any required private contact directly in the portal. A timed human rehearsal/video, physical microphone/speaker checks and audio approval remain pending.

[1] Ministry of Statistics and Programme Implementation / PIB, NSS 76th round, survey July-December 2018, published 23 November 2019. https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1593253&lang=2&reg=48

[2] Cloudflare Pages platform limits and product overview, checked 29 November 2026. Free plan: 500 builds/month and 25 MiB maximum per asset; HTTPS is supported. This describes a compatible free-tier fallback, not an authenticated Cloudflare deployment. https://developers.cloudflare.com/pages/platform/limits/ and https://www.cloudflare.com/products/pages/

Engineering sources: VERIFICATION.md; AUDIO_PROVENANCE.md; release/AUDIO_RIGHTS.md; release/SECURITY_AUDIT.json. All future/pilot numbers are labelled assumptions. No customer traction or outcome improvement percentage is claimed.
