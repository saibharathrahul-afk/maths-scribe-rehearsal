// Development only. Does not import, update or replace production audio.
import fs from 'node:fs';
import { hash } from './lib/audio-generation.mjs';
const root = new URL('../dev/sarvam-samples/', import.meta.url);
const rows = JSON.parse(fs.readFileSync(new URL('samples.json', root), 'utf8'));
if (rows.length !== 12 || new Set(rows.map(x => x.id)).size !== 12) throw new Error('Expected exactly twelve unique samples');
for (const locale of ['kn-IN','ta-IN','te-IN','ml-IN']) {
  if (rows.filter(x => x.locale === locale).map(x => x.kind).sort().join() !== 'fraction,instruction,mismatch') throw new Error('Invalid sample set');
}
for (const row of rows) {
  if (!/^[a-z]{2}-IN-(instruction|fraction|mismatch)$/.test(row.id) || /[x0-9+\/^=()]/.test(row.text) || row.text.length > 2500 || row.model !== 'bulbul:v3') throw new Error('Invalid spoken transcript/configuration');
}
const characters = rows.reduce((n, x) => n + [...x.text].length, 0);
console.log(`12 samples; ${characters} Unicode code points; estimate INR ${(characters * 3 / 1000).toFixed(2)} at INR 3/1000, before taxes/account rounding.`);
if (process.argv.includes('--dry-run')) process.exit(0);
const key = process.env.SARVAM_API_KEY;
if (!key) { console.error('Missing SARVAM_API_KEY. No requests sent. Set it securely in the terminal environment, not in source or browser code.'); process.exit(2); }
const output = new URL('generated/', root);
fs.mkdirSync(output, { recursive: true });
const provenancePath = new URL('provenance.json', output);
const provenance = fs.existsSync(provenancePath) ? JSON.parse(fs.readFileSync(provenancePath, 'utf8')) : {};
for (const row of rows) {
  const request = { text: row.text, language_code: row.locale, model: row.model, speaker: row.speaker, pace: row.pace, temperature: 0.6, speech_sample_rate: 22050, output_audio_codec: 'wav', enable_preprocessing: false };
  const requestHash = hash(JSON.stringify(request));
  const file = new URL(`${row.id}.wav`, output);
  if (fs.existsSync(file)) {
    if (provenance[row.id]?.requestSha256 !== requestHash || provenance[row.id]?.audioSha256 !== hash(fs.readFileSync(file))) throw new Error(`Existing sample differs: ${row.id}. Archive it before regeneration.`);
    console.log(`Already generated: ${row.id}`); continue;
  }
  // No automatic retries: a timed-out request might already be billable.
  try {
    const response = await fetch('https://api.sarvam.ai/text-to-speech', { method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json', 'api-subscription-key': key }, body: JSON.stringify(request), signal: AbortSignal.timeout(90_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (data.audios?.length !== 1 || typeof data.audios[0] !== 'string') throw new Error('Expected one complete audio response; refusing to stitch files');
    const audio = Buffer.from(data.audios[0], 'base64');
    if (audio.length < 44 || audio.toString('ascii',0,4) !== 'RIFF' || audio.toString('ascii',8,12) !== 'WAVE') throw new Error('Invalid WAV response');
    fs.writeFileSync(file, audio, { flag: 'wx' });
    provenance[row.id] = { provider: 'Sarvam AI', generatedAt: new Date().toISOString(), request, requestSha256: requestHash, sourceTextSha256: hash(row.text), audioSha256: hash(audio), bytes: audio.length, requestId: data.request_id ?? null, audioAvailability: 'generated-unreviewed', textReview: 'pending', pronunciationReview: 'pending', listeningReview: 'pending', reviewer: null, redistributionReview: 'pending-account-terms', docsChecked: '2026-11-27' };
    fs.writeFileSync(provenancePath, JSON.stringify(provenance, null, 2)+'\n');
    console.log(`Generated unreviewed sample: ${row.id}`);
  } catch {
    // Never print the error object, response body, headers, or credential.
    console.error(`Generation stopped at ${row.id}. Check account access/network and billing before retrying. No further requests sent.`);
    process.exit(1);
  }
}
