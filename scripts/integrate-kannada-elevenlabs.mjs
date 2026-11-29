// Offline validation and Kannada-only activation. Never loads credentials.
import fs from 'node:fs';
import { chromium } from '@playwright/test';
import { inventoryKannada, bulkRoot } from './lib/kannada-inventory.mjs';
import { findCached } from './lib/elevenlabs-cache.mjs';
import { hash } from './lib/audio-generation.mjs';

const root = new URL('../public/audio/kn-IN/', import.meta.url);
const approvalFile = new URL('../dev/elevenlabs-samples/review.json', import.meta.url);
let browser;
try {
  const inventory = await inventoryKannada();
  const approval = JSON.parse(fs.readFileSync(approvalFile, 'utf8'));
  const plan = inventory.rows.map(row => ({ row, cached: findCached(row, [bulkRoot]) }));
  if (plan.some(item => !item.cached)) throw new Error('Missing or mismatched generated audio');
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  const validated = [];
  for (const { row, cached } of plan) {
    const bytes = fs.readFileSync(cached.file);
    const metrics = await page.evaluate(async base64 => {
      const bytes = Uint8Array.from(atob(base64), character => character.charCodeAt(0));
      const context = new OfflineAudioContext(1, 1, 44100);
      const decoded = await context.decodeAudioData(bytes.buffer);
      let energy = 0;
      const samples = decoded.getChannelData(0);
      for (const sample of samples) energy += sample * sample;
      return { seconds: decoded.duration, sampleRate: decoded.sampleRate, rms: Math.sqrt(energy / samples.length) };
    }, bytes.toString('base64'));
    if (!(metrics.seconds > 0.15 && metrics.seconds < 300 && metrics.rms > 0.001)) throw new Error('Invalid duration or silent recording');
    const sampleApproval = Object.values(approval.samples).find(sample => sample.audioSha256 === cached.entry.audioSha256 && sample.sourceTextSha256 === hash(row.text));
    validated.push({ row, cached, bytes, metrics, sampleApproval });
  }
  // Validate the entire set before adding any public MP3 or changing the active manifest.
  const output = new URL('elevenlabs/', root);
  fs.mkdirSync(output, { recursive: true });
  const manifest = validated.map(({ row, cached, bytes, metrics, sampleApproval }) => {
    fs.writeFileSync(new URL(`${row.id}.mp3`, output), bytes);
    return {
      id: row.id, text: row.text, file: `elevenlabs/${row.id}.mp3`, audioAvailability: 'bundled-synthesized',
      textReview: 'pending', pronunciationReview: 'pending', listeningReview: 'pending',
      voiceQualityReview: sampleApproval ? 'approved-by-user-for-this-sample' : 'pending',
      sampleApproval: sampleApproval ? { reviewedOn: approval.reviewedOn, scope: approval.scope, reviewer: 'user' } : null,
      redistributionReview: cached.entry.redistributionReview, uses: row.uses,
      generator: { provider: 'ElevenLabs', model: row.model, voice: row.speaker, outputFormat: row.outputFormat, generatedAt: cached.entry.generatedAt, sourceTextSha256: hash(row.text), audioSha256: hash(bytes), reusedFrom: cached.entry.reusedFrom ?? null },
      validation: { ...metrics, decoded: true, completeHttpResponse: true },
    };
  });
  const temporary = new URL('elevenlabs-manifest.json.tmp', root);
  fs.writeFileSync(temporary, `${JSON.stringify(manifest, null, 2)}\n`);
  fs.renameSync(temporary, new URL('elevenlabs-manifest.json', root));
  fs.writeFileSync(new URL('validation.json', bulkRoot), `${JSON.stringify({ validatedAt: new Date().toISOString(), count: manifest.length, clips: manifest.map(row => ({ id: row.id, audioSha256: row.generator.audioSha256, ...row.validation })) }, null, 2)}\n`);
  console.log(`Validated/decoded and integrated ${manifest.length} Kannada MP3 utterances. Original WAVs/manifests preserved. Other languages unchanged. ${manifest.filter(row => row.sampleApproval).length} exact sample voice-quality approvals reused; all full-set listening reviews pending.`);
} catch {
  console.error('Kannada integration stopped: complete cache, approval record or audio decode validation failed. Resolve locally before retrying; no credentials loaded.');
  process.exitCode = 1;
} finally { await browser?.close(); }
