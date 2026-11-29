# ElevenLabs development samples

See [FEMALE.md](FEMALE.md) for the Current/Male/Female selector and 15 prepared female samples. Voice listing is unavailable, but manually copied account voice IDs can now be tested through one TTS instruction sample per language, without Voices Read. No female recordings have been generated or approved; remaining samples wait for user listening feedback.

The three original Kannada recordings were generated and listened to by the user, who approved **their voice quality** on 27 November 2026. Text, pronunciation, full-content and account redistribution reviews remain separate and pending. See the exact [approval record](review.json) and [Kannada full-set integration guide](KANNADA.md). Refresh the existing loopback listening page at http://localhost:8082/:

```powershell
node scripts/serve-sarvam-samples.mjs
```

The page includes the twelve existing Sarvam entries, three original Kannada ElevenLabs samples, nine Tamil/Telugu/Malayalam ElevenLabs candidates and 43 Kannada full-set entries when prepared. It cannot generate audio or read credentials. Unavailable recordings have disabled Play buttons.

## Tamil, Telugu and Malayalam sample preparation

Prepared three full utterances per language (instruction, question, mismatch) in [regional-samples.json](regional-samples.json), using the existing generator and configured `eleven_v3` / George voice IDs. Instruction/mismatch reuse existing regional samples; questions reuse the valid corresponding `sum-fraction-whole` app transcripts, avoiding the old question-mark placeholders. All nine candidate reviews remain pending. No app integration or production recording changes are made by sample generation.

The initial verified cache search found **zero matches: nine new requests, 801 Unicode code points, estimated USD 0.06408** at the [published API list rate](https://elevenlabs.io/pricing/api) of USD 0.08/1,000 characters, before account pricing, voice multipliers, taxes or regeneration. No paid generation was performed during preparation.

```powershell
node scripts/generate-elevenlabs-samples.mjs --regional --dry-run
# Billable; generate only the nine candidate samples when ready:
node scripts/generate-elevenlabs-samples.mjs --regional --generate
```

The regional mode searches the ignored generation cache recursively, reuses only matching transcript/model/language/voice/format and verified audio hashes, and refuses stale/corrupt named outputs unless explicitly regenerated. New MP3s/provenance stay under ignored `dev/elevenlabs-samples/generated/`. Re-running resumes cached results. The existing key file, safe failure handling and no-automatic-retry behavior are reused. Current app recordings remain in place until the user approves samples and requests integration.

The user also reported that the **tested Kannada app flow and its audio work properly**. This flow-level listening feedback is recorded separately in [review.json](review.json), bound to the active Kannada manifest hash. The specific exercises/clips were not identified, so it does not grant exhaustive review of all 43 clips. The working integration is preserved.

## Credential and commands

Enter the key after `ELEVENLABS_API_KEY=` in the repository-root `.env.elevenlabs.local`. Git and Docker exclusions were added and verified before creating the empty file. Never use a `VITE_` variable or paste the key into chat/command arguments. The generator explicitly parses that file with Node's built-in `parseEnv`; inherited environment credentials are not used. The server/browser never load it. Docker excludes `.env.elevenlabs.local`, `scripts` and `dev`; the Dockerfile also copies only explicit production inputs.

```powershell
# Safe; no API calls (also the default without flags):
node scripts/generate-elevenlabs-samples.mjs --dry-run

# Makes up to three billable requests; run only when ready:
node scripts/generate-elevenlabs-samples.mjs --generate

# Explicitly replace these development outputs, with new usage charges:
node scripts/generate-elevenlabs-samples.mjs --generate --regenerate
```

Existing MP3s are skipped regardless of changed configuration, unless `--regenerate` is supplied. Missing/empty keys send no requests. Credential, permission, quota/payment, rate and other HTTP failures stop generation; network/timeout/invalid responses also stop it. No automatic retries: a timeout may already be billable, so inspect account usage before retrying. Errors never echo provider bodies, headers, keys or exception objects.

## Model, voice, transcripts and usage

Explicit model: **`eleven_v3`**, supporting Kannada (`kn`), Tamil (`ta`), Telugu (`te`) and Malayalam (`ml`) in the [official language list](https://elevenlabs.io/docs/overview/models#eleven-v3). Only Kannada is generated in this sample stage. [config.json](config.json) holds configurable IDs for all four languages, initially **George, `JBFqnCBsd6RMkjVDRZzb`**, the [official quickstart candidate](https://elevenlabs.io/docs/eleven-api/quickstart). This is a listening candidate, not a native-accent/pronunciation endorsement; account voice availability remains unverified.

The loader reuses existing regional instruction and mismatch texts from `dev/sarvam-samples/samples.json`. Its fraction-question entries contain question-mark placeholders, so the question instead reuses the complete valid `sum-fraction-whole` transcript in `public/audio/kn-IN/manifest.json` verbatim. It retains the spoken expression's existing `x`. No source translations or audio are rewritten. Review the reading of x and whole-numerator scope before approval.

The three texts total **258 Unicode code points**. The [published API v3 price](https://elevenlabs.io/pricing/api) is USD 0.08 per 1,000 characters, yielding an indicative **USD 0.02064 (~$0.021)** before taxes, account pricing, minimum purchases/plan charges, voice multipliers and any regeneration. Character billing may differ from Unicode counting. The [v3 credit FAQ](https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-much-does-it-cost-to-generate-using-eleven-v3-alpha) lists one credit/character for the website and discounted API generations; do not assume 258 website credits is the account's API charge.

Each [TTS convert request](https://elevenlabs.io/docs/api-reference/text-to-speech/convert) sends one complete transcript with `model_id: eleven_v3`, `language_code: kn`, the configured voice ID, and `output_format=mp3_44100_128`. Complete response bodies are saved separately without stitching:

- `generated/elevenlabs-kn-IN-instruction.mp3`
- `generated/elevenlabs-kn-IN-question.mp3`
- `generated/elevenlabs-kn-IN-mismatch.mp3`

These files and `generated/provenance.json` remain Git-ignored and outside `public/`. Provenance records transcript/request/audio hashes, source, voice/model/format and separate pending review flags, never credentials. The shared audio-generation hash utility is also used by the existing Sarvam generator. A complete response is buffered and checked for MP3 content type/signature before replacing an output; pronunciation, duration and completeness still require listening review.

## Public project redistribution

Official documents checked **27 November 2026**: [publishing policy](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform), [non-EEA Terms §§1(c), 4(a), 4(c), 4(k)](https://elevenlabs.io/terms-of-use), [Service-Specific Terms](https://elevenlabs.io/service-specific-terms) and [ElevenAPI Terms](https://elevenlabs.io/elevenapi-terms).

The publishing policy permits commercial use of qualifying content generated during a paid subscription, subject to rights, applicable terms and policies; Beta Services output cannot be used commercially or in production. Free-plan output is noncommercial only and requires `elevenlabs.io` or `11.ai` attribution in the title when published. The general terms permit downloaded output outside the service and retain the user's output rights as between the parties, subject to restrictions.

For this public project, these documents support embedding qualifying paid, non-beta generated audio, provided the account and voice rights meet the applicable terms. They do not establish the actual account plan, custom contract, chosen voice entitlement or permission to relicense raw audio under the repository's code license. No signed-in account terms were available for verification. Record plan at generation, model/voice rights, attribution and a separate audio license before bundling or publishing; redistribution stays **pending-account-terms** and no audio is copied into the public project by this tool.

## Local checks

```powershell
node --test tests/elevenlabs-generator.node.mjs
node scripts/generate-elevenlabs-samples.mjs --dry-run
npm.cmd test
npm.cmd run build
# With the loopback review server running:
$env:SARVAM_REVIEW_TEST='1'
$env:PRACTICE_URL='http://localhost:8082'
npx.cmd playwright test sarvam-review.spec.ts --output=test-results/elevenlabs-review
Remove-Item Env:SARVAM_REVIEW_TEST,Env:PRACTICE_URL
```

Generator checks use fake credentials and mocked network responses, not the real API.
