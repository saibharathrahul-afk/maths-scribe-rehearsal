# Licence scope and third-party material

Original code, tests, scripts and deployment/build configuration use [MIT](LICENSE), as instructed by the owner on 29 November 2026. Dependencies and all audio are outside that grant. Documentation, illustrations and other non-code assets are also outside the code licence; this notice does not invent a separate reuse licence for them.

React/React DOM and most development dependencies declare their own licences. Exact installed versions and declared licences are inventoried in [release/DEPENDENCIES.json](release/DEPENDENCIES.json); package notices remain with their packages. The lockfile pins the dependency graph. An inventory is not a legal clearance opinion.

The authoring-only `@echogarden/espeak-ng-emscripten` package declares GPL-3.0; [COPYING](licenses/espeak-ng-COPYING.txt) is retained. Its synthesizer is not imported by the browser app. [eSpeak's licence](https://espeak.sourceforge.net/license.html) distinguishes program licensing from generated output: output is covered only if its content is itself a covered work. This does not by itself establish every output's ownership or clear other source material.

Docker images retain their upstream licences. No container image is being relicensed under this project's MIT grant. Runtime images: Node 24.18.0 Alpine (build/help) and nginx-unprivileged 1.28.0 Alpine (web); retain upstream notices if redistributing images.

All 258 bundled audio files remain outside MIT. See [exact paths, sources and pending rights](release/AUDIO_RIGHTS.md) and the [hashed inventory](release/AUDIO_INVENTORY.json). Do not push these files or upload the full production build while distribution permission is unresolved. Human practice recordings remain browser-memory blobs and have no publication permission.
