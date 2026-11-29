# Source-only publication

Public source repository: https://github.com/saibharathrahul-afk/maths-scribe-rehearsal

Live source-only HTTPS app: https://maths-scribe-rehearsal.hardyoak.chatgpt.site/ ([verified checks and remaining manual limits](LIVE_DEPLOYMENT.md)).

Public publication of code, tests, manifests, documentation and reviewed evidence is authorised. All held audio binaries and secrets remain excluded, including from Git history. Existing WAV/MP3 recordings remain on the owner's machine. No raw user recording is supplied.

The original commit `80932a5` built/started with no secrets or audio, but incorrectly claimed practice recordings were available and attempted missing files. [Reproduction](ORIGINAL_SOURCE_PREFLIGHT.json). Release-only fixes now generate an included-file inventory during Vite build, select only actually present media (including Kannada's WAV fallback), show zero/partial availability honestly and use existing matching local speech or text/unavailable behaviour. No maths, recording lifecycle, draft, privacy or layout rewrite was made.

The final source-only checkout is separately built and tested before pushing. Tests exercise missing-media disclosure in all languages, no missing-media requests, simulated local-voice fallback and the complete recording/replay/clarification/mismatch/retry/success journey. Synthetic input and mocked speech are explicitly simulated; real microphones, speakers, pronunciation and screen readers remain unverified. Historical full-audio results are not proof of public audio availability.

Fresh candidate results: strict production build passed with zero media files in the source export; **6 desktop/narrow source-only browser tests passed** ([log](../evidence/source-publication/browser-candidate.log)). The local full-audio checkout also passed **81 unit tests** after the fallback fix ([log](../evidence/source-publication/local-unit.log)). Dependency versions did not change. Clean source testing reuses the installed lockfile dependencies through a directory junction; it does not claim a new network installation. Source files, build inputs and runtime assets come from the clean export, with no secrets or held media.

[Minimum English recordings](ENGLISH_DEMO_RECORDINGS.json): five core complete utterances, or four if the human reads the clarification question. Three optional part/preview recordings preserve the fuller demonstration. Permission, recording, review and manifest integration are pending. No generation or bulk replacement was done.

The [PDF](../output/pdf/Maths-Scribe-Rehearsal-Submission.pdf) now describes the actual audio-excluded build, local Saathi, draft languages and unverified human accessibility. It separates historical local-audio checks from source-only verification. Every revised PDF page was rendered and visually reviewed.

HTTPS preparation must use the clean source build, never the earlier owner-local package containing held recordings. No hosted playback or physical permission-prompt result is implied by GitHub publication. Team lead P Sai Bharath, members Sai Bharath S and Nitya Malkudkar, and public lead contact saibharathrahul@gmail.com are supplied. Team name/additional roles if required, a timed video, native-language review and real-device/screen-reader walkthrough remain pending.
