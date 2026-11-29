# Verification for the 30 November submission

## Ask Saathi UX - 29 November 2026

Reused local help with the requested friendly opening, suggestions, Send/Close and stage/role-specific guidance. Removed permanent local/adapter configuration notices from the user-facing panel; developer diagnostics remain documented. No new provider, dependency, paid call or automatic speech was added. A keyboard focus-wrap gap found during testing was fixed; the composer/header stay outside scrollable guidance. Target privacy, deterministic comparison, drafts, shared audio ownership and motion preferences are preserved. [Scope, actual affected checks and manual limits](release/SAATHI_UX.md).

Version 2 is now public at the existing HTTPS URL. Actual results: 18 affected unit/interaction tests, 3 server tests, clean production build, 20 hosted browser checks and ten hosted helper axe states passed. Inspected live desktop/mobile/short-viewport/enlarged-text screenshots; public assets match the prepared build. Tests used synthetic recording and mocked speech where stated. Physical microphone/speakers, native phone IME and participant screen readers remain unverified. A transient hosted navigation/network interruption was followed by a complete passing rerun; no failed app check remains unresolved.

## Submission team/contact update - 29 November 2026

Owner-supplied team lead P Sai Bharath, members Sai Bharath S and Nitya Malkudkar, and public lead email saibharathrahul@gmail.com are recorded in the deck, public PDF and [current checklist](release/SUBMISSION_CHECKLIST.md). No team name or additional member roles were assigned. Phone/private contact values are excluded from repository material and PDF; any required private fields must be entered directly in the portal. PDF layout and public-contact exclusion were checked; existing deployment/test evidence is reused. Hosting reports version 1 active/public. No new physical microphone, screen-reader, language-review or video result is claimed.

## Public HTTPS deployment - 29 November 2026

Published https://maths-scribe-rehearsal.hardyoak.chatgpt.site/ with public anonymous access through Sites. The frontend matches source-only GitHub commit `6f8a045`; no held media or credentials were uploaded. Anonymous load/refresh, built JS/CSS/SVG matches, local Saathi, secure context/self microphone policy and browser-enforced denied-permission recovery passed. **14 hosted desktop/narrow browser tests passed**, using synthetic capture and explicitly simulated failure/speech cases. Physical microphone/speaker output, native prompt UI, screen readers and native-language approval remain unverified. Details and current evidence: [live deployment](release/LIVE_DEPLOYMENT.md). No purchase/paid generation was used; no application or styling change was required.

## Source-only publication follow-up - 29 November 2026

Public GitHub publication is authorised with all held audio excluded. The exact initial commit `80932a5` was exported without `.env`/WAV/MP3 files and built successfully. Browser reproduction found no crash but a misleading "Practice clips are available" message and failed missing-file playback; [original preflight](release/ORIGINAL_SOURCE_PREFLIGHT.json). These release-only defects are corrected with build-time file detection and the existing device-voice/text fallback. The local asset-backed build still passes 81 unit tests. A separate clean source build and dedicated desktop/narrow tests are required before the final push; results are recorded with [publication status](release/PUBLICATION.md). Old local/full-audio readiness claims do not apply to public bundled audio. All 258 held files are preserved locally; none are authorised for this upload.

## Release preparation follow-up - 29 November 2026

Feature/design freeze retained; runtime source and dependencies unchanged. Reused the fresh audit below. Started manual app at `http://127.0.0.1:5173/` and verified HTTP 200; hardware/screen-reader checks still unverified. [Release preparation](release/RELEASE_PREPARATION.md) records MIT code-only licensing, authenticated GitHub inspection, secret/media inventory, the initial code-only commit preparation, the visually reviewed eight-page PDF, and a 175-second final demo plan. Publication remains held by the owner for unresolved audio rights; no public repo/deployment or public playback/permission result is claimed. All 258 bundled audio files are preserved locally but excluded from Git history. Local static package smoke passed welcome/local Saathi with no page exception. Extended document/link/timing checks passed after resolving links relative to their document. Historical statements below about missing PDF/licence and a stopped local app are superseded by this follow-up; human-review limitations remain.

## Fresh submission audit — 29 November 2026 (current)

This section supersedes historical readiness claims below. Re-read README, submission/demo/review documents and source; ran fresh checks on Windows, Node 24.18.0, installed Chrome and Docker Engine 29.9.3. No paid generation, live AI request, publication, Git commit or user-session reset was performed. Tests use isolated browser contexts. Existing audio assets and working drafts were not replaced.

**Actual status:** ten exercises, five draft language packs, private exploration, recording/replay, explicit handoff, separate clarification, deterministic comparison, retry/Next and local Saathi help are implemented. The latest **written-reference** peach/plum redesign is present in source and current screenshots, including role SVGs, independent language samples, progress and Saathi. No attached visual reference exists in this workspace audit: exact visual matching and final illustration approval remain pending. Female voices remain paused/hidden. No Wispr Flow SDK/transcription integration exists.

**Saathi:** the freshly built container's `/api/saathi` returned `mode: local`, `adapterConfigured: false` ([response](evidence/submission-audit-2026-11-29/saathi-mode.json)). Help uses local English catalog answers. The optional server adapter accepts approved topic IDs; it is not configured live AI. Server/browser adapter tests use local mocks, never a paid provider.

| Language | Actual preferred curated runtime audio | Other readbacks |
| --- | --- | --- |
| English | 43 bundled Windows Microsoft Zira WAVs | Matching local browser English voice |
| Kannada | 43 bundled offline ElevenLabs `eleven_v3` / George MP3s, original eSpeak `dra/kn` WAV transcript fallback | Matching local browser Kannada voice |
| Tamil | 43 bundled eSpeak NG `dra/ta` WAVs | Matching local browser Tamil voice |
| Telugu | 43 bundled eSpeak NG `dra/te` WAVs | Matching local browser Telugu voice |
| Malayalam | 43 bundled eSpeak NG `dra/ml` WAVs | Matching local browser Malayalam voice |

All 215 original WAVs remain. Fresh PCM energy scan found all non-silent with no 16-bit rail hits ([measurements](evidence/submission-audit-2026-11-29/wav-energy.json)); browser tests decoded all 43 Kannada MP3s. This proves technical availability, not pronunciation or human approval. No runtime cloud synthesis occurs. Unmatched arbitrary text reports unavailable speech when a matching local voice is absent. Three Kannada sample voice-quality approvals do not approve all clips or mathematical wording.

### Completed checks and evidence

| Fresh check | Actual outcome |
| --- | --- |
| Full unit/interaction suite after recorder fix | **81 passed**, 11 files ([log](evidence/submission-audit-2026-11-29/unit.log)). |
| Server safety/fallback tests | **3 passed**, `node --test server/saathi.test.mjs`. Only local test adapters. |
| Submission checks | `node scripts/check-submission.mjs` passed links, 215 paths, review flags and 180-second plan; this is not a recorded demo. |
| Production build | Strict TypeScript/Vite **passed**, exit 0. Existing 572 kB chunk warning remains; no runtime build error. |
| Broad dev browser suite | **68 passed, 2 skipped** (opt-in development sample-review server). Started before the locale fix; affected paths were subsequently checked on the final container. Windows Vite shutdown stalled after assertions; stopped only the freshly re-identified audit Vite process, after which the runner finalized successfully. |
| Clean container core tests | Original practice and container-audio suites: **12 passed** across desktop/narrow, including five-language media completion, target/mismatch/success completion, recording replay, clarification, keyboard and denial. |
| Final container edge tests | **8 passed**: changed-language permission denial, missing and unreadable device recovery, and encoded silence, desktop/narrow ([log](evidence/submission-audit-2026-11-29/edge.log)). Failures are simulated; successful capture uses synthetic input. |
| Final container layout/provider/progress tests | **28 passed**, desktop/narrow: regional flows, all Kannada files decode, private target handling, exercise/Next, no-key startup, End-dialog focus, 320px/200% text, independent samples, reduced motion, Saathi/control clearance, language changes preserving recording/draft ([log](evidence/submission-audit-2026-11-29/production-layout.log)). |
| axe-core 4.14.1 | **33 screen states, zero detected WCAG A/AA tagged violations**, at 1440, 390 and 320px. Eleven states per width include welcome, help, student, recording review, handoff, scribe, clarification return, confirmation, mismatch, success and success at 200% root text. Zero measured page/app horizontal overflow; no page exceptions ([report](evidence/submission-audit-2026-11-29/axe.json)). Incomplete rules still require manual review. |

The integrated axe journey actually played target audio, recorded synthetic input, replayed the original, hid the private explorer at handoff, preserved original blob URL/draft across a separately recorded clarification, compared the deliberate mismatch, retried with cleared draft and reached success. Existing audio-audit checks freshly covered rapid Play/Stop/part/exercise/language changes, rejected playback promises, bounded stalled loading, late events, missing bundled files, missing dynamic speech voice and recording/playback exclusion. Capture unit checks cover unsupported capture, zero-byte finalization, track release, interruption and late permission cancellation. These are simulated failures, not physical device tests.

Inspected fresh desktop welcome/student/mismatch and narrow welcome/help/scribe/clarification/200%-text screenshots. Text wraps, structural maths remains readable and focus is visible; no observed control overlap. Mobile uses an app scroll container and reserved Saathi dock, so a screenshot is a scrolled viewport, not the entire journey. Screenshot evidence is beside the axe report, e.g. [desktop](evidence/submission-audit-2026-11-29/1440-welcome.png), [320px scribe](evidence/submission-audit-2026-11-29/320-scribe.png), [mobile help](evidence/submission-audit-2026-11-29/390-help.png). Automated keyboard/focus and palette-contrast assertions passed; actual browser 400% zoom, physical touch/IME, forced colors and screen readers remain manual.

Reproduce axe without changing app dependencies: `npm.cmd install --prefix test-results/audit-tools axe-core@4.14.1 --no-save --package-lock=false --ignore-scripts`, then with the container running, `node scripts/audit-accessibility.mjs`. The tool never calls AI. Evidence defaults to the dated audit folder; preserve earlier results before rerunning.

### Fix and diagnostic findings

- **Fixed: stale recorder error language.** Reproduction before fix: Continue in English → select Tamil during Student step → deny microphone access. Tamil UI showed the English recovery message. A new unit regression failed with that exact difference. `Capture.setLocale` now updates the existing recorder's locale; capture/recordings are not recreated. Affected unit tests and all three browser failure/recovery variants now pass.
- **Silence remains a documented limitation:** browser capture requests `{audio: true}`, using the browser/Windows default input; there is no app device picker. A nonempty silent WebM decodes with near-zero RMS and is retained for review. The app rejects empty files, not silence. Reproduce by choosing/muting a silent input, recording one second and stopping; replay before handoff. No automatic silence detection was added. This can block a live demo if hardware is not checked.
- **Test harness corrections:** the first container edge run was 16 passed/2 failed because the new recovery test stopped before a first audio chunk; waiting for one recorded second passed. The silence test initially read a detached ArrayBuffer's byte length after decoding; measuring before decoding fixed the assertion. These were test faults, not additional runtime fixes. Initial axe sampled help's opacity animation and flagged contrast; waiting for finite animations to finish removed findings at every width without a colour change. The initial reports/logs are retained separately.

### Clean Compose verification

At audit start no app listener was found on 5173/8080, and Docker's engine was stopped; earlier "left running" statements were stale. Started Docker Desktop, then copied an explicit allowlist of package/lockfile, frontend source/assets, server and deployment files into a new `%TEMP%/maths-scribe-audit-20261129` directory. No `.env*`, keys, `.git`, cached dependencies, generated dist or user browser state was copied. Final runtime source files were copied before building. Cleared `SAATHI_ADAPTER_URL` and `SAATHI_ADAPTER_KEY` in the build/start process.

Ran `docker compose -p maths-scribe-audit-20261129 build --no-cache` and `up -d --wait` from that copy. Fresh `npm ci`, both image builds, HTTP app, help endpoint and web health passed. Checked nginx uid/gid 101, read-only app write rejection and successful `/tmp` write; root is read-only, capabilities dropped, no-new-privileges set, published port limited to loopback, no persistent volumes. [Compose status](evidence/submission-audit-2026-11-29/compose-ps.json), [restrictions](evidence/submission-audit-2026-11-29/container-restrictions.json), [logs](evidence/submission-audit-2026-11-29/compose.log). Browser runs above used `PRACTICE_URL=http://localhost:8080`; no Vite fallback. Final hashes found zero runtime source/asset differences and zero copied `.env` files ([copy check](evidence/submission-audit-2026-11-29/copy-integrity.json)).

**Cleanup completed:** `docker compose -p maths-scribe-audit-20261129 down --remove-orphans` removed only audit containers/network; final `ps` was empty. The audit Vite process was also stopped. No app is left serving by this audit. The temporary source copy and local images remain; no machine-wide cleanup was used. For hardware checks, start `npm.cmd run dev` from the working repository (or run its Compose instructions).

### Manually unverified and submission preparation still missing

- Real microphone permission prompts, Windows input/output routing, intelligible speech replay, speaker/headphone output, unplug/reconnect and physical device switching **not performed**. No physical microphone/speaker check is marked passed.
- NVDA with Chrome/Edge, VoiceOver/Safari and blind/low-vision participant walkthrough **not performed**. Automated axe/focus checks do not establish screen-reader usability or WCAG conformance. Native-language mathematical text/pronunciation review remains pending.
- Git repository has **no HEAD commit and no remote**; source is untracked. GitHub still needs owner/team identity, license/audio distribution decisions, initial reviewed commit, public repository and real URL. No publication was attempted.
- No demo video or submission PDF exists in the repository. Demo script is a plan. Still required: real-device timed rehearsal, recording/upload and URL; finalize team/contact, project description, limitations and evidence, confirm portal PDF requirements, export and visually review the PDF. Portal requirements/deadline were read from local documents and were not independently checked online.

**Short Windows/browser hardware checklist (pending):**

1. Windows Settings → Privacy & security → Microphone: allow microphone access and desktop apps. In Sound → Input choose the intended device, unmute it and confirm the input meter moves while speaking. The app uses the default input.
2. Open localhost/HTTPS in Chrome/Edge, allow the site microphone and confirm its selected microphone. Close any app holding the input exclusively. On denial/device failure, use the app's retry after correcting permissions/routing; do not refresh an active session.
3. Choose the correct Windows output/headphones, check volume/mute and browser tab/site sound. Play a question, record a spoken sentence, stop and replay it; confirm intelligibility and that Stop stops audio. Check clarification preserves the original and draft. Keep headphones on during private exploration.
4. Check device unplug/reconnect and speech-voice-unavailable recovery; keep existing clips for review. Run the full mismatch → retry → success with keyboard and NVDA, including announcements and focus restoration. Record actual results and reviewer names before claiming approval.

**Next three actions:** (1) real-device microphone/headphone + screen-reader walkthrough, (2) native-speaker wording/pronunciation and distribution-rights review, (3) finish license/team details, reviewed GitHub commit, timed video and PDF/portal pack. No known unresolved runtime failure was reproduced after the fix; human/publication blockers above remain.

## Written-reference interface implementation — 28 November 2026

Read `DESIGN.md`, the current welcome, audio/help components and practice/feedback screens before editing. **No attached reference image was available in this conversation**, so implementation follows the written brief; no pixel-match claim is made. No screenshot, device frame, scene or UI text was used as background artwork.

Implemented compact branded header, the existing progress sequence (neutral on welcome, current-step semantics during practice), balanced desktop introduction/picker columns, a compact mobile stack, serif introduction headline, rounded ivory panels and subtle shadows in the peach/plum palette. Matching card, input, exploration and result treatments carry into practice and feedback. Language details remain collapsed by default with accurate pending reviews; acknowledgement guards remain in place.

No suitable student/scribe artwork existed. Added **temporary, hand-authored local SVG illustrations** in `public/images/student-speaking.svg` and `scribe-writing.svg`, separately depicting a male blind/low-vision student speaking with a white cane and a female human scribe writing. These contain no mathematical target or UI text. They render only on welcome and are absent from handoff/scribe content. The existing Saathi SVG, greeting wave, blink, hover/open effects, actual-playback motion, saved motion toggle, reduced-motion override, local-help mode and viewport-aware sheet are reused. No dependencies, AI provider, paid generation or cloud speech were added.

Language rows now have separate radio and sample-button elements, never nested controls. Playing another language's exact existing preview does **not** change selection, persistence or progress. It uses the shared audio owner with that sample's locale, remains disabled during recording/Screen reader first mode, and stops on selection changes/Continue. At narrow tile widths or enlarged text, the sample action moves below the full-width language name. Sample buttons and motion/acknowledgement label targets are at least 44px; ivory text pairs meet the existing AA contrast assertions.

**Actual validation:** 25 affected app tests passed; strict TypeScript/Vite build and Compose rebuild passed (existing chunk-size warning only). **40 desktop/narrow browser regressions passed** across regional practice flows, synthetic capture/replay, clarification/draft retention, mismatch/retry/success, privacy, key-free local startup, audio cancellation, guide controls, motion preference/playback and helper overlap. After final refinements, **6 responsive/accessibility checks passed**, plus **2 keyboard practice checks** after adding the welcome progress overview. Existing unchanged passing checks were reused.

Inspected screenshots at **1440, 768 and 320px**, plus **200% text**; checked page AND app scroll-container overflow, independent Tamil sample media progress/source with English still selected, Stop, Continue/Record/Retry clearance, reduced motion and 420px keyboard-height simulation. Screenshot review found and fixed enlarged-text mascot-nameplate clipping and cramped progress/language labels: launcher width and reserved dock now scale with text; mobile progress uses two columns; narrow samples use a second row. One helper assertion initially sampled bounds before the asynchronous visual viewport resize event; waiting for settled bounds passed without a runtime change. Final screenshots confirm unclipped nameplate and readable native names. Evidence: ignored `test-results/reference-compose/`, `reference-complete/`, `reference-keyboard-final/`; earlier diagnostics retained.

Compose remains running at **http://localhost:8080/**. Active help is **Local help**, with no configured AI adapter. Limitations: exact reference matching awaits an accessible reference attachment; role drawings are temporary SVGs, not approved final illustration assets. Real-device microphone/audio/IME/screen-reader listening and full native-language review remain pending. No review approvals or broader voice capabilities are implied.

## Balanced welcome and controlled mascot motion — 28 November 2026

Inspected the current container screenshot before editing. Welcome now uses two equal columns inside the existing workspace: a static local Saathi illustration, one-sentence student/scribe explanation and the existing localized guide on the left, and the language picker on the right. Wide-screen tiles compact into two columns to bring Continue higher. Below 1000px the compact introduction stacks above the picker. Welcome no longer duplicates the language dropdown; settings remain available during practice. The introduction unmounts on starting practice, so no welcome illustration or description enters handoff/scribe content. Localized guide language inheritance is preserved; new English introduction text is explicitly annotated.

Reused the same SVG with separate arm, eyes and body groups. A single initial wave ends after 1.4 seconds; occasional blinks replace continuous idle motion. Existing subtle hover/press feedback and a 180ms panel-opening animation respect OS reduced motion. The panel's “Animate Saathi” checkbox persists in localStorage; disabled motion suppresses decorative animations and launcher movement. Hidden-page visibility pauses decorative SVG animation. A small panel character moves only after the existing speech-start status AND actual local synthesis speaking/non-paused state; Stop/end/capture/hidden-page handling removes or pauses the cue. Opening never speaks, and no listening or AI-processing motion is implied.

Validation: **16 affected app tests passed**, production/Compose builds passed (existing chunk-size warning only). Broad container run passed **28 scenarios**; two speaking-animation cases initially failed because the mock supplied a plain object to Chrome's native voice setter. Mocking the utterance as well resolved this test-only issue; **both speaking cases passed** without changing playback logic. After compact-layout refinements, **10 final desktop/narrow checks passed**, covering columns/stacking, persistent toggle, hidden-page pausing, OS reduced motion, speech start/Stop, zoom reflow, focus restoration, Continue/Record/Retry non-overlap, picker persistence and keyboard-sized viewport bounds. Earlier passing core practice/privacy/clarification/draft tests were reused. Final desktop/mobile screenshots were inspected. Guide checks were rerun after the final language-annotation fix. Evidence: ignored `test-results/welcome-motion-compose/`, `speaking-fixed/`, `welcome-motion-final/` and `welcome-guide-final/`.

Drafts, recordings, target privacy, deterministic comparison, regional review status and active **Local help** mode remain unchanged. Real phone IME and human speech/screen-reader listening remain manual checks. Compose is left running at **http://localhost:8080/**.

## Saathi mascot launcher — 28 November 2026

Replaced the header help button with a local transparent SVG doll mascot (`public/images/saathi.svg`): rounded face, expressive eyes, welcoming raised hands, plum outfit and book, plus a readable HTML “Ask Saathi” name tag. The SVG is decorative (`alt=""`); the button retains its accessible name, dialog association, touch target and visible focus. Hover/press feedback uses a short transition; the existing reduced-motion rule disables transitions. Opening hides the launcher, stops prior playback and focuses the question field without speaking. Escape/Close restores launcher focus after it becomes visible again.

Desktop reserves a right content rail and anchors the helper above the bottom-right mascot. Mobile reserves a separate bottom dock outside the app scroll area, uses a smaller mascot and opens a bottom sheet. Sticky close/header and message form stay reachable; VisualViewport resize/scroll listeners account for visible keyboard height/offset. Existing local help, topic-only adapter boundary, pending review flags, drafts, recordings and deterministic practice logic are preserved.

Production build and Compose rebuild passed (existing chunk-size warning only). **20 affected desktop/narrow container browser checks passed in 48.5 seconds**: mascot keyboard activation, hidden launcher while open, focus restoration, no unsolicited speech, Continue/Record/Retry non-overlap, local-help/privacy and network recovery, recording/replay, clarification/draft preservation, mismatch/retry/success, language selection and reduced motion. Layout cases include 1024/1440px desktop and 320/390/430px mobile, with 420px viewport-height keyboard simulation asserting Close and message input bounds. Desktop and 320/430px launcher/panel screenshots were inspected. Real phone OS-keyboard/IME behavior remains a device check; the automated case simulates the reduced viewport. Evidence: ignored `test-results/mascot-compose/`. Compose remains running at **http://localhost:8080/**; active help mode remains **Local help**, with no configured AI adapter.

## Language picker redesign — 28 November 2026

Scoped the welcome language-selection card to a light peach picker headed “Which language feels comfortable?”. Five spacious native/English radio tiles have aligned two-line names, plum selected styling and a decorative checkmark. Desktop uses two columns with the last tile spanning the row; mobile uses one column. Existing preview narration is exposed as a separate “Hear sample” control, with one primary “Continue in [language]” action. Selection and Continue reuse the existing playback cancellation and session actions.

Removed the card's repeated draft badges and introductory instructions. Text/audio/pronunciation status and warnings remain accurate inside the native keyboard-accessible “Language details” disclosure. Regional pending-review acknowledgement still gates Continue and stays visible, with an explanatory message while blocked. Missing local voices show a short visible notice distinguishing available curated clips from unavailable dynamic readbacks. Language persistence, exercise selection, private-listening safeguards, audio assets, comparison and assistant behavior are unchanged.

Validation: **25 affected app tests passed** (review statuses, preferences and workflow); production build and Compose rebuild passed. **30 desktop/narrow container checks passed**, including the four regional flows, keyboard practice, recording/replay, clarification, retry/success, hidden female selector and persistence. Final spacing adjustments were followed by **4 passing picker/theme checks** covering radio-arrow navigation, disclosure keyboard access, reload persistence, preview cancellation on selection/Continue, contrast, focus, 320px reflow, enlarged text and reduced motion. Final desktop and 320px screenshots were inspected; tile names fit and labels align. Evidence: ignored `test-results/language-picker-compose/` and `test-results/language-picker-final/`. No new human pronunciation/listening approval is granted. Compose remains running at **http://localhost:8080/**.

## Palette and Ask Saathi upgrade — 28 November 2026

Implemented the visual update before the assistant. Reused the existing reducer, deterministic parser/comparison, recording lifecycle, language packs and audio controller. No audio assets or human review statuses changed. This section supersedes the earlier build identity and static-only deployment description.

### Completed behavior

- Peach/plum theme uses background `#FBE4D8`, text `#190019`, primary `#2B124C`, secondary `#522B5B`, accent `#854F6C` and surface `#DFB6B2`. Compact headings, readable metadata, strong primary/Listen actions, visible focus and explicit disabled styling retain the guided practice steps. Forced-color borders and reduced-motion rules are included.
- Native **Ask Saathi** modal: typed questions, five suggestions, readable English replies, opt-in local English device speech, Stop, Escape/Close and trigger-focus restoration. Opening stops other playback; capture blocks opening/speech, and Screen reader first blocks spoken replies. Missing voices retain written help and an explicit recovery message. Modal state preserves a typed help question across close/reopen; role/round/language changes clear help context. Practice drafts, clarification draft, progress and original/reply recordings remain owned by the existing session.
- Default **Local help** works without keys for starting, fractions, audio, clarification and retry. It refuses hidden-target/answer requests and honestly limits unrelated questions. Saathi has no practice-changing actions: retry/end/edit/compare still require the user's existing controls and confirmation flow; no assistant action bypasses those gates.
- Optional internal Node service and documented HTTPS adapter contract: only allowlisted topic IDs leave the browser, and only approved catalog replies can return. No target, description, exercise ID, stage, raw typed question, draft, conversation history or recording is sent. The service has no exercise imports. Raw provider text and invalid IDs are discarded; errors are sanitized; requests have size/rate/time limits. Keys are runtime server environment variables, never browser/Vite values or image inputs. See [adapter setup and limits](server/README.md).
- Active deployed mode is **Local help**, `/api/saathi` reports `adapterConfigured: false`. No live AI/provider request was made. Adapter success, failure and malicious-output behavior were tested with mocks; this is a constrained approved-guidance adapter, not implemented open-ended AI chat. No new cloud speech, transcription or translation is claimed.

### Checks and evidence

- Visual phase: production build passed; two desktop/narrow theme checks passed before assistant work. Assertions cover palette contrast, visible focus, 320 CSS-pixel reflow (400% desktop zoom equivalent), 200% text sizing and reduced motion. Screenshots inspected. Actual browser-menu zoom, real touch and OS forced-color rendering still require human/device checks.
- Contrast ratios: text/background **16.29:1**, text/surface **10.87:1**, secondary/surface **6.18:1**, background/primary **13.29:1**, primary/surface **8.87:1**, accent border/surface **3.44:1**. Accent is not used as small body text.
- **80 app tests passed**; **3 server tests passed** (missing/invalid configuration, strict input fields, topic-only upstream payload, safe reply IDs, credential/network failures and raw-output suppression). TypeScript/Vite build passed; existing large-chunk warning remains nonblocking.
- Four initial desktop/narrow assistant browser checks passed against dev. Final rebuilt Compose run: **40/40 checks passed in 4.1 minutes**, covering question/feedback completion in all five languages, synthetic recording/replay, clarification, mismatch/retry/success, deterministic power/Next behavior, four regional flows, target refusal, topic-only requests, ignored raw AI output, network fallback, typed/clarification draft and original-clip retention, keyboard focus, End-dialog restoration, missing local voice recovery, stopped prior playback, Screen reader first blocking, 320px/enlarged-text reflow, reduced motion and hidden paused selector/stale-preference recovery. Desktop and narrow assistant screenshots were inspected. Evidence: ignored `test-results/saathi-compose/`; theme phase in `theme-final/`, server/image audit in `saathi-security/`.
- Keyboard regression exposed stale fixed Tab-count assumptions after the earlier local Stop controls were added. Updated the test to traverse actual controls with bounded keyboard Tab loops and assert Record, Review and Confirm focus. The app's focus behavior was retained; final desktop and narrow keyboard flows passed.
- Compose rebuilt both app and internal help service successfully. Initial Docker build failed because the installed credential helper was absent from the command PATH; adding its installed directory for that command resolved it without changing account configuration. Web is healthy and HTTP 200 at **http://localhost:8080/**; help is internal, with no published port. Deployed API returns local guidance for a valid topic and HTTP 400 for added private context.
- Fresh exact-secret scan covered **686 workspace files** plus root files and both images' **18 layers / 3,832 files**: no local-secret matches. Four upstream npm private-key-header examples were confirmed as `XXXX` placeholders, not credentials. Git still has zero tracked files/commits. `.env*` remains excluded. Neither Dockerfile copies credentials; no key was configured for this deployment.

### Remaining limits

English-only help; optional adapter is unconfigured and has no live-provider validation. Spoken help requires an installed local English voice and an explicit Listen action. Real microphone intelligibility, hardware audio routing, screen-reader participant usability and full language/pronunciation reviews remain pending. Kannada's scoped sample/flow feedback remains unchanged; Tamil/Telugu/Malayalam still use eSpeak runtime recordings with three ElevenLabs development samples each.

## Final demo readiness — 28 November 2026

**Technical rehearsal: READY. Recording the three-minute demo: NEEDS WORK until the manual preflight below is completed.** Existing verification records, passing-run markers, scenario sources and narrow screenshots were inspected first. Unchanged passing unit, build and browser suites were reused, not rerun. No runtime code, audio, translations or review flags were changed.

### Current service and affected checks

- Initially reproduced: `http://localhost:8080/` was unreachable because Docker Desktop was stopped. Started the installed Docker Desktop and restored the existing container with `docker compose up -d --no-build`. It is now **healthy**, HTTP **200**, bound to `127.0.0.1:8080`, read-only, and left running.
- Running image: `wisperxai-web:latest`, `sha256:bb9c8796ccdb9fe4fe1283f666316ee06bd79efab496ee17149c969c711f267d`. All **270 served files** were byte-compared with the running image; all **266 public files** in that image match workspace assets. Source timestamps precede the image build. The host `dist/` predates the final guidance wording and has a different JS filename; it is not the deployed build. No deployment failure or rebuild is implied by that initial comparison mismatch.
- Corrected the stale closing claim in `DEMO_SCRIPT.md` that Docker execution was pending, and added the actual regional provider distinction. Affected documentation check: `node scripts/check-submission.mjs` **passed** (links, pending statuses, asset paths and continuous 180-second plan).
- Fresh audit evidence and reproducible local audit scripts: ignored `test-results/readiness/` (`runtime.json`, `security.json`, `compose-ps.json`). These are file/service/security checks, not a new human listening or browser-flow run.

### Actual audio providers and review scope

| Language | Runtime curated audio | ElevenLabs coverage | Review status |
| --- | --- | --- | --- |
| English | 43 Microsoft Zira / Windows System.Speech WAVs | None | Text, audio and pronunciation review pending. |
| Kannada | 43 complete ElevenLabs `eleven_v3` / George MP3s preferred by exact transcript; original eSpeak WAVs preserved | Full finite curated set; not arbitrary questions/readbacks | Three original samples have user voice-quality approval only; two exact reused recordings retain that approval. User reported the tested Kannada app flow works properly. Exhaustive 43-clip listening, text, native pronunciation, full-content and redistribution reviews remain pending. |
| Tamil | 43 eSpeak NG `dra/ta` WAVs | **Only three development samples**: instruction, question, mismatch; no full ElevenLabs runtime set | Sample listening/text/pronunciation and app review pending. |
| Telugu | 43 eSpeak NG `dra/te` WAVs | **Only three development samples**; no full ElevenLabs runtime set | Sample listening/text/pronunciation and app review pending. |
| Malayalam | 43 eSpeak NG `dra/ml` WAVs | **Only three development samples**; no full ElevenLabs runtime set | Sample listening/text/pronunciation and app review pending. |

Provider resolution was checked in `src/services/audio.ts`, bundled manifests and actual development sample files. The Tamil/Telugu/Malayalam ElevenLabs samples are not selected by runtime. Arbitrary clarification, non-curated readbacks and spoken practice guidance use a matching **local device voice** when available; otherwise written content and an explicit unavailable-voice notice remain. Screen reader first mode suppresses app narration. No provider API calls or audio generation were made.

### Reused functional evidence

| Requested behavior | Evidence retained and inspected | Result |
| --- | --- | --- |
| Question/target playback, mismatch and success audio | `kannada-compose` 36/36; `container-audio.spec.ts` observes actual media completion, including two-attempt rehearsal | READY technically; human audibility remains manual. |
| Record/replay, retry, clarification | `practice.spec.ts` checks synthetic capture, original replay, preserved draft/original plus separate clarification reply, retry clearing and correct success; later `female-regression` 28/28 and `paused-voice-compose` preserve those behaviors | READY with synthetic microphone evidence. |
| Keyboard focus | Existing keyboard practice flow checks Stop recording, Recording ready, review/confirm and success focus; End-dialog cancel/restore regression passed on desktop/narrow | READY for automated focus evidence; real screen-reader usability pending. |
| Narrow layout | Later regional flows and paused selector checks include 320px reflow; final guidance desktop/narrow checks passed, with 320px screenshot inspected again today | READY for tested layouts. Historical `final-layout` failed marker is superseded by the documented corrected Malayalam/mobile runs. |
| Paused female selector | `paused-voice-compose` 18/18; guidance run retains hidden selector coverage; inspected runtime source and narrow screenshot | READY: control and pending notices absent; stale female preference normalizes to Current while retaining language. No female approval granted. |

Passing `.last-run.json` markers were inspected in `compose`, `audio-final`, `kannada-compose`, `female-regression`, `paused-voice-compose`, `guidance-compose` and `guidance-final`. Historical failures remain documented; this check does not relabel them as fresh passes.

### Secret exclusion

**READY for the checked repository and deployed image.** Git has **zero tracked files and no commits**: no secret keys are tracked, and there is no committed history to scan. `.env*` and credential file patterns are excluded by both Git and Docker; authoring `dev/` and `scripts/` are excluded from the Docker context. The Dockerfile copies only named app inputs and the built static output into the final stage.

Fresh scan: **679 workspace files**, root project files, and **all 11 layers / 1,280 files** of the saved deployed image were checked against the actual local secret value without printing it. No matches, credential files or ElevenLabs authoring directories were found in the image; neither image nor running container has secret/key environment variables. Text-file credential-pattern checks also passed. An initial broad pattern match inside a system binary was investigated as a binary-string false positive; exact secret-byte matching still covered binary files and every layer. No blanket claim is made about unknown credentials, other images or Docker's unrelated build cache.

### Exact manual preflight before recording

1. Open **http://localhost:8080/** on the demo machine. Select **English → App audio → exercise 1**. Confirm no Voice/female selector appears. Use the actual browser, microphone and headphones intended for recording; allow microphone permission.
2. Listen to **Preview audio**, then **Begin private practice → I’m ready for private listening → Play whole expression**. Confirm intelligible audio and the whole numerator scope. Test **Stop audio**, then replay; check the screen recording captures intended app sound without exposing private student audio unintentionally.
3. Record “x plus one, all divided by two.” Stop and replay through actual hardware; confirm intelligibility and no silence/echo. Hand over with **Ready for my scribe → I am the scribe** and confirm the private target is hidden.
4. Enter `x + (1 / 2)`. Ask “Does two divide the whole sum?”; **Pass to student → I am the student**, record “Yes, the whole sum,” send the reply and return to the scribe. Replay both recordings; verify the original and typed draft survive.
5. **Review my entry → Confirm and compare → Listen to feedback**. Hear the whole-sum versus one-only mismatch. **Try the same expression again**, acknowledge private exploration, record and hand over again. Confirm the old draft/clips clear; enter `((x + 1)) / (2)`, review/confirm and hear success.
6. Use **Tab / Shift+Tab / Enter / Space** through that route; confirm visible focus and focus after stop, handoff, review, success and cancelling End. Inspect at **320px width or 400% desktop zoom** for reachable controls and no clipping. If demonstrating a screen reader, check actual announcements and Screen reader first behavior with that reader; automated focus evidence does not replace this.
7. End/clear the session; select Kannada and listen to its preview, then Stop. Before including any other language in the demo, have a fluent reviewer listen to the exact clips being shown and check mathematical meaning. Preserve the scoped Kannada feedback and all pending full-review flags; never describe Tamil/Telugu/Malayalam as full ElevenLabs sets.
8. Rehearse `DEMO_SCRIPT.md` with a timer to **180 seconds**, including the complete clarification/mismatch/retry/success route. Confirm app audio and microphone are captured at usable levels. Reset to English / App audio / exercise 1, close private material and unrelated tabs, and stop all audio before starting the final recording.

| Final check | Status |
| --- | --- |
| localhost:8080 and existing automated practice/focus/reflow evidence | **READY** |
| Actual provider inventory; paused selector; checked Git/image secret exclusion | **READY** |
| Real-device audible playback, microphone, capture mix and timed three-minute rehearsal | **NEEDS WORK — manual preflight required** |
| Full language/pronunciation and participant/screen-reader validation | **NEEDS WORK — pending; retain honest draft status** |

## Practice guidance update — 27 November 2026

Added a focused step-instruction banner and a keyboard-operated “How to practise” disclosure with three short localized written/spoken handoff steps. Existing primary actions remain the focus of each practice screen; repeated student/scribe/feedback introductory instructions were reduced. Spoken guidance is explicitly requested through the existing Listen/playback owner, stops other narration/recording replay, and is blocked during recording or screen-reader-first mode. It uses a matching local device voice; when unavailable, the local notice explains the limitation and written steps remain available. No audio files were generated or replaced.

Reused Listen and AudioPlayer for visible local loading/playing/stopped/error announcements beside controls, with polite live regions and local Stop controls. Build/Compose passed; 79 app tests passed, 20 desktop/narrow container-flow checks passed, and the final three-step wording passed two additional guide checks including 320px reflow. All 339 original audio/cache/tool files, maths logic and session reducer were hash-verified unchanged. App remains running at http://localhost:8080/ with HTTP 200. Evidence: ignored test-results/guidance-compose/ and test-results/guidance-final/. New translations and on-device pronunciation remain subject to human review.

Updated 27 November 2026, Windows, Node 24.18.0, npm 11.16.0, installed Google Chrome. The historical milestone-one report is retained below. This current section supersedes its single-exercise/English-only coverage notes.

## Submission pause: pending Voice selector hidden — 27 November 2026

At the user's explicit request, female voice work is paused. Removed the runtime Voice control and its pending availability notices from the rendered/accessibility tree. Practice narration always uses the existing current-voice path. Loading a saved female/male preference retains its language and normalizes only the voice to Current, preventing an invisible pending choice from blocking playback. Language selection, in-memory exercise/attempt progress, scribe/clarification drafts and original/reply recordings retain their existing behavior. No new cross-reload session persistence is claimed.

All **339 original audio/cache/development-tool files** in the preservation snapshot are byte-identical. This includes all current recordings, the Kannada integration and generation/discovery/cache scripts. Candidate configuration and development review tools remain for later. **No voice listing, TTS generation or regeneration requests were made.** README, submission scope and the female development guide now identify the pause without granting any new listening/linguistic approval.

Final validation: **79 app tests passed**, TypeScript/Vite production build passed, Compose rebuilt successfully, and the read-only container is healthy at **http://localhost:8080/** with HTTP 200 and no API-key environment variable. The existing Vite chunk-size warning remains nonblocking. Against the rebuilt Compose app, **18 desktop/narrow checks passed**: hidden selector/notices, stale female-preference recovery using the existing Kannada MP3, saved language retention, language-change playback cancellation, exercise-7 progress and scribe/clarification-draft/original-recording preservation through comparison, four regional practice flows, English power exercise/Next flow, local-only startup and End-dialog capture/focus behavior. Submission document-link/status checks and `git diff --check` passed. Evidence is in ignored `test-results/paused-voice-compose/`. Compose is deliberately left running for the user's testing.

## Manual female selection and first-sample gate — 27 November 2026

The user authorized manual candidate voice IDs copied from their ElevenLabs account because `voices_read` remains unavailable. The five existing `config.json` `femaleVoiceIds` fields are retained; one language may be configured independently. `node scripts/generate-elevenlabs-samples.mjs --female-first=kn-IN --generate` now uses only that language's complete instruction, without listing voices or requiring the other four IDs. Its one TTS request is both the access check and the first recording. No extra generation probe or automatic retry is made. Matching verified cached audio is reused without claiming a fresh access check; changed/unverified existing files are preserved and refused.

TTS success records actual access verification and user-reported female status with pending listening review; it does not establish gender, native pronunciation or approval. TTS credential, missing-permission, unavailable voice, quota/rate and failed/network-response errors remain sanitized. Remaining samples are blocked until actual user listening feedback explicitly authorizes them for the same voice, first transcript and audio hash. The new [review file](dev/elevenlabs-samples/female-first-review.json) is empty and grants no approval. Afterwards, `--female --locale=kn-IN --generate` can resume that selected language. Female regeneration is disabled in this staged workflow. See the field mapping and commands in [FEMALE.md](dev/elevenlabs-samples/FEMALE.md).

All five candidate fields remain null; no candidate was supplied in this request. Only dry runs and mocked TTS checks were performed: **zero live API requests and zero newly generated real recordings**. Kannada first-instruction dry run plans one request, 85 code points, base estimate USD 0.00680 before account/voice adjustments and taxes. Final generator/cache suite: **23 checks passed**, including a single POST with other languages unconfigured, no voice-list GET, zero-request dry/missing-ID cases, cached reuse, preservation on a changed candidate, feedback bound to exact audio/voice and sanitized missing TTS permission/404 errors. Node syntax and document-link checks passed. All **350 source/public/cache files** in the before/after snapshot remain byte-identical, preserving the selector and existing recordings; no runtime or Compose change was needed.

## Voice selection and female sample preparation — 27 November 2026

Implemented localized, labeled language/voice controls available throughout practice. Voice choices are Current voice (default), Male and Female; Current preserves Zira for English and existing regional recordings. English's existing female Zira is not mislabeled Male. Only the known Kannada George recordings are reused for explicit Male; unknown-gender legacy recordings remain available through Current. Female and other missing combinations report an explicit localized message. No gender is inferred from browser voice names, and no different gender is substituted.

Language and voice are saved together as a validated two-field preference. Changes stop narration and private media playback, preserve exercise index/attempt/stage, retain scribe and clarification drafts and original/reply recordings, and resolve exact language/voice/transcript matches. The alternate-audio registry starts empty and only accepts generated, approved records in the selected voice's local folder; all female availability remains pending.

[Female preparation notes](dev/elevenlabs-samples/FEMALE.md) and [15 prepared transcripts](dev/elevenlabs-samples/female-samples.json) document instruction, question and mismatch samples for English, Kannada, Tamil, Telugu and Malayalam. The original generator/cache/key loader are reused. The plan is 15 possible new requests, zero verified female cache matches, 1,373 Unicode code points and USD 0.10984 base list-price estimate before voice/account adjustments and taxes. No female generation occurred. Existing 323 audio/cache files were verified byte-identical, including the working Kannada MP3s and user-generated regional samples.

**External blocker:** account and library voice discovery both still returned HTTP 401 with `missing_permissions`, specifically `voices_read`, after explicitly reloading the local key following two reported permission updates. Read-only metadata requests and a signed-in browser fallback were attempted; the native browser could not receive input once minimized. No permissions/account settings were modified. No female candidates/IDs were invented: all five configuration fields remain null, and generation is blocked until configured IDs have fetched female and matching-language evidence. [Discovery status](dev/elevenlabs-samples/voice-discovery-status.json) records the failure without credentials or provider response bodies.

Validation: full app suite **78 tests passed**, followed by the final focused voice suite **11 tests passed**; standalone generation/cache checks **18 passed**. Build and Compose rebuild passed (existing bundle-size warning remains). The final Compose container is healthy and has no key environment variable, credential file or authoring directories. Private-key byte scanning passed for source, bundle, public assets and development artifacts without printing the key.

Against Compose, **4 selector/persistence/draft tests** and **28 audio/practice regressions** passed on desktop and narrow layouts. The initial dev-server run completed its test cases but stalled during teardown and was stopped; these clean Compose runs replaced that result. The refreshed listening server shows **82 entries**, including fifteen disabled pending female entries, and its **2 desktop/narrow checks passed**. Screenshots were inspected at 320 px width with no horizontal overflow. Both **http://localhost:8080/** and **http://localhost:8082/** remain running and return HTTP 200. Evidence: ignored `test-results/female-compose/`, `female-regression/`, `female-review/`.

## Kannada ElevenLabs integration — 27 November 2026

The user's exact three-sample voice-quality approval and audio hashes are recorded in [review.json](dev/elevenlabs-samples/review.json). The [inventory](dev/elevenlabs-samples/kannada-inventory.json) derives all 43 unique finite Kannada utterances from current app content, records actual call sites and explicitly lists the unbounded free-form clarification, arbitrary entry and computed-feedback paths that retain local-voice/text fallback. No new translations, question presets or fragment stitching were introduced.

Before bulk generation, the user was shown **41 new requests, 3,758 characters and USD 0.30064 estimated list-price cost**, plus the exact command `node scripts/generate-kannada-elevenlabs.mjs --generate`. The first sandbox connection was blocked with EACCES; the network-enabled batch then generated 41 complete MP3s with the tested `eleven_v3`, George (`JBFqnCBsd6RMkjVDRZzb`), Kannada language and `mp3_44100_128` settings. Two exact approved samples were reused with matching request/transcript/audio hashes. The shorter approved mismatch sample was not spliced into the longer app feedback. An unchanged dry run now reports **43 verified cache hits and zero new requests**.

All 43 outputs were decoded using Chrome before activation, with valid finite duration and non-silent RMS. Together they contain 390.32 seconds and 6,290,861 bytes. Runtime now prefers exact Kannada MP3 transcript matches while preserving every original WAV/manifest. Hash checks confirmed all **220 original audio/manifest files across five languages** remain byte-identical. All new clips require human listening; the two reused recordings retain only their sample-level voice-quality approval. Text, pronunciation, full-content and account redistribution reviews remain separately pending.

`npm.cmd run build` passed (Vite reports a 546.46 kB main chunk warning). `npm.cmd test` passed **68 tests**; the standalone generator/cache suite passed **15 tests**, including no-network defaults, missing credentials, credential/quota/rate/server/network failures, full-response writes, regeneration preservation, strict cache identity, corruption detection and refusal to reuse shorter feedback. `node scripts/check-submission.mjs` passed.

Compose was rebuilt and left healthy at **http://localhost:8080/**, with no key environment variable and no development credential file or generator directories in the deployed container. The page and all 43 Kannada MP3s returned HTTP 200; served hashes match the validated manifest. An exact private-key byte scan of source, production bundle, public assets and generated cache passed without printing the key. The Git and Docker exclusions remain in force.

The development listening server was refreshed and left running at **http://localhost:8082/**. It exposes 58 review entries (12 Sarvam, three original ElevenLabs samples and 43 Kannada full-set clips), including scoped approval for the three originals and their two exact reused copies. All 43 bulk review MP3s return HTTP 200. Its desktop/narrow review tests passed **2/2**. The first run hit the stale pre-update process; replacing only the verified listener resolved the issue.

Against the rebuilt Compose app, **36/36 desktop/narrow browser checks passed** in 3.9 minutes across `audio-audit`, `container-audio`, `expanded` and `kannada-elevenlabs`. They exercised actual preview completion in all five languages, rehearsal target/mismatch/success playback, all 43 Kannada MP3 HTTP/decode results, Kannada selection and Stop, clarification's missing-local-voice behavior, recording/handoff, screen-reader mode, interrupted/stalled/rejected playback recovery, draft-review gates and local-only requests. No failures remained in the final runs. Evidence is under ignored `test-results/kannada-compose/` and `test-results/kannada-review/`.

## Sarvam twelve-sample preparation — 27 November 2026

Prepared exactly three complete draft utterances for Kannada, Tamil, Telugu and Malayalam: instruction, fraction question for `(x + 1) / 2`, and the exact existing grouping mismatch explanation for `x + (1 / 2)`. Spoken fraction texts expand symbols/numerals and spell the variable name phonetically in each script. Existing app text/audio and the verified playback controller were not changed. All native-speaker, text, pronunciation and listening reviews remain pending.

Development generator: `scripts/generate-sarvam-samples.mjs`; documented in [the sample guide](dev/sarvam-samples/README.md). Official REST, v3 language/voice recommendations, commercial licensing and current Terms/EULA were checked online. Selected explicit `bulbul:v3`, Kannada/Telugu/Malayalam `shubh`, Tamil `ishita`, pace 0.9, complete 22050 Hz WAV utterances. These are candidates for listening, not approved replacements. Twelve texts total 1,257 Unicode code points, estimated ₹3.77 at the guide's ₹3/1000-character rate before taxes/account rounding. No SDK/runtime dependency was added.

**Credential unavailable:** only presence was checked, never printed. `SARVAM_API_KEY` was absent in the process environment; no workspace `.env` was found. Dry-run passed; actual generation exited with the missing-credential message before network requests. **Zero Sarvam files generated, zero generation cost incurred by this task.** No live API response, codec output, Sarvam audibility or pronunciation has been verified. The generator records actual provenance only after receiving audio; it does not fabricate generated assets or approvals.

The separate loopback listening page is **http://localhost:8082/**, running via `node scripts/serve-sarvam-samples.mjs`. It shows language, intended text/meaning, model/voice/pace, pending review and unavailable Play controls. Generated files and provenance are excluded from Git and Docker build context. No browser credential entry, cloud call, voice substitution or bulk-replacement action exists. Native page review controls use one player with Stop/replay/error behavior, but real generated playback remains untested until credentials are supplied. The user must give listening feedback before bulk changes.

**Actual checks:** two opt-in Playwright page checks passed (desktop and narrow): twelve samples/buttons, all disabled while ungenerated, explicit zero-generated status, no password input, no horizontal overflow, screenshots captured under `test-results/sarvam-review/`. Script syntax and dry-run validated; submission document check passed; the existing main app at **http://localhost:8080/** returned HTTP 200 and remains operational. Earlier main-app playback results are preserved, not claimed rerun for this isolated development tooling. Account-specific raw-audio redistribution rights remain pending; the linked sample guide distinguishes product embedding from standalone sample distribution under Sarvam's terms.

## Audio and practice-screen audit — 27 November 2026

Audited the container-served app at **http://localhost:8080/**. Findings below distinguish reproducible technical defects from unverified listening/language quality. Earlier verification and publication evidence are retained below.

### Reproduction and diagnosis

- **Reproduced before editing:** select a different expression part while the whole reading plays. The selected text changes but the old audio keeps playing. The regression failed at both 1440×1000 and 390×844. Baseline broken-file recovery and both English two-attempt flows passed. A baseline screen-reader-mode test had an incorrect exact-label locator and timed out before selecting the mode; those two failures are test errors, not evidence of an app failure.
- **Confirmed in code and exercised after fixing:** `AudioContext` disables app narration in Screen reader first mode; previously it gave no nearby reason. Arbitrary clarification questions and non-curated entries use local speech synthesis. Without a matching local voice they cannot be spoken; curated audio still works. This is an availability limitation, not a missing WAV. The added clarification test forces no voices, reaches the explicit Play control and checks the unavailable-voice status.
- **Reproduced during mobile regression:** loading status inserted above the page shifts the Preview button during a triple click; a later click can land on Begin instead. Notices now render outside document flow. Desktop/mobile rapid replay regression checks one active player, Stop, exercise change and language change.
- The shared playback controller already serialized narration and native recording players and guarded stale events. It did not clear the previous status on every stop, bound loading time, or wait for the speech synthesis start event before claiming Playing. Those gaps are now repaired. Native recording playback still enters the same stop/ownership controller; capture locks playback from request through finalization.
- **Not reproduced by listening:** unnatural/broken regional pronunciation or headphone silence. No human or native-speaker listening was available. **Not reproduced technically in the sampled local runs:** multi-second regional startup lag, missing/wrong curated files, unsupported WAV decoding, silence or clipping. Do not interpret those negative technical findings as pronunciation approval.

Resolution trace: selected locale → selected exercise AST → locale-specific `describe`/feedback text → exact text match in that locale's manifest → local WAV via HTML audio. Non-matching dynamic text → matching local device voice only. The default is App audio; Screen reader first deliberately suppresses narration, now with a visible explanation. Target playback remains behind private-listening consent and stops on capture/handoff, exercise/locale changes, retry/end and page hiding. No target explorer DOM is passed to the scribe.

### Changes

Kept the existing controller and capture/session logic. Added a 12-second loading deadline, waiting/started/error states, caught synchronous synthesis failures, retained rejected `play()` handling and generation guards, and cleared status during Stop or player replacement. Replaying starts the selected clip from the beginning. Failed/blocked playback leaves the text and replay controls available; it does not silently switch languages or call a cloud service.

Student now has a prominent localized **Play whole expression/part** and nearby Stop inside the explorer. Clarification has an explicit Play-labelled question control. The audio-mode selector has an explicit accessible label and a translated draft explanation when narration is off. Existing live-status announcements remain. Layout updates shorten headings, tighten spacing, group the optional visual expression with its structural reading, and put Retry/Next immediately after feedback rather than below both comparison cards. Cream/navy/teal typography, large controls, keyboard focus and reduced motion remain. No provider, key, paid dependency or audio regeneration was introduced.

### Quality findings and limits

All **215 manifest WAVs** were read: none silent, no 16-bit clipped samples. Regional assets are complete utterances generated using `@echogarden/espeak-ng-emscripten@0.3.5`, `dra/kn`, `dra/ta`, `dra/te`, `dra/ml`, 145 words/minute, mono 22050 Hz PCM. English uses Microsoft Zira Desktop at Windows rate -1. No separately spoken words are stitched at runtime. Structural punctuation/labels and Latin `x` may produce mechanical cadence; this is an engineering hypothesis requiring native review. The sample-generation chunks belong to the same utterance. See [AUDIO_PROVENANCE.md](AUDIO_PROVENANCE.md) for per-language findings and measured leading intervals.

Instructions, exercise-1 question/target and grouping feedback were sampled through real Chrome playback in all five languages. Four regional desktop measurements of Play invocation → `playing` across those three sample types ranged **23.7–56.5 ms** locally. They include real HTML media progression with device synthesis made unavailable; they are not hardware sound-output or linguistic checks. Browser output volume, headphones, real microphone intelligibility, native mathematical wording/pronunciation and assistive-technology participant review remain pending. The existing regional audio has not been replaced or certified as natural.

### Actual validation and evidence

- **Final unit run: 65 tests passed across eight files.** An earlier unit run had one obsolete Listen-label assertion; it was updated for the new Play label and affected suites passed before this full run.
- **Production build passed inside Compose**, including strict TypeScript. Final `up --build -d --wait` recreated the image/container, reached healthy, and host HTTP returned 200. New app assets: `index-zCQpkfJC.js`, `index-CYWtdCC6.css`. **Left running at http://localhost:8080/** for manual listening.
- **36 container browser checks passed** in the final interaction/layout batch (1.5 minutes): desktop 1440×1000 and narrow 390×844, regional feedback additionally at 320px. Includes all four regional instruction/target/feedback samples, exercise selection/Next, Stop/replay, races, broken-file retry, rejected play, loading timeout and stale events, screen-reader mode, missing dynamic voice during clarification, target stopping/hiding, microphone errors, keyboard flow, clarification preservation and mismatch/retry/success.
- After the last two visual corrections (hover contrast and removing a duplicate private structural reading), **6 affected desktop/mobile browser checks passed** (20.2 seconds), including screenshot capture and both complete two-attempt rehearsals. No runtime audio logic changed after the 36-check run.
- The earlier broader 38-check batch passed 36: mobile rapid-click exposed the loading-layout defect, and mobile fresh-startup playback also failed during this iteration. Both passed in the 36-check rerun after the notice change. A container rebuild overlapped part of the earlier batch; that batch is retained as intermediate evidence, not final validation.
- Separate measured-timing/clarification run: **5 passed**. All-five preview completion and English target/mismatch/success completion passed at both widths in the earlier broader batch; they were not rerun after visual-only corrections. None of these checks is claimed as human audible playback.
- Inspected Student, Scribe and Feedback screenshots at both widths. Inspection found and corrected Play hover contrast and duplicated private text. Feedback actions now precede comparisons; native controls/focus remain large and visible. Regional checks assert no horizontal overflow at 320px. `node scripts/check-submission.mjs` passed; review flags remain pending.

Preserved screenshots: [before Student](evidence/audio-audit/before/narrow-student.png), [after Student](evidence/audio-audit/after/narrow-student.png), [after Scribe](evidence/audio-audit/after/desktop-scribe.png), [after Feedback](evidence/audio-audit/after/narrow-grouping-feedback.png), [Play hover](evidence/audio-audit/after/desktop-play-hover.png). Both widths of all three screens are under `evidence/audio-audit/before/` and `after/`. Measured start-event records: [Kannada](evidence/audio-audit/timing/kn-IN.json), [Tamil](evidence/audio-audit/timing/ta-IN.json), [Telugu](evidence/audio-audit/timing/te-IN.json), [Malayalam](evidence/audio-audit/timing/ml-IN.json). Full test output remains under ignored `test-results/audit-before`, `audio-fixes`, `audio-final`, `audio-timing` and `audio-visual-final`.

Reproduce with Compose running: set `$env:PRACTICE_URL='http://localhost:8080'`, then run `npx.cmd playwright test audio-audit.spec.ts practice.spec.ts expanded.spec.ts --output=test-results/audio-final`. Use `container-audio.spec.ts` for all-language preview and English target/feedback completion. Real speakers/headphones, native language reviewers and participant checks are still needed; no new voice provider or cost was introduced.

## Manual-testing restart and publication preparation — 27 November 2026

Restarted the existing image with `docker compose -p maths-scribe-submission up -d --wait`. Compose reported **healthy**, bound to `127.0.0.1:8080`, and a host `Invoke-WebRequest` to **http://localhost:8080/** returned **HTTP 200** with the app root present. **Left running for manual testing at the user's request.** This is a restart/HTTP check; the five earlier Chrome results below were preserved, not claimed rerun.

Reviewed the publication file set for credential files, common secret/token/private-key patterns, personal absolute paths and generated artifacts. No credential values were found. Generalized personal paths in documentation; copied selected historical screenshots and Compose evidence into tracked `evidence/` paths. Only two host-path labels were redacted from the public Compose status copy; original files remain in ignored `test-results/`. Evidence text copies use UTF-8. Dependencies, caches, builds, full test output, editor/agent settings and credential-file types are ignored; bundled WAVs remain required source assets. README now gives the verified Compose command and correctly requires an existing server when `PRACTICE_URL` is set.

Final Git publication-candidate scan: **297 files**, including all **215 WAVs** and selected evidence; **zero detected credential values, credential files or personal absolute paths**. Verified generated directories are excluded and **74 local Markdown links** resolve. `node scripts/check-submission.mjs` passed. This was a pattern-based scan of the initial file set, not a guarantee against every possible secret format. Final Compose status remained healthy; no application code changed and no earlier browser result was overwritten.

Initialized a local Git repository on `main`; no commit, remote or public upload has been made. Git inspection used a command-scoped `safe.directory` because the sandbox account differs from the workspace owner; no global Git configuration was changed. Project license, bundled-audio distribution confirmation, actual team/contact details and public repository/video URLs still need the owner. Human review limitations below are unchanged.

## Clean Compose verification — 27 November 2026

**Passed automated container verification at `http://localhost:8080/`.** Docker Desktop 4.100.1, Engine 29.9.3, Compose v5.7.1, context `desktop-linux` (Linux/amd64). No application secret keys, `.env` files, build secrets or runtime credentials were supplied. Compose has no application environment or secret configuration; `.dockerignore` excludes `.env*`.

Executed the project-scoped procedure: `docker version`, `docker compose version`, `docker context show`, `docker compose -p maths-scribe-submission config`, `down --remove-orphans`, `build --pull --no-cache`, then `up --build -d --wait` and `ps`. The clean build pulled both base images, ran `npm ci` (zero reported vulnerabilities), strict TypeScript and Vite successfully. Startup reached **healthy** with `127.0.0.1:8080->8080/tcp`. Finished that run with `down --remove-orphans`; `ps -a` showed no project containers. The later manual-testing restart above leaves the app running. Restart command: `docker compose -p maths-scribe-submission up --build -d --wait`.

The first build failed because `docker-credential-desktop` was missing from this terminal's PATH. Retried successfully after prepending `%LOCALAPPDATA%\Programs\DockerDesktop\resources\bin` to the command process's PATH. No credential configuration was changed. The sandbox initially could not access Docker's config/pipe; the authorized commands ran outside that sandbox. nginx logged an expected inability to modify its read-only config; startup and health checks succeeded.

| Actual container check | Result |
| --- | --- |
| Main screen | Fresh Chrome context loaded the container app; main-screen screenshot inspected. Language choices, exercise selector, draft statuses and practice controls rendered. |
| Bundled preview audio | All five languages played through the real HTML media pipeline to `ended`, with positive `currentTime`, no media errors and language-specific local WAV sources. |
| Complete exercise-1 rehearsal | Target audio completed; synthetic microphone recording, handoff, confirmed `x + (1 / 2)`, exact grouping feedback, retry with cleared entry, new recording and confirmed `((x + 1)) / (2)` succeeded. Target, mismatch and success audio each reached playback completion. |
| Recording replay and clarification | Existing two-attempt test replayed the captured recording and passed without page errors. Separate clarification test preserved the draft and original recording and added a reply. |
| No-key/local runtime | No password inputs or external HTTP(S) requests in the five-preview flow; fresh-startup local-assets check passed. |
| Container restrictions | Inspected read-only root, all capabilities dropped, no-new-privileges and `/tmp` tmpfs. `id` returned uid/gid 101; writing the app directory failed read-only, while writing `/tmp` succeeded. |
| Browser result | **5 tests passed (1.5 minutes)**, installed Chrome, desktop 1440×1000, against `http://localhost:8080/`. |
| Cleanup | Project container and network removed; no machine-wide prune. |

Reproduce the browser run while Compose is healthy:

```powershell
$env:PRACTICE_URL = 'http://localhost:8080'
npx.cmd playwright test --project=desktop --grep 'all five bundled|target, mismatch|records, hears|clarification preserves|fresh startup' --output=test-results/compose
```

Added `tests/e2e/container-audio.spec.ts` to observe real media completion, without replacing playback APIs. Fixed the existing local-assets assertion to compare the configured origin (so `localhost` is supported) and disabled the Vite fallback when an external `PRACTICE_URL` is supplied. No application/runtime fix was needed. Host `npx.cmd tsc --noEmit` also passed; unchanged unit suites and mobile flows were not rerun.

Evidence: [main screen](evidence/compose/container-audio-all-five-b-41c68-t-external-requests-or-keys-desktop/main-screen.png), [mismatch](evidence/compose/container-audio-target-mis-dcbec-plete-two-attempt-rehearsal-desktop/mismatch.png), [success](evidence/compose/container-audio-target-mis-dcbec-plete-two-attempt-rehearsal-desktop/success.png), [Compose status](evidence/compose/compose-ps.json), [health checks](evidence/compose/health.json), [container log](evidence/compose/container.log).

**Limits:** the computer-use browser host was unavailable. Automated Chrome playback completion verifies more than HTTP/WAV availability, but no person listened through speakers/headphones. The procedure's human audible-playback check remains pending, as do real microphone speech intelligibility, native-speaker review and assistive-technology participant checks. Browser recording used synthetic input. No pronunciation approval or real-user validation is claimed.

## Submission-pack preparation (before Docker installation)

Earlier Docker checks found no installation. That finding is superseded by the successful clean Compose run above. [SUBMISSION.md](SUBMISSION.md) retains the project-isolated procedure and remaining human playback check.

Completed [SUBMISSION.md](SUBMISSION.md), the [180-second demo plan](DEMO_SCRIPT.md), and [five language audio-review checklists](AUDIO_REVIEW_CHECKLIST.md). The demo is a timed plan, not a recorded or human-rehearsed result. No portal submission, public link or SDK integration is claimed.

Affected checks for this documentation/status work: `node scripts/check-submission.mjs` passed all document/local-link checks, five six-category checklists, 30 sample paths, all 215 asset paths, pending review flags and continuous 180-second time slots. **Five new UI status tests passed**, verifying visible draft/review/availability text, acknowledgement guards and unchanged pending flags after entering practice in every language. TypeScript `--noEmit` passed. Runtime code and audio assets were not changed, so the previously passed production build and media/browser checks were reused rather than rerun.

All overall text/audio/pronunciation review fields and all per-clip review fields remain pending. Human reviewer identities and approvals remain unset. Native-speaker review and real microphone/screen-reader validation are still required; the checklist does not grant approval.

## Highest-priority actionable blocker resolved: regional curated audio

Regional targets and feedback previously depended on installed device voices, making the core exercise silent on this machine. Kannada, Tamil, Telugu and Malayalam now each have **43 bundled, offline-generated synthetic WAVs**. Together with the preserved English assets, there are **215 clips**. All ten curated exercises' target/part/contrast/feedback scripts and preview can play without browser voices, keys or cloud speech. Arbitrary entries/questions still require a matching local voice.

Affected checks only: **16 locale/audio tests passed**, including source/audio SHA-256 matching, required language voice, PCM format and non-silent sample energy. **8 regional Chrome flows passed** across desktop and mobile; tests expose only an English device voice and make synthesis throw if called. Each flow plays the selected language's bundled target and grouping feedback, asserts locale-specific WAV requests, and checks 320px feedback reflow. Artifacts are under `test-results/regional-audio/`. Production build passed. The earlier full-suite results below were reused rather than rerun.

This resolves curated-audio availability, **not human approval**. All text/audio/pronunciation review flags remain pending and draft acknowledgement is retained. The next submission-critical task is native-speaker mathematical-script/pronunciation review and a blind/low-vision participant's walkthrough. See `AUDIO_PROVENANCE.md` for reproducible generation, pinned authoring dependency and integrity metadata.

## Actual checks

| Check | Result |
| --- | --- |
| Full `npm.cmd test` | **56 tests passed** across seven files. |
| Affected locale/audio tests after wording updates | **12 passed**. Unchanged passing suites were not rerun unnecessarily. |
| Final production build | **Passed** strict TypeScript and Vite bundling after all fixes. |
| Broad Chrome run | Initially **17 of 20 passed**. Three failures exposed Tamil/Telugu/Malayalam horizontal overflow at 320px. |
| Expanded layout rerun | Nine of ten passed after progress/heading fixes. Malayalam exposed a further selector-width issue. |
| Final regional mobile checks | **4 of 4 passed** after constraining the selector. All four languages complete the 390px practice flow and have no feedback-page overflow at 320px. |
| End-dialog regression | Initially failed desktop/mobile focus restoration. After closing the native dialog before restoring focus, **2 of 2 passed**, including pending-microphone cancellation. |
| Fresh production preview | **2 of 2 passed** at `http://127.0.0.1:4173`. Loaded only local assets, played the bundled preview and required no keys. This is not a Docker check. |
| Audio | **215 bundled WAVs**, 43 per language. Regional clips additionally have verified source/audio hashes, correct language-voice provenance and non-silent PCM samples. Human review remains pending. |
| Development server | `http://127.0.0.1:5173/` responded HTTP 200 and remains available. |
| Docker Compose | **Passed automated verification:** clean build, healthy startup, read-only operation and five Chrome checks at `http://localhost:8080/`; human listening remains pending. See current run above. |

Across targeted runs, 22 distinct browser scenario/viewport combinations are covered: the original eight practice/clarification/microphone/keyboard cases, two power/Next cases, eight regional flows, two fresh-startup cases and two End-dialog cases. These were not all rerun in one final batch: affected failures were rerun after fixes. No known automated failure remains. The runner emits a harmless host `NO_COLOR`/`FORCE_COLOR` warning.

One production smoke run initially shared a browser-test output directory and disturbed temporary trace artifacts. Later runs use dedicated output directories; the evidence links below are from those runs. This was a test-artifact collision, not an application failure.

## Behavior verified in the expansion

- Ten unique fraction, bracket and power exercises accept harmless spacing/parentheses, match their own confirmed entries and distinguish their intended contrasts. All ten have precise scope explanations and mathematical counterexamples/domain distinctions.
- The original exact grouping explanation is preserved. Power feedback distinguishes a whole base from a single powered term; other entries receive a concrete first-differing-subtree description. Structural fidelity remains separate from mathematical equivalence and unknown results.
- Retry keeps exercise/locale and clears clips/draft/result. Next clears the round before changing the target. The scribe never receives the target prop or private explorer DOM before confirmation.
- Clarification retains the original recording, expression, question and cursor. Returning without a reply after microphone denial preserves them and restores input focus.
- Playback is locked from permission request through finalization. Cancellation/page hiding invalidates pending capture and stops late streams. End dialog interrupts capture and restores focus to its actual trigger when cancelled.
- All five draft packs cover UI, syntax recovery, structural math readings and ten contrast explanations. `lang` follows selection. Missing regional voices produce explicit native-language status; neither English nor a remote voice is silently substituted.

## Layout inspection

Inspected desktop English power feedback and Tamil Student screenshots, plus regional narrow feedback and the corrected Malayalam 320px screen. Native glyphs render on this Windows environment. Progress items shrink/wrap, long headings and controls wrap, and the audio-mode selector stays inside its container. Narrow tests enable reduced motion.

Representative artifacts:

- [Desktop power feedback](evidence/final-layout/expanded-a-power-exercise--f3904-t-and-Next-clears-the-round-desktop/power-feedback.png)
- [Desktop Tamil Student](evidence/final-layout/expanded-ta-IN-draft-flow--94aaa--English-voice-substitution-desktop/ta-IN-student.png)
- [Narrow Kannada feedback](evidence/final-mobile/expanded-kn-IN-draft-flow--6587e--English-voice-substitution-narrow/kn-IN-feedback.png)
- [Narrow Tamil feedback](evidence/final-mobile/expanded-ta-IN-draft-flow--94aaa--English-voice-substitution-narrow/ta-IN-feedback.png)
- [Narrow Telugu feedback](evidence/final-mobile/expanded-te-IN-draft-flow--0ad94--English-voice-substitution-narrow/te-IN-feedback.png)
- [Corrected Malayalam 320px feedback](evidence/final-mobile/expanded-ml-IN-draft-flow--3227e--English-voice-substitution-narrow/ml-IN-feedback.png)

## Current limitations and next submission-critical task

- **Human container playback check remains pending.** Clean image/build, healthy Compose startup, read-only operation and container-served synthetic capture/playback passed; a person must still listen through actual speakers/headphones.
- **Dynamic audio remains partial.** All five languages have bundled curated recordings. Arbitrary entries/questions outside those transcripts still require matching local browser voices; missing voices are reported without English/cloud substitution. Regional synthetic speech needs native-speaker pronunciation approval.
- **All human review remains pending.** Text coverage, text review, audio availability/review and pronunciation review are distinct fields. Regional packs require draft acknowledgement. No reviewer approval was invented. See `CONTENT_REVIEW.md` and `public/audio/review-status.json`.
- **Real microphone and assistive technology checks remain pending.** Browser tests use synthetic audio. Real permission prompts, intelligibility, headphones, hardware interruptions, NVDA/Edge or Chrome and VoiceOver/Safari need participant/device checks. Automated labels/focus tests do not establish WCAG conformance.
- **Further display/input checks remain:** actual 400% zoom, 200% text resizing, forced colors, touch and fonts on other operating systems. Native numeral entry is not implemented; parser digits/operators are ASCII. Native media-control language follows the browser/OS.
- **Privacy is cooperative:** bundled targets remain inspectable; screen-reader history and OS caches cannot be erased by the app. Recordings stay in memory and are never uploaded.

Before **30 November**, prioritize native-speaker mathematical-script/pronunciation review, approval or replacement of the synthetic clips, and a blind/low-vision user's real microphone/screen-reader walkthrough, including human listening through the container-served app. No key integration is needed for the core exercise.

---

# Milestone one verification (historical baseline)

27 November 2026. Tested locally on Windows with Node 24.18.0, npm 11.16.0 and installed Google Chrome. The original `ARCHITECTURE.md` and `DESIGN.md` are preserved; implementation resolutions are in `DECISIONS.md`.

## Passed

| Check | Result |
| --- | --- |
| `npm.cmd test` | **29 tests passed** across expression semantics, workflow, capture lifecycle and transition guards. |
| `npm.cmd run build` | **Passed** strict TypeScript checking and Vite production bundling. |
| `npm.cmd run test:e2e` | **8 tests passed**, four scenarios each at 1440×1000 and 390×844. Narrow project also enables reduced motion. |
| Local development server | Running at **http://127.0.0.1:5173/**; HTTP 200 verified. |
| Bundled English audio | All seven generated files have valid RIFF/WAV headers and nonempty audio data. Chrome reached actual playback for grouping and success feedback. |
| shadcn MCP | Official user configuration entry added; existing configuration prefix preserved. Tools subsequently appeared and successful audit/registry calls verified connectivity. |

The browser demonstration records a synthetic microphone through the real browser recording pipeline, plays the original clip, submits `x + (1 / 2)`, verifies the exact grouping explanation and bundled feedback playback, retries with cleared state, and submits `((x + 1)) / (2)` successfully. Clarification preserves both the original clip and draft while adding a separate reply. Keyboard tests exercise recording, expression entry, review, confirmation and focus transitions. Target content is absent from the scribe view before submission.

Microphone checks cover permission denial, missing/unreadable hardware, unsupported capture, empty audio, interruption, recovery, cancellation and disposal of a stream arriving after cancellation. Unit tests verify URL cleanup on retry, confirmation invalidation, edit cursor restoration and rejection of a stale comparison result.

The mathematical tests distinguish redundant grouping, different division scope, safe constant-folding equivalence, unknown equivalence and denominator domain changes. Agreement at sampled inputs is never reported as proof of equivalence.

## Visual inspection

Reviewed Chrome screenshots for Student, Scribe and Feedback, plus the narrow microphone error state. Cream/navy/teal colors, large controls, focus outlines, stacked narrow cards and readable expression descriptions are present. Browser assertions found no horizontal page overflow at either tested width. Screenshot artifacts are regenerated under `test-results/`:

Historical screenshots were generated by the milestone-one tests. Current, dedicated-run artifacts are linked in the updated section above; test output cleanup can replace older files.

The computer-use browser host reported unavailable; repository Playwright tests used installed Chrome instead. There were no page JavaScript errors in the two-attempt demo. No final build or test failures remain. The test runner emits a harmless host color-environment warning (`NO_COLOR` / `FORCE_COLOR`).

## Still unverified / incomplete

- **Docker execution:** Docker is missing. `Dockerfile`, Compose and nginx configuration exist, but image pulls, build, health check, read-only container startup and container-served capture have not run.
- **Real microphone:** actual browser permission prompts, real microphone hardware, recorded speech intelligibility, headphones and device interruption behavior need a participant/device check. Browser tests use synthetic audio and unit tests use controlled adapters.
- **Screen readers:** NVDA/Edge or Chrome and VoiceOver/Safari need hands-on testing. Accessible labels, native controls, text descriptions, status announcements and keyboard focus tests do not establish full assistive-technology usability or WCAG conformance.
- **Further visual checks:** 200% text resizing, 400% zoom/320px reflow, forced colors and real touch use remain manual checks. Only the desktop and 390px narrow layouts were inspected here.
- **English audio review:** bundled clips are offline synthesized speech. Pronunciation, pace and mathematical scope wording still need human review. Arbitrary entry/question readbacks depend on an installed local English browser voice; the UI reports when one is unavailable.
- **Other languages:** Kannada, Tamil, Telugu and Malayalam remain visibly planned and disabled; translation, local fonts and audio are not implemented.

## Review flow

Open the running dev server and follow the two-attempt walkthrough in `README.md`. No API keys are requested. For real microphone checks, let the student record their own description; the normal app has no synthetic-recording bypass. End the session to discard clips and draft, or stop the dev server from its terminal when finished.
