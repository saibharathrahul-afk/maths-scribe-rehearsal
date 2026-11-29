# Language content and audio review

Deadline: 30 November 2026. All content remains a draft until a named reviewer approves it. Generated files do not constitute human review.

Start with [AUDIO_REVIEW_CHECKLIST.md](AUDIO_REVIEW_CHECKLIST.md): six linked samples per language covering instructions, fractions, brackets, powers, mismatch and success, with intended meanings and separate pending review fields. A complete approval still requires the full 43-clip manifest pass.

| Language | Text coverage | Text review | Audio availability | Pronunciation review |
| --- | --- | --- | --- | --- |
| English (`en-IN`) | Complete UI, validation, structural readings, ten contrast explanations and 43 narration transcripts | Pending | 43 bundled offline synthetic WAVs; arbitrary entry/question readback needs a local English voice | Pending |
| Kannada (`kn-IN`) | Same draft coverage | Pending | 43 bundled offline synthetic WAVs; other readbacks need a local Kannada voice | Pending |
| Tamil (`ta-IN`) | Same draft coverage | Pending | 43 bundled offline synthetic WAVs; other readbacks need a local Tamil voice | Pending |
| Telugu (`te-IN`) | Same draft coverage | Pending | 43 bundled offline synthetic WAVs; other readbacks need a local Telugu voice | Pending |
| Malayalam (`ml-IN`) | Same draft coverage | Pending | 43 bundled offline synthetic WAVs; other readbacks need a local Malayalam voice | Pending |

The UI separately displays text status, bundled/device audio availability and pronunciation review. Regional packs require acknowledgement that they are unreviewed. No English or remote voice is silently substituted when a regional voice is missing. `voiceschanged` updates device capability status. A missing voice leaves structural text and screen-reader access available; this is not described as complete audio support.

Sources of truth are `src/content/regional-ui.ts`, `regional-main.ts`, `regional-feedback.ts`, `locales.ts` and `describe.ts`. English copy remains in its existing modules. Type checks require every static UI/validation key in all four regional packs. Product/brand names and algebraic `x` remain unchanged. Parser input still uses ASCII digits/operators; localized numeral entry is not implemented. System fonts, including Nirmala UI where installed, supply script coverage; no remote fonts are fetched.

Each `public/audio/<locale>/manifest.json` contains the exact target/part/contrast/feedback narration scripts and separate review/availability fields. `public/audio/review-status.json` is the machine-readable overall matrix. Run `node scripts/generate-manifests.mjs` after changing content. The optional Windows authoring command `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/generate-audio.ps1` rebuilds English audio with the installed Microsoft Zira voice. The app itself needs neither Windows synthesis nor keys.

Submission review must cover fraction numerator/denominator terminology, subtraction of a group, whole-base powers versus powers of a term, explicit end-of-scope wording, pronunciation of x and numbers, UI recovery instructions, audio/text agreement and intelligibility for a blind or low-vision participant. In particular, confirm regional mathematical terminology with native speakers who know school mathematics. No reviewer identity or approval has been invented.

Regional bundled audio is now generated offline with the matching eSpeak NG language voices, without requiring installed browser voices or cloud services. See `AUDIO_PROVENANCE.md` for the pinned authoring dependency, reproducible command and per-file hashes. These synthetic draft clips remove the curated-exercise playback blocker; they do not constitute approval of the words or pronunciation. Replace clips after review as needed. The next submission-critical task is native-speaker and blind/low-vision review, prioritizing the languages promised for the demonstration.
