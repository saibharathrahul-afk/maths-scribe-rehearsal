import http from 'node:http';
import fs from 'node:fs';
import { loadElevenLabsSamples, loadFemaleSamples, outputRoot as elevenLabsRoot, regionalLocales } from './lib/elevenlabs-samples.mjs';
import { findCached } from './lib/elevenlabs-cache.mjs';
const root = new URL('../dev/sarvam-samples/', import.meta.url);
const samples = JSON.parse(fs.readFileSync(new URL('samples.json', root), 'utf8'));
const elevenLabsSamples = [...loadElevenLabsSamples(['kn-IN', ...regionalLocales]), ...loadFemaleSamples()];
const bulkRoot = new URL('kannada/', elevenLabsRoot);
const inventoryFile = new URL('../dev/elevenlabs-samples/kannada-inventory.json', import.meta.url);
const bulkSamples = fs.existsSync(inventoryFile) ? JSON.parse(fs.readFileSync(inventoryFile, 'utf8')).rows.map(row => ({ ...row, provider: 'ElevenLabs', language: 'Kannada', kind: `full set · ${row.id}`, intendedMeaning: row.uses.join('; ') })) : [];
http.createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const path = new URL(req.url, 'http://localhost').pathname;
  if (path === '/status.json') {
    const liveElevenLabsSamples = [...loadElevenLabsSamples(['kn-IN', ...regionalLocales]), ...loadFemaleSamples()];
    res.setHeader('Content-Type', 'application/json');
    const p = new URL('generated/provenance.json', root);
    const provenance = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
    const elevenLabsProvenanceFile = new URL('provenance.json', elevenLabsRoot);
    const elevenLabsProvenance = fs.existsSync(elevenLabsProvenanceFile) ? JSON.parse(fs.readFileSync(elevenLabsProvenanceFile, 'utf8')) : {};
    const bulkProvenanceFile = new URL('provenance.json', bulkRoot);
    const bulkProvenance = fs.existsSync(bulkProvenanceFile) ? JSON.parse(fs.readFileSync(bulkProvenanceFile, 'utf8')) : {};
    const reviewFile = new URL('../dev/elevenlabs-samples/review.json', import.meta.url);
    const reviews = fs.existsSync(reviewFile) ? JSON.parse(fs.readFileSync(reviewFile, 'utf8')).samples : {};
    const voiceReview = provenance => Object.values(reviews).some(review => review.audioSha256 === provenance?.audioSha256 && review.sourceTextSha256 === provenance?.sourceTextSha256) ? 'approved-for-this-recording' : 'pending';
    res.end(JSON.stringify([
      ...samples.map(row => ({ ...row, provider: 'Sarvam AI', audioUrl: `/generated/${row.id}.wav`, generated: fs.existsSync(new URL(`generated/${row.id}.wav`, root)) && Boolean(provenance[row.id]), provenance: provenance[row.id] ?? null })),
      ...liveElevenLabsSamples.map(row => ({ ...row, voiceQualityReview: voiceReview(elevenLabsProvenance[row.id]), audioUrl: `/elevenlabs-generated/${row.id}.mp3`, generated: row.voiceGender === 'female' ? findCached(row, [elevenLabsRoot])?.id === row.id : fs.existsSync(new URL(`${row.id}.mp3`, elevenLabsRoot)) && Boolean(elevenLabsProvenance[row.id]), provenance: elevenLabsProvenance[row.id] ?? null })),
      ...bulkSamples.map(row => ({ ...row, voiceQualityReview: voiceReview(bulkProvenance[row.id]), audioUrl: `/kannada-generated/${row.id}.mp3`, generated: fs.existsSync(new URL(`${row.id}.mp3`, bulkRoot)) && Boolean(bulkProvenance[row.id]), provenance: bulkProvenance[row.id] ?? null })),
    ])); return;
  }
  let file, type;
  if (path === '/') { file = 'index.html'; type = 'text/html; charset=utf-8'; }
  else if (path === '/listen.js') { file = 'listen.js'; type = 'text/javascript; charset=utf-8'; }
  else if (samples.some(row => path === `/generated/${row.id}.wav`)) { file = path.slice(1); type = 'audio/wav'; }
  else if (elevenLabsSamples.some(row => path === `/elevenlabs-generated/${row.id}.mp3`)) {
    const audioFile = new URL(path.slice('/elevenlabs-generated/'.length), elevenLabsRoot);
    if (!fs.existsSync(audioFile)) { res.writeHead(404); res.end('Not generated'); return; }
    res.setHeader('Content-Type', 'audio/mpeg'); fs.createReadStream(audioFile).pipe(res); return;
  }
  else if (bulkSamples.some(row => path === `/kannada-generated/${row.id}.mp3`)) {
    const audioFile = new URL(path.slice('/kannada-generated/'.length), bulkRoot);
    if (!fs.existsSync(audioFile)) { res.writeHead(404); res.end('Not generated'); return; }
    res.setHeader('Content-Type', 'audio/mpeg'); fs.createReadStream(audioFile).pipe(res); return;
  }
  if (!file || !fs.existsSync(new URL(file, root))) { res.writeHead(404); res.end('Not generated'); return; }
  res.setHeader('Content-Type', type); fs.createReadStream(new URL(file, root)).pipe(res);
}).listen(8082, '127.0.0.1', () => console.log('Sample review: http://localhost:8082/ (loopback only; production app unchanged)'));
