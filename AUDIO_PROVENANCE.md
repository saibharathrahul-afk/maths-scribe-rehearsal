# Bundled regional audio

## Kannada ElevenLabs update — 27 November 2026

Kannada now prefers **43 complete ElevenLabs MP3 utterances** generated offline with the tested `eleven_v3` / George (`JBFqnCBsd6RMkjVDRZzb`) settings. The [inventory and integration guide](dev/elevenlabs-samples/KANNADA.md) records every finite call site, dynamic clarification/readback limits, cache validation and generation commands. The initial batch made **41 new requests** for 3,758 characters (estimated USD 0.30064 at the published API list rate); two exact approved samples were reused. All MP3s were fully received, hash-verified, decoded and checked for non-silence/duration before activating the new manifest. These technical checks do not establish pronunciation or mathematical comprehension.

The user approved only the **voice quality of the three original Kannada sample recordings**; see the hash-bound [approval record](dev/elevenlabs-samples/review.json). Two exactly reused files retain that narrow approval. The original short mismatch recording cannot replace the longer app feedback containing its mathematical-result sentence. All newly generated clips require listening review; text, pronunciation and full-content reviews remain pending. Account redistribution review also remains pending and is independent of listening approval.

All original Kannada WAVs/manifest and every other language's audio remain unchanged. Runtime selects Kannada MP3s by exact complete transcript, with original WAV fallback; arbitrary text retains the existing matching on-device voice or explicit unavailable message. No runtime API key or remote synthesis is used. The following audit describes the preserved original WAV baseline, before this Kannada update.

## Playback and quality audit — 27 November 2026

Technical findings are separate from linguistic review. All 215 manifest-referenced files were opened as PCM WAVs and checked for sample energy and clipping: none were silent and no samples hit the 16-bit rails. The regional assets are mono 22050 Hz, 16-bit PCM. Existing integrity tests verify exact source/audio hashes and the required voice identifiers. The browser resolves exact transcript matches within the selected locale's manifest; it does not choose a different language. Missing arbitrary transcripts require a matching local device voice and produce an explicit unavailable-voice message when none exists.

| Language | Source/voice | Authoring speed | Maximum leading low-amplitude interval* |
| --- | --- | --- | --- |
| English | Windows System.Speech, Microsoft Zira Desktop | Windows rate -1 | 120.2 ms |
| Kannada | eSpeak NG via pinned Emscripten package 0.3.5, `dra/kn` | 145 words/minute | 57.2 ms |
| Tamil | Same package, `dra/ta` | 145 words/minute | 57.3 ms |
| Telugu | Same package, `dra/te` | 145 words/minute | 57.3 ms |
| Malayalam | Same package, `dra/ml` | 145 words/minute | 57.0 ms |

*Measured until the first sample with absolute magnitude above 100/32768; this is a technical threshold, not a perception or pronunciation score. These short initial intervals do not explain multi-second startup lag. Browser startup timings and playback tests are recorded in VERIFICATION.md.

Each complete target, instruction or feedback transcript is synthesized in one call. Streaming sample chunks from that same call are concatenated into one WAV; the app does not stitch separately spoken words/fragments or make runtime TTS network requests. Structural descriptions recursively assemble text containing colons, semicolons, “end” markers and Latin `x`. Those tokens and the formant synthesis engine are plausible sources of mechanical cadence; this is an engineering inference, not a native-speaker finding. Exact transcripts are in each manifest and the review checklist. Changing pace or punctuation without listening could obscure mathematical scope, so the existing reviewed-as-pending assets were preserved.

Instructions (`preview`), exercise-1 target and grouping feedback were sampled through Chrome's actual media pipeline in every language. Playback advancement/completion does **not** establish that sound reached headphones or that pronunciation is correct. No human/native-speaker listening was performed in this audit. The reported unnatural/broken pronunciation remains unresolved pending review and replacement recordings if needed. New Play/mode-hint translations are also drafts.

No provider, cloud dependency, API key or paid service was added. Startup and the English curated flow remain key-free. A future voice-provider replacement requires an explicit provider/voice proposal, key requirements and cost estimate before integration; none is selected here. Human-recorded complete utterances are another option after mathematical wording review.

The highest-priority actionable blocker in the previous verification was silent regional practice when a device had no matching browser voice. The ten curated exercises now use bundled synthetic speech in all five languages. This removes the installed-voice dependency for their targets, exploration parts, contrast readbacks, exact feedback and public preview.

English's existing Windows Zira assets are preserved. Kannada, Tamil, Telugu and Malayalam each have 43 new mono 22050 Hz PCM WAV files, generated offline with the pinned authoring-only package `@echogarden/espeak-ng-emscripten@0.3.5`. Voice selection explicitly requires `dra/kn`, `dra/ta`, `dra/te` or `dra/ml`; generation fails instead of choosing another language. No cloud service, API key or user recording is involved. The synthesizer is not imported by the browser app.

Run `node scripts/generate-regional-audio.mjs` to rebuild the four regional sets. Each manifest records the exact source text, selected voice, rate, package version, source-text SHA-256 and WAV SHA-256. `node scripts/generate-manifests.mjs` preserves valid provenance and withholds bundled availability for changed/unverified regional assets. Tests verify file hashes, PCM format and non-silent sample energy. These checks establish asset integrity, not pronunciation quality.

All text, audio and pronunciation review remains **pending**. The formant voices sound synthetic; they are draft demonstration assets and have not been approved by native speakers or blind/low-vision participants. Arbitrary entries/questions beyond the curated transcripts still need a matching local browser voice. Missing local voices remain explicit, without remote or English substitution.

Authoring sources: [eSpeak NG language list](https://github.com/espeak-ng/espeak-ng/blob/master/docs/languages.md), [Echogarden eSpeak port and source/build instructions](https://github.com/echogarden-project/espeak-ng-emscripten), [Echogarden speech integration](https://github.com/echogarden-project/echogarden/blob/main/src/synthesis/EspeakTTS.ts). The authoring package declares GPL-3.0 and includes its `COPYING` file; a copy is retained under `licenses/` with its upstream source reference. Runtime distribution consists of the generated WAVs and existing app code, not the synthesis engine.
