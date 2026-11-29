# Implementation decisions

27 November 2026. The original architecture/design are preserved as the design baseline. The following resolutions apply to milestone one.

- The earlier documentation-only restrictions are superseded by the implementation request. Docker files are created, but execution remains unverified while Docker is missing.
- English is available. Kannada, Tamil, Telugu and Malayalam are displayed as planned and cannot be selected. The architecture's five-language selection describes the later release.
- The core target, its parts, audio preview, exact grouping feedback and success feedback ship as locally synthesized WAV files, generated using the installed Windows Zira voice. Their exact source text is in the audio manifest. These work without browser speech voices or network access. Other dynamic readbacks use only an English browser voice reporting `localService=true`, with a clear missing-voice message and no remote fallback. Human audio review is still pending; synthesized audio is not presented as human-reviewed coverage.
- Native controlled expression markup supplies visual fractions/powers; a separate plain-language structural description is the accessible equivalent. No external math renderer or font request is required. Final NVDA/VoiceOver quality remains a manual review gate.
- The scribe's draft is text parsed into a validated AST at review, rather than a partially valid node editor. Harmless whitespace and group wrappers are ignored after parsing. Confirmation freezes the AST. Optional insert controls are deferred because an accessible text editor completes this milestone.
- All audio actions are explicit; screen-reader-first mode disables app narration. No recording is fabricated or bypassed in the normal app. Automated tests inject browser media APIs; real microphone permission, capture quality and intelligibility require manual testing.
- Clarification always has a neutral student handoff, separate reply recording and neutral scribe return. The original clip and draft survive. Re-exploration is an explicit student-only detour behind the private-listening guard.
- Structural matching and bounded mathematical checks are independent. Exact rational evaluation supplies counterexamples; safe constant folding supplies limited equivalence proofs. Sample agreement returns unknown. Domain restrictions are preserved.
- Retry clears old draft, result, recordings and pending work immediately, before the student handback acknowledgement, reducing stale sensitive content. The target and language remain the same.
- The exact requested official shadcn entry was appended to the user Codex configuration without changing the previous content. Initially no reload capability or shadcn tools were exposed. During implementation the runtime exposed the tools; successful `get_audit_checklist` and `view_items_in_registries` calls verified the connection. No restart is currently needed for tool availability in this session. Official Button/Alert documentation and registry details inform local native components; generated shadcn components are not installed.
- UI copy, validation messages, math speech wording and locale availability live in `src/content/`, separate from workflow and media logic. English is the only enabled pack.
- The local dev server is intentionally left running as requested. This overrides the Sites skill's usual final preview teardown. No hosting registration or publication is needed.

Sources: [shadcn MCP](https://ui.shadcn.com/docs/mcp), [Button](https://ui.shadcn.com/docs/components/button), [Alert](https://ui.shadcn.com/docs/components/alert), [Codex MCP](https://developers.openai.com/codex/mcp).

## Expansion toward the 30 November submission

The milestone-one notes above are history. The following changes supersede the single-target and English-only limitations, while preserving the original practice contract:

- Ten curated exercises reuse the bounded parser and exact comparison. Each has a precise contrast explanation; other mismatches identify the first differing subtree and its scope. Parenthesis wrappers and numeric spelling remain harmless, while reassociation/simplification remain separate from structural fidelity.
- Exercise selection is allowed before practice. Retry keeps both locale and exercise. Next clears clips/draft/result before changing the target and returns through student handback. Scribe components still never receive the target.
- Capture owns a central playback lock from permission request through finalization. Page hiding interrupts pending permission and releases a late stream; it never starts capture later in the background. Opening End session interrupts capture and stops playback. Cancelling permission returns focus to Record.
- Clarification retains the expression, question and insertion position. A failed reply or return without replying preserves the original clip and draft, and restores scribe focus. Native media controls and app narration obey the same recording lock.
- All five language packs now have complete draft UI, grammar messages, math scope readings and ten contrast explanations. Regional packs are selectable only after an unreviewed-content acknowledgement. English also shows pending review. No native-speaker review has been claimed.
- Text coverage/review, audio availability/review and pronunciation review are distinct fields. English has 43 offline synthetic assets. Regional packs have 43 transcripts each but no bundled recordings; only a matching local voice can read them. Missing voices are explicitly reported, with no remote or English substitution.
- Native script system fonts are used, with Nirmala UI as a fallback where installed. Regional progress labels must wrap at 320px without widening the page. ASCII digits/operators remain the parser input contract.
- Docker remains absent at this inspection. Compose execution is blocked; a fresh local production preview is checked independently without keys or external runtime asset requests. It is not a substitute for container validation.
- Preserve existing project documents and dependencies. `CONTENT_REVIEW.md` and the audio manifests record what still needs a real reviewer before the deadline.

## Regional audio blocker resolution

The highest-priority actionable functional blocker was that a regional practice target/feedback could be silent without installed device voices. All four regional languages now have 43 bundled synthetic WAVs, generated offline with pinned `@echogarden/espeak-ng-emscripten@0.3.5` as a development-only authoring dependency. The engine is not shipped in the browser. Generation validates the required language voice and records text/audio SHA-256 hashes. Manifest regeneration preserves verified assets and does not mark changed/unverified regional files available.

Curated playback now selects the current locale's bundled clip before looking for a device voice; no English/cloud substitution is introduced. English assets and existing workflow/comparison logic are preserved. Review acknowledgement and all pending review flags remain. Native-speaker pronunciation review and real participant testing are still submission gates; synthetic file availability cannot resolve those human checks.
