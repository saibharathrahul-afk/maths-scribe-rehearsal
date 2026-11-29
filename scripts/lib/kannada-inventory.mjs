import { createServer } from 'vite';
import fs from 'node:fs';

export const bulkRoot = new URL('../../dev/elevenlabs-samples/generated/kannada/', import.meta.url);
export const inventoryFile = new URL('../../dev/elevenlabs-samples/kannada-inventory.json', import.meta.url);

export async function inventoryKannada() {
  const config = JSON.parse(fs.readFileSync(new URL('../../dev/elevenlabs-samples/config.json', import.meta.url), 'utf8'));
  if (config.model !== 'eleven_v3' || config.outputFormat !== 'mp3_44100_128' || !/^[a-zA-Z0-9]{20}$/.test(config.voiceIds['kn-IN'])) throw new Error('Invalid tested Kannada configuration');
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { exercises, feedbackText } = await server.ssrLoadModule('/src/content/exercises.ts');
    const { describe } = await server.ssrLoadModule('/src/content/describe.ts');
    const { compare, strip } = await server.ssrLoadModule('/src/domain/expression.ts');
    const { getPack } = await server.ssrLoadModule('/src/content/locales.ts');
    const pack = getPack('kn-IN');
    const entries = new Map();
    const add = (id, text, use) => {
      if (!text || text.length > 5000 || /\uFFFD|\?{2}/u.test(text)) throw new Error('Invalid transcript');
      if (!entries.has(text)) entries.set(text, { id, text, uses: [] });
      entries.get(text).uses.push(use);
    };
    add('preview', pack.copy.explorePrivatelyDescribeYourExpressionThenPassTheDevice, 'App: instruction preview');
    add('match', `${pack.en.match} ${pack.en.mathematics.equivalent}`, 'FeedbackScreen: complete success feedback');
    for (const exercise of exercises) {
      add(`${exercise.id}-whole`, describe(exercise.target, 'kn-IN'), `PrivateExplorer: ${exercise.id} whole question; matching entry/confirmed readback`);
      add(`${exercise.id}-contrast`, describe(exercise.contrastExpr, 'kn-IN'), `ScribeScreen/App: ${exercise.id} canonical contrast entry/confirmed readback`);
      const e = strip(exercise.target);
      const parts = e.kind === 'fraction' ? [e.numerator, e.denominator] : e.kind === 'power' ? [e.base, e.exponent] : [e.left, e.right];
      parts.forEach((part, index) => add(`${exercise.id}-part-${index}`, describe(part, 'kn-IN'), `PrivateExplorer: ${exercise.id} part ${index + 1}`));
      const result = compare(exercise.target, exercise.contrastExpr, 'kn-IN');
      add(`${exercise.id}-feedback`, `${feedbackText(exercise, exercise.contrastExpr, result, 'kn-IN')} ${pack.en.mathematics[result.mathematics]}`, `FeedbackScreen: ${exercise.id} complete canonical mismatch and mathematical result`);
    }
    return {
      locale: 'kn-IN', model: config.model, voiceId: config.voiceIds['kn-IN'], outputFormat: config.outputFormat,
      dynamicCoverage: [
        { callSite: 'App: Listen(session.question)', content: 'Free-form clarification question, up to 300 characters; no fixed questions exist', playback: 'Exact cached text if present; otherwise existing on-device Kannada voice or visible unavailable status; no runtime API' },
        { callSite: 'ScribeScreen/App: Listen(describe(entry))', content: 'Arbitrary valid typed expression preview and confirmed entry', playback: 'Bundled target/contrast/part exact matches; other expressions retain on-device Kannada voice/text fallback' },
        { callSite: 'FeedbackScreen: feedbackText + mathematics', content: 'Computed first-difference feedback for arbitrary entries, including equivalent/unknown results', playback: 'Complete canonical mismatch and success bundled; arbitrary combined messages retain on-device Kannada voice/text fallback; no stitching' },
        { callSite: 'AudioPlayer/Recorder', content: 'Original student recording and up to three clarification replies', playback: 'Private blob recordings; never sent for generation' },
        { callSite: 'Other UI and errors', content: 'Screen-reader announcements, labels, validation errors, handoff/instruction paragraphs without Listen controls', playback: 'Existing screen-reader/text behavior; no new narration controls' },
      ],
      rows: [...entries.values()].map(row => ({ ...row, locale: 'kn-IN', model: config.model, speaker: config.voiceIds['kn-IN'], outputFormat: config.outputFormat, source: row.uses.join('; ') })),
    };
  } finally { await server.close(); }
}
