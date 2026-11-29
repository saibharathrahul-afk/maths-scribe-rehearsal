# Female voice samples and selection

**Paused for submission at the user's request.** The runtime Voice selector is hidden and practice uses existing recordings. Development tools, cache, candidate configuration and the first-sample listening gate are retained for later. No new voice discovery or generation requests are authorized by this pause. The sections below document the retained development workflow, not active submission features.

The current recordings and working Kannada integration are preserved. Language and voice are stored together in `practice-audio-preferences`; recordings and scribe drafts are not persisted there. Changing either stops playback while preserving exercise index, attempt, stage, original/reply recordings, scribe draft and clarification draft.

The accessible, localized Voice selector offers **Current voice (default), Male and Female**. Current is separate because English already uses female Windows Zira recordings; it must not be relabeled Male or replaced. Current preserves the existing bundled audio and local-device fallback. Explicit Male can reuse the known Kannada George recordings; English has no bundled male recording, and the other regional recordings do not have verified gender metadata. Those missing combinations are explained without silently substituting another voice. Current voice continues to play the existing recordings in every language.

Female remains **pending generation and approval** in all five languages. `public/audio/voice-recordings.json` is an empty approval registry. Runtime plays alternate audio only for an exact language/voice/complete-text match, with `generated: true`, `listeningReview: approved` and a local path in the selected voice's folder. No arbitrary local voice is substituted for an explicit gender choice. Development sample generation alone never activates app audio or implies full-language approval.

## Candidate discovery blocker

Read-only calls to the official [account voice endpoint](https://elevenlabs.io/docs/api-reference/voices/search) and [library endpoint](https://elevenlabs.io/docs/api-reference/voices/voice-library/get-shared) returned **HTTP 401, missing_permissions, voices_read**, including after explicitly reloading the local key following both reported permission updates. The library also rejected an unauthenticated request. A signed-in browser library was visible, but native input was blocked when its window became minimized. No account/permission settings were changed.

**No female candidates or IDs are verified yet.** Voice listing is now optional: the user may copy female candidate IDs directly from their ElevenLabs account. These are user-selected candidates, not provider-verified female/native-language voices. One successful TTS sample verifies account access only; gender, native pronunciation, suitability and approval still require listening feedback. No IDs are invented and no single voice is assumed suitable for every language.

## Manual account selection: one sample first

Fill only the selected language's field in [config.json](config.json); leave other fields null until candidates are chosen:

| Language | Field |
| --- | --- |
| English | `femaleVoiceIds["en-IN"]` |
| Kannada | `femaleVoiceIds["kn-IN"]` |
| Tamil | `femaleVoiceIds["ta-IN"]` |
| Telugu | `femaleVoiceIds["te-IN"]` |
| Malayalam | `femaleVoiceIds["ml-IN"]` |

Paste the **voice ID**, not the API key, as a JSON string in that field. The API key stays only in `.env.elevenlabs.local`. Existing `voiceIds`, model and output format are unchanged. Supply the chosen language and ID in chat or save its field and identify the language; the first test does not need other languages configured.

Example command for a selected Kannada candidate (replace `kn-IN` with another supported locale as needed):

```powershell
node scripts/generate-elevenlabs-samples.mjs --female-first=kn-IN --dry-run
# One billable TTS request; no voice-listing request or separate access probe:
node scripts/generate-elevenlabs-samples.mjs --female-first=kn-IN --generate
```

This selects **one complete instruction utterance only** using the tested `eleven_v3` model and the configured candidate ID. The TTS request both verifies access and returns the first MP3. A matching verified cached sample is reused without a new access request; this is reported as prior-generation evidence, not a fresh account-access check. Existing mismatched files are preserved and refused. First-sample mode does not accept `--regenerate` or perform automatic retries.

TTS errors are reported with static, sanitized messages: invalid credentials, missing TTS permission, unavailable/not-found voice, quota/payment/rate limit, failed request or invalid audio/network failure. Provider bodies, headers, exception objects and the key are never printed. Success records actual access verification and **user-reported female, pending listening** provenance, never automatic approval. The instruction appears in the existing listening page at http://localhost:8082/ after generation.

The generator stops after that single sample and waits for user feedback. [female-first-review.json](female-first-review.json) is currently empty; approval is recorded only from actual feedback and tied to the selected voice ID, exact instruction transcript and audio hash. A TTS success does not fill this record. Remaining-sample generation is blocked until feedback explicitly authorizes it, even if voice-listing metadata becomes available. After that approval, `--female --locale=kn-IN --generate` can resume only that language's remaining cached/missing samples. No current app recording or selector is modified by these commands.

`node scripts/discover-elevenlabs-voices.mjs` reloads `.env.elevenlabs.local` on each invocation and lists female account/library voices by language. Once permission works, it saves only public metadata in `voice-discovery.json` and ranks up to three language-matched candidates per locale in `female-candidates.json`, preferring account access, verified model/language support and clear/calm/narration/educational descriptions. These are candidate-selection signals, not pronunciation endorsements. It never changes account voices, permissions or configured IDs. Account entitlements and voice-specific rates/rights still need checking; library visibility alone does not establish them.

## Fifteen prepared full utterances

[female-samples.json](female-samples.json) contains instruction, question and mismatch feedback per language. It reuses the existing sample utility and app manifests, including English's `whole`/`grouping` aliases; no source wording changes or fragment stitching are introduced.

Plan before generation: **15 possible new requests, zero verified female cache hits, 1,373 Unicode code points**, `eleven_v3`, `mp3_44100_128`. Base list-price estimate **USD 0.10984** at the [published USD 0.08/1,000 API characters](https://elevenlabs.io/pricing/api), before account pricing, taxes, voice multipliers and regeneration. Recalculate after actual IDs/rates are verified. No female generation has occurred.

`node scripts/generate-elevenlabs-samples.mjs --female --dry-run` remains available for planning all fifteen texts. `--female --generate` requires authorized first-sample feedback for every selected language and cannot bypass the listening gate. Read-only discovery remains an optional source of metadata when `voices_read` becomes available; it is not required for the manual path.

The existing generator/key loader, complete-response MP3 validation, sanitized error handling and no-automatic-retry behavior are reused. Strict cache lookup verifies complete transcript/model/language/voice/format identity and audio hashes. Files use separate `elevenlabs-female-<locale>-<kind>.mp3` names under ignored `generated/`; existing recordings are preserved. Stale/corrupt outputs are refused, and female regeneration is disabled in this staged workflow.

All 15 entries are added to the existing listening page at **http://localhost:8082/**. Play stays disabled before generation. Runtime remains key-free; the server, app build and Compose never load the key file. Existing Docker exclusions omit credentials, scripts and development artifacts. Existing audio stays in place until replacements are generated, validated and approved for integration.
