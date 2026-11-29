# Maths Scribe Rehearsal — screen design

Current implementation, 28 November 2026: the interface uses peach `#FBE4D8`, soft rose `#DFB6B2`, accent `#854F6C`, secondary `#522B5B`, primary `#2B124C`, text `#190019` and ivory `#FFF9F3` surfaces. Rounded panels, subtle shadows, a compact header and system/Georgia typography extend across welcome, practice and feedback. The welcome uses separate local student/scribe illustrations and independent language radio/sample controls; narrow or enlarged-text tiles put their sample control below the label. Progress is a neutral overview on welcome and marks the current step only after practice begins. The original planning specification below is retained as historical context; see VERIFICATION.md for current evidence and limits.

Status: proposed design, 27 November 2026 (Asia/Calcutta). Companion to [ARCHITECTURE.md](ARCHITECTURE.md). This document specifies three screens and their workflow variants; no UI has been implemented.

## 1. Experience and visual language

The app should feel like a calm, friendly guided practice session. Use short instructions, generous spacing, clear role labels and one prominent next action. Prefer “Let's check what was understood” and “Try this expression again” over scores, punishment, celebration animations or blame. Always distinguish a captured-expression mismatch from mathematical equivalence.

| Token | Proposed value | Use |
| --- | --- | --- |
| Page | Warm cream `#FFF8EC` | Full-page background. |
| Surface | `#FFFFFF` | Expression, recording, editor and feedback cards. |
| Main text | Deep navy `#142B45` | Headings, body text and control labels. |
| Secondary text | `#42556A` | Supporting instructions; do not use faint text for important content. |
| Primary | Teal `#006B63` with white text | Continue, Record, Confirm and Retry actions. |
| Primary hover | `#00544E` | Pointer hover; do not rely on hover for instructions. |
| Soft accent | `#E4F3EF` | Role and privacy panels with navy text. |
| Border | `#687C87` | Input boundaries and control edges. |
| Focus | `#142B45`, 3px outline with 3px offset | Obvious focus around all interactive elements. |
| Error / recording | `#9D2D37` plus icon and text | Errors and active recording; color never carries the meaning alone. |
| Difference | `#7A4A00` on `#FFF0D5` | Explained structure differences, paired with labels. |

Validate final foreground/background pairs for WCAG 2.2 AA contrast during implementation. A visible border or shape identifies controls against cream/white surfaces; subtle shadows are optional decoration.

Typography: local, readable sans-serif with script-appropriate Noto Sans families or verified system fallbacks. Package chosen font files with licences. Body 20px, line height 1.6; field text at least 20px; heading 32–40px; expression preview 28–36px. Regional scripts must retain full ascenders/descenders and readable spacing. Never shrink translated text to fit. Main content width about 760px; wider scribe layout may use 1040px. Buttons at least 56px tall and 48px wide, with 12px separation and visible word labels.

At narrow widths, stack cards and actions in reading order. At 320 CSS pixels / 400% zoom, avoid whole-page horizontal scrolling; wrap structural descriptions and provide an accessible linear expression alternative. At 200% text size, all controls remain usable. A sticky footer is permitted only if it cannot obscure text, errors, focus or the on-screen keyboard.

Shared shell: app name, current role, language control, audio mode, Stop audio and End session; then a text progress indicator and a single main heading. Progress says “Explore → Record → Scribe → Feedback,” with the current step in words and `aria-current="step"`. It is informational, not a way to skip guards. Handoff screens retain only neutral session controls. End session names the loss of recording/draft before clearing them.

## 2. Student screen

Purpose: help the student understand the private target, rehearse a clear description and record the dictation they want the human scribe to hear.

### Layout and hierarchy

```text
Maths Scribe Rehearsal                 Language · Audio · End
Student · Explore → Record → Scribe → Feedback

Your practice, at your pace
Explore the expression privately. Then describe it for your scribe.

┌ Private listening ─────────────────────────────────────────┐
│ Use headphones before listening to your practice expression.│
│ [I'm ready for private listening]                          │
└───────────────────────────────────────────────────────────┘

┌ Explore the expression ────────────────────────────────────┐
│ [Listen to the whole expression] [Stop audio]               │
│ [Numerator] [Denominator] [Previous part] [Next part]        │
│ Current part: numerator                                   │
│ [Show expression visually]                                │
└───────────────────────────────────────────────────────────┘

┌ Your recording ────────────────────────────────────────────┐
│ No recording yet. Record when you feel ready.               │
│ [Record my description]                                   │
└───────────────────────────────────────────────────────────┘
```

This is a logical hierarchy, not a fixed-size canvas. The visual target stays collapsed initially. Its explicit reveal is useful for a low-vision student. Once private listening is acknowledged, expose a screen-reader-readable structural description in the explorer; acknowledgement does not start audio automatically. The part controls adapt to the AST: numerator/denominator for fractions, base/exponent for powers, and ordered terms/groups elsewhere. Labels identify scope and do not require spatial vision.

Before exploration, a language-selection variant offers English, Kannada, Tamil, Telugu and Malayalam with native-script labels supplied by reviewed packs. Use labelled radio choices, an audio preview and “Continue to private practice.” Start focus at the heading and follow ordinary keyboard order through language, audio preference and Continue. Review status is visible in development; missing production assets get a plain-language availability message. No unreviewed translation is implied by a selectable language name.

### Recording and handoff variants

| Variant | Content and actions | Focus / announcement |
| --- | --- | --- |
| Empty | “No recording yet. Record when you feel ready.” Record action; explorer remains available. | No empty audio player. Record button has a complete accessible name. |
| Requesting permission | “Allow microphone access in your browser to start.” Cancel remains available. Record cannot be submitted twice. | Announce waiting once; preserve focus. Do not imply recording has begun. |
| Active recording | Labelled recording icon, “Recording,” elapsed time, prominent “Stop recording,” secondary “Cancel recording.” Private app narration stops. | Transfer focus to Stop after successful capture start; announce start once. Timer is not a live region. |
| Finalizing | “Preparing your recording…” with a static status icon; handoff unavailable. | Preserve the control area and focus until Review is ready. |
| Review | Original clip playback, duration, “Delete and record again,” then “Ready for my scribe.” | Announce “Recording ready”; focus the review heading. Playback starts only on request. |
| Error | “Microphone access was blocked. Allow access in your browser, then try again.” Tailor wording for missing/busy microphone or unsupported recording. Retry and return to exploration stay available. | Announce error once; focus error heading after failure. Never advance with an empty clip. |
| Interrupted | “Recording stopped when this page was interrupted. Review it or record again.” | Stop capture, preserve any finalized partial clip for review; no silent restart. |
| Handoff | “Your recording is ready. Pass the device to your scribe.” Primary “I am the scribe.” No private explorer, target description or target audio remains. | Focus neutral handoff heading only after private content is removed and audio cancelled. |

If no microphone is available, explain the requirement and let the student explore or try again. Do not fabricate a recording or treat a missing clip as a completed handoff. Before the two-minute limit, show a calm notice; reaching the limit finalizes the clip for review. Avoid an alarming countdown.

Clarification uses a Student variant headed “Your scribe has a question.” Show/read the question on request and provide a separately labelled reply recorder. “Send reply back to scribe” leads to a neutral return handoff. The original recording remains available to the scribe. A student who needs private re-exploration must explicitly enter the private explorer and return through the safe handoff; never show the target on the shared clarification panel.

## 3. Scribe screen

Purpose: let the human scribe hear the student and faithfully enter the expression they understood. Do not show the target, target hints, suggested corrections based on the target or a prefilled answer.

### Layout and hierarchy

```text
Scribe · Explore → Record → Scribe → Feedback

Listen, then enter what you understood
You can replay the recording or ask the student to clarify.

┌ Student's original recording ──────────────────────────────┐
│ [Play] [Pause] [Replay]   labelled seek control   00:24     │
│ [Ask for clarification]                                   │
│ Clarification replies appear below, in order.              │
└───────────────────────────────────────────────────────────┘

┌ Your entry ────────────────────────────────────────────────┐
│ Expression                                                │
│ [ x + (1 / 2)                                         ]   │
│ Use x, numbers, +, -, /, ^ and parentheses.                │
│ [Insert fraction] [Insert power] [Group selection]          │
│                                                          │
│ Preview: x + ½                                           │
│ Meaning: x plus a fraction; numerator one; denominator two.│
│ [Listen to my entry]                                      │
└───────────────────────────────────────────────────────────┘

[Review my entry]
```

On desktop, playback/instructions may occupy the left column and the editor the right. DOM order remains playback → clarification → editor → review. On mobile, use that same single-column order. The logical form is still one input plus optional insertion assistance, avoiding an inaccessible drag-based equation canvas.

Input assistance inserts explicit syntax and returns focus to the intended slot. A blank draft has no target-shaped placeholder or example that reveals the active target. Always show the parser's structural interpretation before confirmation. Plain-language readback is the authoritative accessible companion to the visual preview.

### Entry, clarification and confirmation variants

- Empty: “Your entry is empty. Listen, then enter what you understood.” Keep Review available; activating it focuses a helpful validation error at the field. Do not show a success indicator or compare a blank expression.
- Loading audio: show “Preparing playback…” and a persistent Cancel/return action if applicable. A playback failure preserves the draft and offers replay or clarification; it cannot silently substitute a transcript.
- Incomplete/invalid syntax: retain all input, mark the field invalid and explain the specific issue, for example “Close the parenthesis after 1.” Show a linked error summary on Review. Validation checks grammar and supported operations, never closeness to the target. Avoid announcing errors on every keystroke; validate after a pause or explicit Review.
- Clarification request: an inline panel asks “What would you like the student to clarify?” with a labelled question field. “Pass to student” requires a nonempty question. Draft and original clip remain in memory. The student-facing variant hides the editor, and explicit scribe return restores it with the labelled reply list. At the reply limit, offer return to draft or a fresh attempt with the consequence stated.
- Confirmation: heading “Is this the expression you intended?” Present only the entered expression, complete structural reading and “Listen to my entry.” Primary action **Confirm and compare**; secondary **Edit entry**. State “Confirming will reveal the target and feedback to both of you.” Submission is a deliberate shared-reveal boundary.
- Comparing: “Checking the expression…”; prevent duplicate submission and keep the confirmation snapshot stable. No artificial delay. On failure, retain the snapshot and show “We couldn't finish the check. Try again or edit your entry.” Do not display a partial success result.

Focus the Scribe heading at handoff, the confirmation heading on Review, and the error summary on validation failure. Edit returns focus to the expression field with the insertion position retained. Confirmation cannot survive an edit: any change requires review and confirmation again.

## 4. Feedback screen

Purpose: explain what was captured, help both participants understand scope, and offer an encouraging next attempt.

### Layout and example

```text
Feedback · Explore → Record → Scribe → Feedback

The expressions differ in grouping
You can listen to the explanation, then try again together.

[Listen to feedback] [Stop audio]

┌ What changed ──────────────────────────────────────────────┐
│ The target divides the whole sum by two.                   │
│ Your entry divides only the one by two.                    │
└───────────────────────────────────────────────────────────┘

┌ Target ──────────────────┐  ┌ Confirmed scribe entry ───────┐
│ (x + 1) / 2              │  │ x + (1 / 2)                 │
│ Whole sum is numerator. │  │ Only one is numerator.      │
└─────────────────────────┘  └──────────────────────────────┘

Structure: Different
Mathematical relationship: Different values for some x
[Optional: Hear an example with x = 1]

[Try the same expression again] [End session]
```

Both expressions are revealed only after Confirm and compare. Side-by-side cards stack on narrow screens. Difference highlighting uses labelled brackets or underlines plus textual scope descriptions; it cannot rely on red/green or fine visual alignment. Headings say Target and Confirmed scribe entry in text. Give both expressions separate structural readbacks so a screen reader can inspect them without comparing visual positions.

### Result and recovery variants

| Result | Headline and explanation | Next actions |
| --- | --- | --- |
| Match | “Your entry matches the target.” Explain that the same structure was captured. | Replay, same-expression practice, end. No distracting celebration. |
| Structure differs; mathematics differs | Name the scope/operator/value change. The product example uses the exact explanation above. | Listen, inspect expressions, retry. Optional numerical witness is secondary. |
| Structure differs; mathematics equivalent | “The value is the same, but the written structure changed.” Explain the concrete change, such as a simplified constant sum. | Listen and retry capturing the original structure. |
| Structure differs; mathematics unknown | “The written structure changed.” Then “This checker hasn't established whether the expressions have the same mathematical value.” | Explain the known structural change without calling the mathematics incorrect. |
| Feedback not ready / error | “Feedback isn't ready yet” or “We couldn't finish the check.” Never render empty target cards or stale results. | Return to the preserved confirmation or try the check again. |
| Audio loading / unavailable | Show full feedback text immediately. “Feedback audio is loading” or a specific unavailable-language message; offer Stop/cancel, retry audio or an explicit language choice. | Keep text, screen-reader access and practice actions available. No silent language substitution. |

Focus the result heading on entry; announce a brief status without duplicating the full heading and explanation. Feedback audio is available immediately but plays on the user's Listen action, preventing collisions with screen-reader speech. The spoken explanation uses the same reviewed message IDs as visible text. Replay cancels an existing utterance/clip before restarting.

Retry first shows a neutral “Pass back to the student” variant. After “I'm ready to explore privately,” clear all old clips, entry and feedback, and open the same target in Student mode. The scribe cannot use browser Back or a progress link to reopen target feedback within the app. End session clears the session and returns to language selection.

## 5. Shared state and accessibility rules

- Loading states name what is happening and provide recovery or cancellation when meaningful. Use `aria-busy` on the affected region; never block unrelated help or Stop audio. Keep layout stable without long animated skeletons.
- Recording is communicated with an icon, text and elapsed time. A decorative waveform may be omitted entirely; no pulsing or flashing is required.
- Empty states explain the next useful action. Errors appear beside the relevant control and in a focusable summary after a failed action; they are not transient toast-only messages.
- Respect `prefers-reduced-motion: reduce`: remove pulses, waveform animation, spinning loaders, sliding panels and smooth scrolling. Use static icons and status text. Motion carries no essential information. This follows the intent of [W3C animation guidance](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).
- All controls have text labels and persistent instructions. Avoid icon-only microphone, privacy or retry actions. Expose player controls and seek values to assistive technology; no hover-only content.
- App audio and recording never overlap. Stop is always reachable during playback. Screen-reader-first mode suppresses automatic app narration while preserving text and live-region status messages.
- Use focus transitions and live regions for different jobs: headings establish a new screen; brief asynchronous statuses announce updates without stealing focus, as described in [W3C status-message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).
- All five locales need reviewed labels, status/error states, confirmation wording, scope explanations and spoken math boundaries. Wrap long labels, expand cards vertically and verify fonts. See the review gates in `ARCHITECTURE.md`; this document does not supply approved translations.
- Private content must be removed from the DOM and accessible descriptions before handoff, not blurred, visually covered or merely hidden with opacity. A screen reader's history is outside the app's control; private-listening instructions must be candid about the shared-device model.

## 6. Design acceptance before release

Walk through Student → Scribe → Feedback using keyboard and a screen reader, including correct entry, scope mismatch, clarification, retry and microphone denial. Verify clear roles, preserved draft during clarification, reliable stopping of audio, neutral handoff and announced recovery. Check each screen at narrow width, 200% text, 400% zoom and reduced motion.

Have native-language and mathematics reviewers validate all five packs with matching audio; include blind/low-vision participants in private exploration and confirmation trials. Verify final contrast and focus against the actual controls. The layout is proposed and has not undergone rendered UI or participant testing.

The first implementation milestone is the English vertical slice and its five core scenarios described in [ARCHITECTURE.md](ARCHITECTURE.md#13-unresolved-decisions-and-first-milestone). Regional audio production, renderer selection and Docker validation remain explicit follow-up work.
