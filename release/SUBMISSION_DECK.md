# Maths Scribe Rehearsal - submission slide manuscript

Prepared 29 November 2026. PDF-ready content; no claim of a live demo, user study, accessibility certification or public release. Team/contact and repository/video/deployment URLs are intentionally not invented. Working code and visual design are frozen.

## 1. Practise communicating the structure of maths

A student and a human scribe need a shared understanding of grouping, fractions and powers. Saying “x plus one over two” can describe two different structures. Maths Scribe Rehearsal gives the pair a private rehearsal and precise feedback.

Current prototype: browser-local React/TypeScript app, ten exercises, five draft languages. It compares the scribe's confirmed entry. It does not transcribe audio or grade the student's ability to solve maths.

## 2. A complete student-to-scribe practice loop

The student privately hears the question, explores its parts and records a description. The scribe replays that original recording, enters what they understood and can request a separate clarification reply without losing the draft. Handoff removes the private target from the scribe screen.

Review and confirm the entry, then compare. For `(x + 1) / 2` versus `x + (1 / 2)`: “The target divides the whole sum by two. Your entry divides only the one by two.” Retry keeps the exercise and clears the round; the correct structure succeeds. Structural fidelity and mathematical equivalence are reported separately.

## 3. Users and a bounded market estimate

Primary users: blind/low-vision learners who practise maths with a human scribe. Secondary users: volunteer scribes, special educators and support coordinators. Initial outreach would target inclusive schools, colleges and disability-support organisations in the five supported languages. These are proposed channels, not signed partners.

India's NSS 2018 survey estimated disability prevalence at 2.2% across all disability types [1]. This is dated social context, not a count of maths learners, scribe users or customers; it is not multiplied by a current population to claim a market.

Bottom-up planning range: **10-20 prospective partner organisations x 10-20 eligible learner-scribe pairs per year = 100-400 pairs/year**. All inputs are explicit outreach/participation assumptions, not measured demand or contracted customers. First pilot capacity: **3 partners x 10 pairs = 30 pairs**. Validate partner counts, maths/scribe eligibility, language, device access and consent before calling this a serviceable market. National payable TAM and willingness to pay are unknown; no revenue forecast is claimed.

## 4. Implemented now, with clear limits

Implemented: private exploration, recording/replay, preserved clarification drafts/replies, parser/structural comparison, mismatch/retry/success, exercise progress, keyboard/focus handling and responsive reflow. Saathi provides local English help from a fixed catalog; optional adapter code is present but no live AI is configured. No Wispr Flow SDK integration exists.

English uses bundled Zira audio; Kannada prefers 43 ElevenLabs MP3s with original WAV fallback; Tamil/Telugu/Malayalam use eSpeak WAVs. Regional audio quality varies. Dynamic readbacks need a matching local browser voice. Five text packs are drafts; language and pronunciation review are pending. Recordings stay in tab memory and are lost on refresh. Privacy on a shared device is cooperative because targets are bundled client-side.

## 5. Dependencies, costs and fallbacks

React/React DOM, TypeScript and Vite; browser MediaRecorder/getUserMedia, HTML audio and optional local speech synthesis. Node 24.18+ supports local build. Docker Compose serves static assets with unprivileged nginx and an optional local-help service. No runtime account/key, transcription API or paid speech call is required.

Marginal cloud synthesis cost per practice session: **zero** in the current architecture. A free HTTPS static tier is the deployment target; no hosting purchase, custom domain or paid API request is authorised or made. Free-tier limits and account eligibility still apply [2]. Content review, participant time, support and connectivity are real costs, not budgeted here.

Fallbacks: bundled audio for exact transcripts; readable structural text plus screen-reader mode; explicit unavailable-voice message for unmatched text; recoverable microphone errors; local Saathi when adapter is absent. Silence is not detected automatically: replay is essential. Existing audio permissions remain unresolved; do not publicly distribute those files.

## 6. Evidence supports engineering, not user validation

Reuse the 29 November audit: 81 app tests, 3 server tests, production build and clean secret-free Compose passed. Broad browser run: 68 passed, 2 optional development checks skipped. Axe found no detected violations across 33 settled screen states at 1440/390/320px. Keyboard/focus, clarification draft retention, playback cancellation and failure recovery were exercised.

Automated recording uses synthetic input. Physical microphone/speaker/headphone tests, NVDA/VoiceOver walkthroughs, participant usability and native-speaker approval remain unverified. Automated checks are not accessibility certification. Exact visual-reference matching is unverified; the written-reference redesign is implemented.

## 7. Launch plan - future work, not completed adoption

Release gate: confirm or replace audio distribution rights; finish a real-device recording/replay and screen-reader walkthrough; verify public HTTPS playback and the real permission prompt. Original code is MIT; third-party/audio material is outside that licence. Prepare GitHub, demo video and final PDF/portal fields only with truthful status.

Proposed pilot: recruit 3 consenting partner organisations and up to 30 learner-scribe pairs; start with a reviewed language and a small exercise set. Observe setup success, unaided journey completion, clarification usage and misunderstanding reports. Collect only consented aggregate/manual notes; no analytics/upload feature is currently implemented.

After the pilot: prioritise human-reviewed language/audio corrections and only then consider broader exercise coverage. New transcription, live AI, persistent accounts and automated grading are not implemented or part of this frozen release. Do not promise them as existing capabilities.

## 8. Submission and sources

Local manual-testing URL: `http://127.0.0.1:5173/` (this machine only). Final demo plan: 2:55, with complete recording/replay, hidden-target handoff, clarification, mismatch and successful retry. It is not yet a timed human rehearsal or uploaded video. Team/contact and public URLs remain to be supplied; public audio release is held.

[1] Ministry of Statistics and Programme Implementation / PIB, NSS 76th round, survey July-December 2018, published 23 November 2019. https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1593253&lang=2&reg=48

[2] Cloudflare Pages platform limits and product overview, checked 29 November 2026. Free plan: 500 builds/month and 25 MiB maximum per asset; HTTPS is supported. This describes a compatible free-tier fallback, not an authenticated Cloudflare deployment. https://developers.cloudflare.com/pages/platform/limits/ and https://www.cloudflare.com/products/pages/

Engineering sources: VERIFICATION.md; AUDIO_PROVENANCE.md; release/AUDIO_RIGHTS.md; release/SECURITY_AUDIT.json. All future/pilot numbers are labelled assumptions. No customer traction or outcome improvement percentage is claimed.
