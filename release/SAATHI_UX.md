# Ask Saathi UX update - 29 November 2026

The default panel now opens with Ask Saathi, the requested greeting/description, four practice suggestions, Ask about using the app, the replay placeholder, Send and Close. No Local help heading, unavailable-adapter notice, opt-in adapter control or permanent speech/configuration warning is shown. It makes no live-AI claim. Configuration/API details remain in [developer diagnostics](../server/README.md); the current panel makes no adapter discovery or provider requests.

Guidance receives only the typed helper question and the workflow stage. A fixed stage-to-guidance map distinguishes student, scribe, handoff, clarification, confirmation, feedback and retry. It never receives exercise IDs, targets, expression drafts, clarification text or recordings; it has no session dispatch or comparison mutation. Requests for hidden targets/answers retain the privacy response. Unsupported questions use the exact bounded recovery text requested by the owner.

Opening never speaks. Read aloud/Stop still use the shared audio owner and are disabled by capture or Screen reader first mode. Only requested playback reports loading/error/status. Original/reply recordings, expression drafts and deterministic maths feedback are unchanged. Existing wave/blink/speaking animation, stored motion preference and reduced-motion handling are retained.

Header/Close and input/Send are separate from the scrolling guidance region. The visual viewport handler still resizes the mobile sheet; the enlarged mobile input displays the full placeholder. Keyboard Tab/Shift+Tab wrap inside the dialog, Escape/Close restore launcher focus, and scope changes clear helper text without changing the practice draft.

## Actual pre-deployment verification

- **18 affected unit/interaction checks passed** across Saathi topic/stage/privacy, workflow and capture; **3 server adapter tests passed**. No provider calls were made.
- **12 local desktop/narrow browser checks passed** for opening, all suggestions, unsupported questions, keyboard navigation, privacy, original/draft retention, speech exclusion and animation/reduced motion; then **2 final geometry checks passed** after enlarging the mobile input, with 1366x768 / 1024x600 / 390x844 / 320x420 screenshots.
- Axe-core checked **10 helper states** (opening/reply at desktop, laptop, mobile, keyboard-height simulation and 200% root text). No detected tagged A/AA violations or panel horizontal overflow. This is not screen-reader/IME validation or certification.
- Inspected default desktop/mobile opening, private refusal, 320px keyboard-sized composer and laptop screenshots. Physical microphone/speaker, native phone keyboard/IME and screen-reader participant checks remain pending.

Evidence: [axe](../evidence/saathi-ux-2026-11-29/axe.json), [unit log](../evidence/saathi-ux-2026-11-29/unit.log), [browser log](../evidence/saathi-ux-2026-11-29/browser-local.log), [geometry log](../evidence/saathi-ux-2026-11-29/geometry.log). The first browser attempt exposed a real focus-wrap gap (fixed) and an ambiguous Stop test selector (corrected to exact match). Final passes supersede those failures.

Push and deployment use the existing public GitHub repository and Site `appgprj_6b0c226714f081918719da4ab51dab47`. Only the clean, audio-excluded source is copied to the isolated hosting checkout. Hosted verification is recorded after publication; no hosted result is claimed before running it.
