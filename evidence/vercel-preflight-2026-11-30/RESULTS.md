# Local Vercel preparation checks — 30 November 2026

These checks used the clean source export's Vite production preview at `http://127.0.0.1:4183`. **They do not verify Vercel hosting.** Vercel CLI 68.0.0 returned `login_required`; no Vercel URL exists in this evidence.

- `npm run build`: passed (`tsc --noEmit && vite build`), output `dist`; zero WAV/MP3/video assets. Existing installed dependencies were reused. Vite reported a nonfatal large JS chunk warning.
- Unit checks: 25 passed across `expression`, `session`, `capture`, `saathi`.
- `node --test server/saathi.test.mjs`: 3 passed. Optional Compose adapter retained; no provider credentials configured.
- `source-only.spec.ts` and `saathi.spec.ts`: 14 passed across desktop and narrow projects. Tested five-language omitted-media disclosure, missing/matching local voice behavior, synthetic recording/replay, private handoff, clarification preserving clip/draft, mismatch, retry, match, Saathi privacy/focus and controls in 320px-wide/keyboard-sized layouts.
- `submission-audit.spec.ts`: 8 passed across both projects. Simulated encoded silence plus denied/missing/busy-device recovery after language change. Temporary Node-only preload supplied the Vite empty-inventory constant for test helper imports; browser code was unchanged.
- [Local smoke](local-smoke.json): initial load and refresh succeeded; JS/CSS/both SVG illustrations served successfully with expected types and conditional cache responses. No page exceptions or HTTP errors. Static status payload is local/unconfigured. The loopback secure-context result does not establish public HTTPS or Vercel headers/routing.
- [Desktop screenshot](desktop.png) and [mobile Saathi screenshot](mobile-saathi.png) captured from local production preview.

Browser recording used Chromium fake-device input. Matching local speech was mocked. Device failures were mocked DOMExceptions, not actual unplugged/busy hardware or visible native permission prompts. Real microphone intelligibility, speaker/headphone output, native Allow/Block UI, screen-reader usability and language/pronunciation approval remain unverified. Public Vercel acceptance checks remain pending after login/deployment; see [deployment procedure](../../release/VERCEL_DEPLOYMENT.md).
