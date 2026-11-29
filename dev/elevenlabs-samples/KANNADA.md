# Kannada ElevenLabs integration

The user listened to the three original Kannada recordings and approved **their voice quality** on 27 November 2026, then requested Kannada integration. [review.json](review.json) records the exact statement and audio/transcript hashes. This is not approval of all clips, text, pronunciation or mathematical meaning. Every new recording still needs listening review.

## Inventory and scope

[kannada-inventory.json](kannada-inventory.json) enumerates every finite narration and its actual app call sites, including all ten exercises. Text is derived from the app's existing `describe`, `feedbackText`, `compare` and locale functions rather than translated or rewritten. Identical utterances shared across controls/exercises are deduplicated:

- One complete instruction preview.
- Ten whole exercise question/target readings and immediate numerator/denominator, base/exponent or left/right parts, with deduplication.
- Canonical contrast entries for scribe preview and confirmed-entry readbacks, deduplicated with target/part readings.
- Ten complete canonical mismatch messages including the mathematical-result sentence.
- One complete success message including mathematical equivalence.

Total: **43 unique full utterances**. Two exact approved sample files (instruction and exercise-1 question) are reused after verifying text, model, language, voice, format and audio hash. The approved mismatch sample has no mathematical-result sentence; the actual combined feedback is generated as one new utterance, never spliced.

Clarification questions are free-form user text (up to 300 characters), not a fixed question bank. Arbitrary expression readbacks and first-difference feedback are also dynamic. These cannot be exhaustively pregenerated; exact bundled matches play locally, and other messages retain the existing on-device Kannada voice or explicit unavailable/text behavior. No remote/runtime TTS or English substitution is added. Student recordings and clarification replies remain private blob audio; they are never submitted to ElevenLabs. Labels, handoff paragraphs and errors without Listen controls retain existing screen-reader behavior.

## Generation and caching

The tested settings remain `eleven_v3`, George (`JBFqnCBsd6RMkjVDRZzb`), `language_code: kn`, `mp3_44100_128`, with no extra voice settings. Uses the same `generate()` and explicit `.env.elevenlabs.local` key loader as the three-sample generator. The key is never printed, written into artifacts or loaded by runtime/build/container startup.

Initial bulk plan, reported before generation: **41 new requests, 3,758 Unicode code points, estimated USD 0.30064** at the [published API list price](https://elevenlabs.io/pricing/api) of USD 0.08/1,000 characters. Actual billing/counting, account pricing, taxes and voice multipliers may differ. No automatic retries; inspect account usage after a timeout or failed request.

```powershell
node scripts/generate-kannada-elevenlabs.mjs --dry-run
node scripts/generate-kannada-elevenlabs.mjs --generate
node scripts/integrate-kannada-elevenlabs.mjs
```

Preparation writes only this development inventory; generation writes only ignored `generated/kannada/` MP3s/provenance. Cache reuse requires a matching complete request fingerprint and transcript/audio hashes. A changed or corrupt existing output is refused before billable requests; archive it explicitly before regenerating. Rerunning an unchanged completed set needs zero requests. The tool never synthesizes separately spoken fragments for concatenation.

The integration script checks every fingerprint/hash, decodes every MP3 using Chrome's real audio decoder, and checks finite duration/non-silent RMS before writing any public replacement. It writes `public/audio/kn-IN/elevenlabs/*.mp3` and atomically publishes `elevenlabs-manifest.json`. Runtime prefers these exact-text matches. Original Kannada WAVs and their manifest are preserved, and all other language audio stays unchanged. Original WAV selection remains available for any Kannada text not present in the new manifest.

The machine checks establish transport/integrity/decode/playability, not spoken completeness, native pronunciation or mathematical understanding. All full-set listening flags remain pending; two exact reused files carry only the user's scoped voice-quality approval. Licensing/account redistribution review remains separately pending as explained in [README.md](README.md); the user's listening approval does not establish licensing rights.

## Review and local verification

The existing development listening page at **http://localhost:8082/** includes the 43 full-set entries alongside the original samples. Start it with `node scripts/serve-sarvam-samples.mjs`. Play uses complete files; the page records no automatic approvals.

```powershell
node --test tests/elevenlabs-generator.node.mjs tests/elevenlabs-cache.node.mjs
npm.cmd test
npm.cmd run build
docker compose up -d --build
# Against Compose, without runtime keys:
$env:PRACTICE_URL='http://localhost:8080'
npx.cmd playwright test kannada-elevenlabs.spec.ts expanded.spec.ts audio-audit.spec.ts container-audio.spec.ts
Remove-Item Env:PRACTICE_URL
```

For rollback, atomically replace the new manifest with `[]` and rebuild; runtime then uses the original Kannada manifest/WAVs. Do not run legacy regional audio generators to refresh ElevenLabs MP3s.
