# Maths Scribe Rehearsal — architecture

Current extension, 28 November 2026: the existing React session reducer and deterministic comparison remain authoritative. `SaathiPanel` owns only help UI state and receives a reset scope plus recording availability, never a session, exercise, target or draft. Its local catalog and optional English device speech reuse the playback controller. The optional internal Node help service accepts topic IDs only and returns approved catalog IDs; raw generated text is never rendered. No assistant action changes practice state. See [adapter contract](server/README.md) and the current [verification](VERIFICATION.md). The proposed baseline below is historical.

Status: proposed architecture, 27 November 2026 (Asia/Calcutta). This deliverable contains planning documents only. No app, dependencies, containers or MCP servers have been installed or implemented.

Implementation note: the paragraph above records the original planning deliverable. The app now exists; see `DECISIONS.md`, `CONTENT_REVIEW.md` and `VERIFICATION.md` for the current ten-exercise implementation, language coverage and verified limitations. The architectural baseline below is retained.

## 1. Product contract and scope

A blind or low-vision student privately explores a stored practice expression, then records a dictation for a human scribe. The scribe listens to that original recording, asks for clarification when needed, builds an expression and confirms the app's interpretation. Only that confirmed structured entry is compared with the stored target. Feedback explains scope and structure in text and audio without blaming either participant.

For target `(x + 1) / 2` and entry `x + (1 / 2)`, say: “The target divides the whole sum by two. Your entry divides only the one by two.”

MVP boundaries:

- One browser tab on one shared device; explicit Student/Scribe handoff. No accounts, server database, remote participant connection or authentication.
- A bundled, curated practice set, deterministic comparison and reviewed feedback templates. No LLM, cloud transcription or automatic grading of the original recording.
- No secret keys, Wispr API dependency or required external dictation service. An optional system dictation tool may help a scribe enter text later, but cannot bypass parsing and confirmation. Its availability is outside the MVP.
- A practice task asks whether the scribe captured the target expression. It does not assess the student's ability to solve an equation or establish who caused a discrepancy.

## 2. Workspace and prerequisites inspected

Initial workspace: `<workspace root>`. A hidden-file-inclusive directory listing contained **zero entries** before these documents were created. No package manifest, source code, Git metadata, local MCP configuration or applicable `AGENTS.md` was found in the workspace or checked ancestor instruction paths. There were no existing project files to alter.

| Prerequisite | Observed result | Consequence / next action |
| --- | --- | --- |
| Node.js | `v24.18.0`, `node.exe on PATH` | Available. Pin compatible dependency versions and a Node 24 container during implementation. |
| npm | `11.16.0` via `npm.cmd --version` | Available. Bare `npm` selects `npm.ps1`, which this PowerShell execution policy blocks. Use `npm.cmd` on this machine; no policy change is required. |
| Git | `2.52.0.windows.1` | Available. `git rev-parse --is-inside-work-tree` reports no repository. No `git init` was run. |
| Docker | `docker` absent from PATH; standard Docker Desktop executable and CLI paths absent | Missing for container validation. Install Docker Desktop with Linux containers and Compose v2 before testing the container flow; engine and Compose availability remain unverified. |
| Browser / microphone | Not exercised during documentation | A working microphone, explicit browser permission and localhost or HTTPS must be checked during implementation. |
| Regional audio / fonts | No assets exist | Reviewed language packs, local font assets and recorded audio are required before claiming complete five-language support. |

The available Node version meets Vite's documented Node baseline; dependencies have not been resolved or installed. See the [Vite guide](https://vite.dev/guide/).

### shadcn MCP availability

**No shadcn MCP tools are available to this Codex session.** The exposed tool inventory has no shadcn tools. `~/.codex/config.toml` exists and mentions MCP, but contains no shadcn reference. Configuration contents and credentials were not printed or changed.

Checked absent: workspace `.vscode/mcp.json`, `.vscode/settings.json`, `.mcp.json`, `.codex/config.toml`; user `%APPDATA%/Code/User/mcp.json`, `~/.copilot/mcp-config.json` and `~/.config/github-copilot/mcp.json`. User `%APPDATA%/Code/User/settings.json` exists and has no shadcn reference.

This is a session-availability result and a check of common local paths, not a claim that no other VS Code profile or Copilot configuration exists. A separately configured Copilot server does not demonstrate that Codex can call its tools. The [shadcn MCP documentation](https://ui.shadcn.com/docs/mcp) describes client-specific setup. No setup was performed. shadcn is optional; accessible native controls and local components can support the design without it.

## 3. React, TypeScript and Vite structure

Use a client-only React + TypeScript SPA built with Vite. Keep strict TypeScript settings, a lockfile, local CSS tokens and bundled assets. Choose and pin package versions when scaffolding; do not scaffold over these documents. Keep the experience in memory rather than URL-driven routes, so browser Back cannot restore a private target view during handoff.

| Layer | Responsibility |
| --- | --- |
| `app/` | Root shell, session provider, discriminated state union, reducer, transition guards and focus effects. |
| `features/student/` | Language selection, private expression explorer, recording and handoff readiness. |
| `features/scribe/` | Original/clarification playback, structured editor, validation and explicit confirmation. |
| `features/feedback/` | Result explanation, audio controls, retry and end-session actions. |
| `domain/expression/` | AST types, bounded parser, validation, normalization, rendering, speech descriptors and comparison; pure functions without React or browser APIs. |
| `services/` | Cancellable recording and playback, reviewed audio lookup, announcements and cleanup. Inject these adapters in tests. |
| `content/` | Private target definitions, stable message IDs, locale packs, audio manifests and review status. |
| `components/` | Buttons, status panel, accessible audio controls, error summary and expression presentation. |

A reducer owns transitions; effects own asynchronous browser operations. Each operation carries a session/attempt token. Ignore late results from an old attempt and dispose of any stream or object URL they return. React remounts and development effect replays must not open extra microphones or duplicate announcements. Domain functions return typed results; no `eval`, generated JavaScript or raw HTML from entries.

## 4. Explicit workflow states

Model the following as a discriminated union. Loading/error variants carry their originating state and allowed recovery action. A role label alone never authorizes a transition.

| State | Entry behavior and allowed transitions |
| --- | --- |
| `languageSelection` | Choose `en-IN`, `kn-IN`, `ta-IN`, `te-IN` or `ml-IN`; choose audio mode and preview a public instruction. Continue only after acknowledging any unavailable language assets. → `privateExploration`. |
| `privateExploration` | Student role; load target into a private explorer. Offer whole expression, numerator/denominator, base/exponent and term navigation. Target speech requires an explicit private-listening action. → `recording.requesting`, or back to language selection. |
| `recording.requesting` | Explain microphone permission; allow cancel. Permission granted for the current attempt → `recording.active`; failure → `recording.error`. |
| `recording.active` | Stop all app speech/playback; show recording and elapsed time. Stop → `recording.finalizing`; cancel deletes partial audio → private exploration. |
| `recording.finalizing` | Collect final audio and validate nonempty data. → `recording.review` or recording error. Handoff disabled until finalized. |
| `recording.review` | Student can play, delete/re-record or accept the clip. Accept first unmounts target UI, cancels target speech and clears private announcements → `handoff`. |
| `handoff` | Neutral screen: “Your recording is ready. Pass the device to your scribe.” No target text or target-dependent accessible names. Scribe explicitly chooses “I am the scribe” → `scribeEntry`. |
| `scribeEntry` | Human listens to original recording; edits a draft AST. → `confirmation` only when valid; → `clarification.handoff` when clarification is requested. |
| `clarification.handoff` | Retain draft and original clip. Hide editor for student handback; show the scribe's question without the target. Student confirms readiness → `clarification.recording` (requesting/active/finalizing/review substates). |
| `clarification.privateExploration` | Optional explicit student-only detour from the question panel. Reuse the private-listening guard and explorer; retain the question, original clip and draft. Return to reply recording only after stopping target audio. Accepted reply still goes through neutral `clarification.return` before scribe access. |
| `clarification.recording` | Record a separately labelled reply. Accept → `clarification.return`; cancel or failure offers return to existing draft. Original clip is never replaced. No target speech plays during reply recording. |
| `clarification.return` | Neutral “Pass back to your scribe.” Scribe acknowledges → `scribeEntry`, with original clip, ordered replies and retained draft. |
| `confirmation` | Show and speak only the entered expression, including explicit scope. “Edit entry” → scribe entry. “Confirm and compare” freezes a validated AST snapshot → `comparing`. |
| `comparing` | Stop playback, run bounded deterministic comparison on frozen target and entry. Reject duplicate submit. → `feedback`, or `comparisonError` with recoverable return to confirmation. |
| `feedback` | This explicit submission authorizes shared reveal of target and entry. Show structure result and mathematical relation separately; offer “Listen to feedback,” stop/replay, retry and end. → `retry` or session end. |
| `retry` | Neutral handback. After student readiness, increment attempt ID, clear entry/confirmation/results/audio, cancel pending effects and return to private exploration with the same target and language. Never retain previous entry hints in the next scribe screen. |

End-session cleanup is available from every stable screen. It stops active work, clears sensitive state and returns to language selection. If an action discards a clip or draft, name that consequence inline; reserve a small confirmation dialog for an explicit destructive restart/end action. Avoid automatic timeouts that erase work.

`recording.error` retains whether capture was for the original dictation or a clarification reply. Retry re-enters the matching permission request; returning to a scribe draft always uses the neutral return handoff. It never clears a usable original clip because a clarification recording failed.

Core invariants: compare requires a current confirmed AST; every edit invalidates confirmation; scribe UI never receives the target prop; feedback is unavailable before confirmation; record and playback are mutually exclusive; a failed/cancelled microphone request cannot produce a ready clip. Clarification does not count as a new attempt. Retry does.

## 5. Structured expression model and entry

Proposed TypeScript model (specification only):

```ts
type Expr =
  | { kind: 'number'; value: string } // validated signed decimal; exact value
  | { kind: 'variable'; name: 'x' }
  | { kind: 'add'; left: Expr; right: Expr }
  | { kind: 'subtract'; left: Expr; right: Expr }
  | { kind: 'fraction'; numerator: Expr; denominator: Expr }
  | { kind: 'power'; base: Expr; exponent: Expr }
  | { kind: 'group'; child: Expr };
```

Each editor node also has a stable UI ID outside semantic equality. Targets have IDs, ASTs and reviewed spoken descriptions. Drafts allow empty slots in a separate `DraftExpr` model; they cannot be compared until converted to a valid `Expr`.

MVP grammar: signed numbers, `x`, binary `+`, `-`, `/`, `^` and parentheses. No multiplication, equations, arbitrary identifiers, functions or implicit multiplication. Exponents must validate to integer literals from 0 through 9, optionally grouped; broader exponents are deferred. Negative numeric literals are supported; unary negation of an expression is represented as `0 - expression`. Limit input to 256 characters, 128 nodes, depth 16 and 12 digits per numeric literal. Reject incomplete syntax, nonfinite values, oversized expressions and a denominator provably equal to zero. A variable denominator is allowed with its domain restriction retained. Treat `0^0` as undefined for this practice model.

Primary input is an accessible linear text field with a deterministic parser and optional insert controls for fraction, power and group. Precedence: power before unary minus, then fraction/division, then addition/subtraction. Addition/subtraction and division associate left; power associates right, subject to the exponent restriction. Parentheses override parsing: `-2^2` means `0 - (2^2)`, while `(-2)^2` has a negative-number base. A standalone negated number becomes a signed number node; other unary negations become subtraction from zero. For example `x + 1 / 2` means `add(x, fraction(1, 2))`; `(x + 1) / 2` means `fraction(add(x, 1), 2)`. Unsupported or ambiguous text produces a specific error, never a guessed entry. Pasting and optional system dictation use exactly the same path.

Show a visual typeset preview and a plain-language structural reading from the same AST. “Fraction: numerator x plus one; denominator two; end fraction” is preferable to ambiguous “x plus one over two.” Provide stable IDs and paths such as `numerator.right` for errors and differences. Render controlled tokens or MathML; do not treat typed content as HTML. Screen-reader rendering will be tested before choosing the final math renderer.

## 6. Comparison and feedback rules

Keep two independent results:

```ts
type Comparison = {
  structure: 'match' | 'mismatch';
  mathematics: 'equivalent' | 'different' | 'unknown';
  differences: Difference[]; // ordered AST paths and reviewed explanation IDs
  evidence?: ExactWitness | SafeRewriteProof;
};
```

1. Validate both ASTs. Invalid drafts remain an input error and are never reported as a mismatch.
2. Remove `group` wrappers after parsing. This ignores redundant parentheses while preserving the operator tree they caused. Canonicalize number spelling (`01.0` and `1` have the same value). Compare node kinds, ordered children and exact numeric values.
3. Do not reorder terms, reassociate sums, cancel fractions or simplify arithmetic in the structural pass. `1 + x` versus `x + 1`, and `1 / 2` versus `0.5`, are structural mismatches even if mathematically equivalent. `((x + 1)) / (2)` matches `(x + 1) / 2`.
4. Generate a small, ordered difference list: operator/scope changes first, then changed values or missing nodes. Detect the example's whole-sum numerator versus fraction-as-right-term pattern and use its reviewed feedback. Fall back to explicit descriptions of the two differing subtrees. Never invent an explanation from an audio transcript.
5. Mathematical relation is a separate bounded check over real-valued expressions, including definedness. Exact rational arithmetic (integer numerator/denominator) avoids floating-point equality. A limited proof pass may fold defined constant subtrees and remove safe `+ 0`/`- 0` identities; only identical resulting trees with preserved domains establish equivalence. No domain-changing cancellation such as `x / x → 1`.
6. If no proof is available, evaluate at a fixed small set of exact rational inputs, such as `0, 1, -1, 2, 1/2`. A defined unequal pair is a proof of difference. A point at which only one expression is defined proves a domain difference. Agreement at all checked inputs is **unknown**, never proof of equivalence. Enforce work limits and return unknown rather than hanging.

Expected distinctions:

| Target / entry | Structure | Mathematics | Feedback intent |
| --- | --- | --- | --- |
| `(x + 1) / 2` / `((x + 1)) / (2)` | Match | Equivalent | “Your entry matches the target.” |
| `(x + 1) / 2` / `x + (1 / 2)` | Mismatch | Different; at `x = 1`, values are `1` and `3/2` | Explain division scope using the product example. |
| `x + (1 + 1)` / `x + 2` | Mismatch | Equivalent by constant folding | “These have the same mathematical value, but the entry changes how the expression is written.” |
| `1 + x` / `x + 1` | Mismatch | Unknown under the intentionally limited proof pass | Explain term order; say “Mathematical equivalence has not been established by this checker.” |
| `x / x` / `1` | Mismatch | Different domain at `x = 0` | Explain the denominator restriction; do not claim identical expressions. |

The practice success criterion is structural match. “Structure differs” never automatically becomes “incorrect mathematics.” A mathematically different entry means a different expression, not a judgement that the student's mathematics is wrong. The UI may explain the limits of an unknown result without exposing evaluator internals.

## 7. Local audio lifecycle and clarification

Request microphone access only after the student's Record action. Use `getUserMedia({ audio: true })` and `MediaRecorder`. Detect supported recording MIME types at runtime, keep the recorder's actual type, and wait for final data before enabling handoff. Media recording capabilities vary by browser; see [MediaRecorder](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder).

Microphone capture requires a secure context; localhost supports local development. Distinguish permission denial, no input device, busy/unreadable device and unsupported capture. Permission can remain pending indefinitely, so keep a cancel action. Cancellation invalidates the request; if its stream arrives later, stop it immediately. See [getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia).

Keep recordings as in-memory `Blob`s and object URLs. No upload, download, localStorage, IndexedDB, service-worker recording cache or telemetry. Student review and scribe playback expose play/pause, seek, replay, duration and labelled original/reply clips. Never autoplay a recording. An empty clip is an error; do not claim a nonempty clip necessarily contains intelligible speech. Cap each clip at two minutes and three clarification replies per attempt, with an advance warning and ability to finish normally. A fourth request offers a fresh attempt rather than silently dropping a reply.

Clarification is a human exchange: the scribe types a question, hands back the device, and the student records a reply. Both retain the original clip and the scribe's draft until retry/end. Optional private re-exploration requires headphones and an explicit return to student exploration; it must pass through the same target-hiding handoff before scribe return. No automatic speech interpretation occurs.

Central cleanup pauses audio, detaches its source, revokes URLs, releases Blob references, stops all microphone tracks, removes recorder listeners and cancels speech/timers. Run it on replacement, cancel, retry, end, unmount and best-effort page exit. Stop recording on page hiding/device interruption and mark interrupted audio for student review; never silently resume capture. In-memory cleanup does not promise forensic erasure or control over browser/OS caches. Refresh loses the session; warn users before intentional in-app departure when practical.

## 8. Accessibility, focus and private target handling

- Semantic headings, landmarks, form labels and native buttons. Tab/Shift+Tab navigate; Enter/Space activate; radio groups use standard arrow navigation. No global single-key recording shortcuts, custom keyboard traps or mandatory drag actions. Expression insert buttons return focus to the insertion position.
- On a screen transition, focus the new heading (`tabIndex=-1`); on validation failure, focus an error summary with links to affected input. Modal focus returns to its trigger. Local async updates preserve focus. Sticky controls must not cover focused content.
- Use one stable polite live region for brief state messages and an assertive error announcement for capture failures. Do not announce elapsed time every second, duplicate whole screens or speak the target through a global status channel. [W3C status message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) supports announcing updates without moving focus.
- Give users a choice of app audio or screen-reader-first mode. App audio uses explicit Listen/Stop controls; screen-reader-first mode avoids competing narration. All speech has an equivalent readable text view. Stop audio on state changes and before recording.
- Private exploration offers whole-expression and part-by-part reading with named numerator, denominator, base, exponent and group boundaries. Headphone guidance precedes any target audio; users control when it plays. A low-vision student can explicitly reveal the visual target while in student mode.
- During handoff, unmount the private DOM, MathML, hidden descriptions and target-derived labels; remove it from live regions, tooltips, page title, URL/history and scribe component props. Cancel queued speech, clear app announcement text and render a neutral heading before confirming readiness. Avoid focus restoration into removed private content.
- Store target/entry/audio only in session memory; no console logging, analytics, network calls or crash payloads containing them. Scribe screens never show target previews or hint-producing validation against the target. The confirmation preview describes only the scribe entry.
- This is cooperative role privacy on a shared client, not security isolation. Bundled targets can be inspected in source/devtools, and assistive technology may retain previously spoken content. Clear the app's buffer but do not promise to erase a screen reader's history. Use separate authorized sessions and a server if adversarial secrecy becomes a requirement.
- Target WCAG 2.2 AA, 200% text resizing, 400% zoom/reflow, visible focus, sufficient contrast and reduced motion. Manually test NVDA with Edge/Chrome and VoiceOver with Safari; automated checks alone cannot establish usability for this audience.

## 9. Five-language text and audio

| Language | Locale | Planned pack |
| --- | --- | --- |
| English | `en-IN` | UI, structural math wording, errors, feedback and recorded practice audio. |
| Kannada | `kn-IN` | Same coverage, reviewed by a native speaker familiar with school mathematics. |
| Tamil | `ta-IN` | Same coverage and review. |
| Telugu | `te-IN` | Same coverage and review. |
| Malayalam | `ml-IN` | Same coverage and review. |

Message IDs and ASTs are language-neutral. Each locale pack includes labels, long instructions, permission/error/retry messages, math vocabulary, whole-expression descriptions, scope feedback and audio manifest entries with matching text IDs and review metadata. Mark `draft`, `language-reviewed`, `math-reviewed` and `audio-reviewed` separately. None of these packs or recordings exists yet; no regional translation is being presented as reviewed in this deliverable.

Prefer bundled, human-reviewed recordings for the finite target set, instructions and common feedback patterns. Ship all five local script font families or a verified local fallback with licences; allow multi-line labels and avoid fixed-height text boxes. Set document `lang` and tag embedded language names. Keep canonical parser tokens ASCII for MVP; display localized guidance and explicitly explain accepted digits/operators. Locale numeral entry is a later decision.

Dynamic entry readback can use a matching on-device speech voice only after capability checks and user choice. `SpeechSynthesisVoice.localService` distinguishes local from remote services; see [MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService). Do not silently use a remote voice for private targets. Browser voices are not a guaranteed source of all five languages. Missing voices need a reviewed local phrase/number audio composition path; a language cannot be labelled audio-complete until the supported expression vocabulary is covered. A screen reader and text remain available, with a clearly named option to change audio language. Never silently substitute English or advertise text-only fallback as complete audio support.

Language review must cover native-script labels, fraction/group/power boundaries, pronunciation of x and numerals, politeness, the example scope explanation, negation/subtraction, permission recovery instructions, audio/text agreement and intelligibility with blind/low-vision users. English mathematical wording also needs review. Exact local voice coverage, phrase joins and pronunciation require device testing.

## 10. Container and startup contract (future implementation)

Do not create runnable container files during this documentation task. Future files:

- `Dockerfile`: two-stage build; pinned compatible Node 24 image uses lockfile-driven `npm ci` and `npm run build`. Copy only `dist/` into an unprivileged static-server image listening on 8080. Pin concrete image versions/digests during implementation. Follow [Docker multi-stage build guidance](https://docs.docker.com/build/building/multi-stage/).
- `docker-compose.yml`: one `web` service built from the workspace, map `127.0.0.1:8080:8080`, read-only filesystem with required temporary directories as tmpfs, no audio mounts, credentials or persistent volumes. Add an HTTP health check and an appropriate local static-server config. See [Compose quickstart](https://docs.docker.com/compose/gettingstarted/).
- `.dockerignore`: exclude `.git`, `node_modules`, build/test artifacts, private local files and any `.env*`. Container serves bundled text, fonts and audio; microphone capture remains in the host browser.

Proposed local startup after scaffolding and dependency installation:

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1
# Open the localhost URL printed by Vite.
```

Proposed container startup after Docker is installed and its engine is running:

```powershell
docker version
docker compose version
docker compose config
docker compose up --build -d
# Open http://localhost:8080 and select language/audio preferences.
docker compose down
```

No `.env`, API token, cloud account or server microphone permissions are required. Initial package/image downloads require network access; bundled runtime use should not require external services. Localhost is the supported first demo origin; accessing a LAN IP on plain HTTP can block microphone capture. Remote hosting requires HTTPS. Container startup/health checks and actual microphone capture remain untested because Docker and an app are absent.

## 11. Meaningful implementation checks

Use Vitest for pure domain/reducer tests, React Testing Library for interaction and Playwright for complete keyboard flows with controlled media adapters. Keep assertions about observed behavior and cleanup. Browser fake audio cannot replace a real microphone/screen-reader check.

| Scenario | Setup / action | Observable acceptance |
| --- | --- | --- |
| Correct entry | Record, hand off, enter `((x + 1)) / (2)`, confirm. | Nothing compares before confirm; result is structural match and equivalent. Text and audio message agree. |
| Structural mismatch | Same target; enter `x + (1 / 2)` and confirm. | Both ASTs have the intended different scopes; feedback uses the exact whole-sum/one-only explanation. Mathematical evidence uses a differing value, not a false positive at `x = 0`. |
| Clarification | Scribe enters a draft, asks “Does the two divide the whole sum?”, student records a reply, returns device. | Original clip and draft survive; reply is separately playable; target is absent from scribe DOM/accessibility labels; no comparison occurs until reconfirmation. |
| Retry | From feedback, choose same-expression retry, acknowledge student handback. | New attempt has no prior draft, result or clips; old URLs are revoked, tracks stopped, speech cancelled. Same target remains private; late callbacks cannot restore old state. |
| Microphone failure | Denial, missing device, unreadable/busy device, unsupported API and permission still pending. | Each has useful text and announcement; retry/cancel work; no handoff on empty audio. Cancelling pending permission then granting it releases the late stream. |
| Mathematics distinction | Compare constant-foldable equivalents, reordered terms, variable denominator and redundant groups. | Equivalence, difference and unknown stay separate from structural match; agreement on sample inputs is never used as proof. |
| Keyboard/privacy | Complete all three screen flows without mouse; inspect focus, live regions, target removal and Back behavior. | Predictable focus and labels; no target announcement during handoff or recording; no keyboard trap. |
| Languages/audio | Exercise all locale packs, missing assets, missing local voices and audio stop/replay. | Correct `lang`, reviewed pack status, no silent language change, no overlapping audio; unavailable coverage is stated. |
| Local/container smoke | Run production build and Compose; inspect requests and refresh. | No secret prompt or external runtime request, static assets load, refresh starts a fresh session, media works on localhost. Docker check pending installation. |

Manual accessibility validation includes a blind/low-vision user's private exploration, scribe confirmation readback, regional-language pronunciation, zoom/reflow and reduced-motion behavior. No implementation checks have run in this documentation-only task.

## 12. Proposed folder structure

Only `ARCHITECTURE.md` and `DESIGN.md` are created now. Everything below except those documents is proposed:

```text
wisperxai/
├── ARCHITECTURE.md
├── DESIGN.md
├── README.md
├── package.json
├── package-lock.json
├── index.html
├── vite.config.ts
├── tsconfig.json
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .gitignore
├── deploy/static-server.conf
├── public/
│   ├── audio/{en-IN,kn-IN,ta-IN,te-IN,ml-IN}/
│   └── fonts/                         # fonts and licence files
├── src/
│   ├── main.tsx
│   ├── app/{App.tsx,session.ts,reducer.ts,focus.ts}
│   ├── features/
│   │   ├── student/{StudentScreen.tsx,PrivateExplorer.tsx,Recorder.tsx}
│   │   ├── scribe/{ScribeScreen.tsx,ExpressionEditor.tsx,Confirmation.tsx}
│   │   └── feedback/FeedbackScreen.tsx
│   ├── components/{Button.tsx,AudioControls.tsx,StatusPanel.tsx,ExpressionView.tsx}
│   ├── domain/expression/{types.ts,parse.ts,validate.ts,normalize.ts,compare.ts,speak.ts}
│   ├── services/{recording.ts,playback.ts,announcements.ts}
│   ├── content/{targets.ts,review-status.ts,audio-manifest.ts}
│   ├── content/locales/{en-IN,kn-IN,ta-IN,te-IN,ml-IN}.ts
│   └── styles/{tokens.css,global.css}
└── tests/{domain/,workflow/,e2e/}
```

## 13. Unresolved decisions and first milestone

Decided for MVP: shared-device session, React/TypeScript/Vite, local-only audio, confirmed structured entry, explicit state reducer, no general computer algebra system and no required shadcn MCP.

Decisions requiring implementation evidence:

- Choose pinned React/Vite/tooling versions and static-server image; confirm build compatibility and Docker behavior once Docker is installed.
- Choose native MathML versus a bundled renderer after NVDA/VoiceOver trials. A plain-language structural reading is required in either case.
- Recruit reviewers and record/review all five language packs; decide whether reviewed phrase composition provides acceptable dynamic entry audio. Exact device voice coverage remains unknown.
- Confirm target device/browser/microphone matrix with participants, and tune recording limits and editor assistance after usability testing.
- Consider a stronger mathematical equivalence engine only if unknown results hinder practice; it must preserve domain restrictions and remain independent of structural grading.

**First implementation milestone:** scaffold the React/TypeScript/Vite shell while retaining these documents, then complete one English vertical slice for `(x + 1) / 2`: private exploration → local recording/review → safe handoff → scribe entry/clarification → explicit confirmation → deterministic feedback → retry. Include keyboard focus and cleanup from the start. Exit when the five core scenarios above pass, microphone denial recovers, a real screen-reader/manual recording check succeeds, and local startup works without keys. Add the container flow and validate it once Docker is available; full multilingual release remains gated on reviewed text and audio.
