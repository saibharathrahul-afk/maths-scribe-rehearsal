# Sarvam sample gate

Local listening page: **http://localhost:8082/**. Start with `node scripts/serve-sarvam-samples.mjs` from the repository root. The server exposes only these samples on loopback; it is separate from the Compose app at port 8080. No credential is read by the server or browser.

The page now also includes three pending Kannada [ElevenLabs comparison samples](../elevenlabs-samples/README.md), for fifteen entries total. ElevenLabs uses its own offline generator and separate ignored MP3 outputs; the twelve Sarvam entries and their audio are preserved.

**Actual status, 27 November 2026:** 12 texts prepared, zero Sarvam recordings generated. `SARVAM_API_KEY` was absent from the process environment and no workspace `.env` file was found. The generation command exited before making requests. All text, pronunciation and listening reviews remain pending. No existing recordings or playback code were changed. Wait for the user's listening feedback before any bulk replacement.

`samples.json` contains three complete utterances in each language. Instruction and exact exercise-1 mismatch text reuse the current locale scripts. Fraction questions express the numerator as the sum of the spoken letter x and one, with denominator two. The letter is written phonetically in each script; numerals, division, addition and grouping symbols are expanded into words. These are draft readings, not native-speaker-approved translations. Mismatch text is the exact grouping explanation, without appending the separate mathematical-equivalence statement.

| Language | Model | Candidate voice | Pace |
| --- | --- | --- | --- |
| Kannada (`kn-IN`) | `bulbul:v3` | `shubh` | 0.9 |
| Tamil (`ta-IN`) | `bulbul:v3` | `ishita` | 0.9 |
| Telugu (`te-IN`) | `bulbul:v3` | `shubh` | 0.9 |
| Malayalam (`ml-IN`) | `bulbul:v3` | `shubh` | 0.9 |

These are supported, language-recommended v3 candidates, not a claim they sound best. V3 was chosen for its explicit recommendations across all four languages. V4 Flash is newer, but is not required for this comparison. See Sarvam's [v3 voice/pace guidance](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/bulbul-v3-best-practices) and [model language table](https://docs.sarvam.ai/api/api-guides-tutorials/models/bulbul), checked 27 November 2026.

Generation uses Node's built-in `fetch`: one complete REST request per utterance, fixed `POST https://api.sarvam.ai/text-to-speech`, `api-subscription-key` header, `language_code`, explicit model/speaker, pace 0.9, temperature 0.6, 22050 Hz WAV and preprocessing disabled. It accepts one audio item and refuses stitching. See the [official REST contract](https://docs.sarvam.ai/api-reference/text-to-speech/convert). No SDK or runtime dependency is added.

## Cost and rights

At Sarvam's documented **₹3 per 1,000 v3 input characters**, 1,257 Unicode code points estimate **₹3.77 for all twelve samples**, excluding taxes and account-specific counting/rounding. This is an estimate, not an invoice; retries may cost extra. The script has no automatic retries and resumes verified existing files. The [commercial licensing guide](https://docs.sarvam.ai/api/getting-started/commercial-licensing) supplies that rate (the separate pricing page timed out during this audit). Recheck the account rate before generation.

That guide allows shipping generated audio in products when generated on the account using consumed credits, including eligible free credits. The [EULA](https://www.sarvam.ai/eula) assigns generated output rights subject to compliance. However, [Terms §10.2](https://www.sarvam.ai/terms-of-service) restrict standalone audio-output distribution/commercial exploitation unless product-specific terms expressly permit it, and require preservation of provenance/disclosures. Do not assume public raw-WAV repository redistribution is licensed merely because app embedding is allowed. Confirm the actual account/product terms before publishing samples; generated WAVs/provenance stay Git-ignored. Account redistribution review remains pending. This workflow uses preset voices, not voice cloning.

## Generate only the sample set

```powershell
node scripts/generate-sarvam-samples.mjs --dry-run
# Supply SARVAM_API_KEY securely in this terminal environment.
# Do not paste it into chat, source files, command arguments or browser fields.
node scripts/generate-sarvam-samples.mjs
Remove-Item Env:SARVAM_API_KEY -ErrorAction SilentlyContinue
```

The generator reads only `SARVAM_API_KEY`. Never prefix it with `VITE_`. Output goes only to ignored `dev/sarvam-samples/generated/`. Provenance records request settings, timestamps, transcript/request/audio SHA-256 hashes, request ID and pending reviews, never the key. Existing files with changed request/hash are refused. A timeout may have incurred a charge: inspect billing before retrying. API responses and exception objects are not printed. No page action triggers generation or billing.

Refresh availability on the page after generation. Play/Stop use one player, handle failures and stop when hidden. Until generation, all twelve Play controls are disabled and clearly marked unavailable; old eSpeak recordings are not substituted. Report language/sample type, naturalness, pace, x pronunciation and mathematical scope in chat. No approval is automatically inferred or persisted.

Opt-in page check: set `SARVAM_REVIEW_TEST=1` and `PRACTICE_URL=http://localhost:8082` in the test terminal, then run `npx.cmd playwright test sarvam-review.spec.ts --output=test-results/sarvam-review`. Clear both environment variables afterward. The ordinary app suite skips this development-server test.
