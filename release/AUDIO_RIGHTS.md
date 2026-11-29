# Audio distribution gate - 29 November 2026

## Source-only publication update

Public GitHub publication of **code/manifests/documentation with all audio binaries excluded** is authorised. It is independent of the audio gate below. Do not upload held WAV/MP3 files. The public build detects its actual included assets and falls back to a matching installed local voice or explicit text/unavailable status; no provider narration is guaranteed. The earlier 43/86-utterance replacement proposal was for preserving complete language sets, not the minimum English demo.

### Source-by-source assessment

- **eSpeak regional WAVs (172):** these are formant-synthesised readings of project text, not redistributed engine binaries or a paid account service. [Upstream GPL section 2](https://espeak.sourceforge.net/license.html) covers output only when its content is itself a covered work; [the original project's maintainer clarification](https://sourceforge.net/p/espeak/discussion/538920/thread/c6944a60/) distinguishes generated speech output from the engine. No provider account entitlement blocker was identified for ordinary output of our text. Retain generator/source notices and confirm text ownership; this is not an automatic GPL or MIT grant over every WAV. Their current exclusion follows the owner's hold, not a conclusion that eSpeak output is prohibited. Regional pronunciation review remains separate. These are not English demonstration recordings.
- **ElevenLabs Kannada MP3s (43):** primary publication terms distinguish paid/free generation and service-specific conditions; the recorded model was publicly GA before generation. Missing generation-time subscription evidence still prevents asserting the applicable entitlement/attribution requirements. Keep these exact files held. They are unnecessary for an English-only demonstration.
- **Microsoft Zira English WAVs (43):** the System.Speech authoring script identifies desktop Windows synthesis. [Microsoft's service agreement](https://www.microsoft.com/en-us/servicesagreement) points Windows-bundled software to the applicable Windows licence; [Azure output terms](https://www.microsoft.com/licensing/terms/en-US/product/MicrosoftAzure/all) describe the Azure paid TTS service and do not establish desktop Zira output rights. We found neither a clear applicable output grant nor a primary prohibition covering these specific files. They are held pending that specific permission, not declared inherently unlawful. If cleared, only the four existing mathematical demo utterances below need reuse; there is no reason to regenerate all 43.

### Minimum practical English demonstration

The [recording manifest](ENGLISH_DEMO_RECORDINGS.json) contains **five core utterances**: target/correct readback, mismatched entry readback, mismatch feedback, success feedback and the fixed clarification question. The first four correspond exactly to existing English transcripts; one recording is reused for target and correct-entry playback. The clarification utterance makes this scripted demonstration independent of an installed local voice. If the scribe reads that question aloud, only four prerecorded files are essential. Original student descriptions and clarification replies are recorded live through the app, not supplied as canned assets.

Three additional utterances (instruction preview, numerator, denominator) are optional for the fuller demo. No Kannada or other regional replacement is needed. Prefer consenting team speakers; collect public playback, raw-file redistribution and editing/encoding permission, with an explicit audio licence separate from MIT. Save under the new `team-demo/` destinations in the manifest, preserving every old recording. Before integration, add those exact file mappings and the new clarification row to the English runtime manifest and record speaker/consent/provenance; never label human speech as Zira/ElevenLabs. This integration is **pending**, not performed. No generation request is made.

An alternative if the team cannot record is to create only these five utterances with the existing offline eSpeak authoring engine after approving that voice's clarity. Its output rule is materially different from account-based provider terms. No such generation, paid request or bulk replacement is being done here.

The owner explicitly confirmed that audio permissions are unresolved. No bundled audio is cleared by this document or by the MIT code licence. Existing recordings are preserved locally. Do not upload the full repository/build until the gate is resolved.

Owner follow-up: generation-time ElevenLabs plan is still being checked; no separate account-specific redistribution permission is available. No further credential/account request was made. Public model history is established below; only the plan/output entitlement remains an owner-side question.

| Exact affected asset group | Count | Provenance | Release status |
| --- | ---: | --- | --- |
| `public/audio/en-IN/*.wav` | 43 | Windows System.Speech, Microsoft Zira Desktop, rate -1; `scripts/generate-audio.ps1` | Hold: no generation-machine Windows/Speech output redistribution permission is retained locally. Azure TTS terms do not establish rights for desktop Zira. |
| `public/audio/kn-IN/elevenlabs/*.mp3` | 43 | ElevenLabs `eleven_v3`, George `JBFqnCBsd6RMkjVDRZzb`, `mp3_44100_128`; generated 27 November 2026 UTC, including two reused samples | Hold: manifests explicitly say `pending-account-terms`; no generation-time plan, subscription entitlement or Beta terms acceptance record is stored. |
| `public/audio/{kn-IN,ta-IN,te-IN,ml-IN}/*.wav` | 172 | eSpeak NG through Echogarden Emscripten 0.3.5, dra/kn, dra/ta, dra/te, dra/ml | Authoring licence/provenance retained; generated-output rule reviewed, but owner has not confirmed audio publication permission. Outside MIT; preserve notices and complete ownership review. |

[AUDIO_INVENTORY.json](AUDIO_INVENTORY.json) enumerates every filename, size, SHA-256 and source. `public/audio/*/manifest.json` and Kannada's `elevenlabs-manifest.json` retain utterance-level transcripts/generation settings. The 12 development ElevenLabs comparison MP3s and cached Kannada generation outputs under `dev/elevenlabs-samples/generated/` remain ignored, never part of the release. Sarvam has no bundled runtime recordings.

## Applicable source terms, checked 29 November

- [ElevenLabs publication guidance](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform): paid-plan commercial use is conditional; free-plan output is non-commercial with attribution. Beta output is excluded from commercial/production use. [Non-EEA terms](https://elevenlabs.io/terms-of-use) and [service-specific terms](https://elevenlabs.io/service-specific-terms) still apply. A price estimate or an API key is not proof of a paid subscription. The [official GA announcement](https://elevenlabs.io/blog/eleven-v3-is-now-generally-available), dated 2 February 2026, establishes public GA before the recorded 27 November generation date. No need to ask the owner for that public model history; account-specific entitlements and raw-file redistribution permission remain unresolved.
- [eSpeak GPL/output provision](https://espeak.sourceforge.net/license.html): the engine's GPL does not automatically license generated content under GPL. The repository retains the authoring package's COPYING and voice/hash provenance. No inference that MIT covers these WAVs is made.
- Microsoft desktop Zira: the generation script establishes the installed voice, not an output redistribution grant. No applicable entitlement evidence was found. Do not substitute unrelated Azure commercial terms.

## Missing account information only

For ElevenLabs, provide the plan/entitlement in effect on **27 November 2026**, plus any account-specific restrictions and permission for both embedded public playback and raw MP3 distribution in a public Git repository. Do not send API keys, passwords or billing identifiers. The local provenance contains model/voice/date/format/hash but no plan field. For Zira, confirm the applicable generation-machine licence/output permission or choose own-voice replacements.

## Smallest replacement proposal (not applied)

1. Preserve current files in their existing locations until a replacement is approved; do not delete them or alter the working app during this freeze.
2. Record our own **43 complete English utterances** from the existing English manifest, with the speaker's explicit permission for public playback and raw-file redistribution. Use the same transcripts/paths and WAV format; no code or maths changes are needed. If existing eSpeak output is cleared for publication, keep it for regional fallback.
3. To preserve preferred Kannada playback with the same runtime configuration, record the **43 Kannada manifest utterances** with a consenting native speaker and encode to the existing MP3 paths; update provenance/provider records, never label own voice as ElevenLabs. Total preferred-provider replacement: 86 utterances, zero generation fees. If Kannada MP3s are instead omitted in a separate release candidate, the existing original Kannada WAV transcript fallback can serve only after its rights are cleared; this leaves the working app untouched but needs targeted packaging/playback verification.
4. If no bundled audio can be cleared, replacing all 258 files is unnecessary: a later approved release can use one reviewed, rights-cleared set of 43 utterances per language (215 unique files), with manifest/provider metadata adjusted in an isolated candidate. This is a future change, not implemented or verified now.

Do not replace bundled speech with unverified device voices to claim identical audio coverage. Native-language wording/pronunciation review and physical listening remain independent of licensing.
