import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { generate, generateFemaleFirst, femaleFirstApproved, loadKey, main } from '../scripts/generate-elevenlabs-samples.mjs';
import { hash } from '../scripts/lib/audio-generation.mjs';
import { findCached } from '../scripts/lib/elevenlabs-cache.mjs';
import { loadElevenLabsSamples, loadFemaleSamples, verifiedFemaleVoices, allSampleLocales, regionalLocales } from '../scripts/lib/elevenlabs-samples.mjs';

const rows = loadElevenLabsSamples();
const key = 'test-secret-never-persist';
const mp3 = Buffer.concat([Buffer.from('ID3'), Buffer.alloc(200)]);
function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'elevenlabs-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return { dir, output: pathToFileURL(`${dir}${path.sep}`) };
}
const goodResponse = () => new Response(mp3, { headers: { 'content-type': 'audio/mpeg' } });

test('manual first mode sends only one instruction TTS request without voice listing or other configured languages', async t => {
  const { output, dir } = setup(t);
  const candidateRows = loadFemaleSamples().map(row => ({ ...row, speaker: row.locale === 'kn-IN' ? 'abcdefghijklmnopqrst' : null }));
  let calls = 0;
  const options = {
    locale: 'kn-IN', rows: candidateRows, output, dryRun: false, keyLoader: () => key, log() {},
    fetchImpl: async (url, request) => {
      calls++;
      assert.match(url, /\/v1\/text-to-speech\/abcdefghijklmnopqrst\?/);
      assert.equal(request.method, 'POST');
      assert.equal(request.headers['xi-api-key'], key);
      assert.equal(JSON.parse(request.body).text, candidateRows.find(row => row.locale === 'kn-IN' && row.kind === 'instruction').text);
      return goodResponse();
    },
  };
  await generateFemaleFirst(options);
  assert.equal(calls, 1);
  assert.equal(fs.readdirSync(dir).filter(file => file.endsWith('.mp3')).length, 1);
  const contents = fs.readFileSync(new URL('provenance.json', output), 'utf8');
  assert.ok(!contents.includes(key));
  const entry = Object.values(JSON.parse(contents))[0];
  assert.equal(entry.ttsAccessVerification, 'successful-generation');
  assert.equal(entry.genderVerification, 'user-reported-female-pending-listening');
  assert.equal(entry.listeningReview, 'pending');
  await generateFemaleFirst({ ...options, keyLoader: () => assert.fail('Key not needed for verified cache') });
  assert.equal(calls, 1);
  assert.equal(fs.readFileSync(new URL('provenance.json', output), 'utf8'), contents);
  await assert.rejects(generateFemaleFirst({ ...options, rows: candidateRows.map(row => ({ ...row, speaker: 'tsrqponmlkjihgfedcba' })) }), /preserved/);
  assert.equal(calls, 1);
});

test('manual first dry run, missing ID and invalid locale send zero requests and preserve files', async t => {
  const { output, dir } = setup(t);
  const options = { locale: 'kn-IN', rows: loadFemaleSamples().map(row => ({ ...row, speaker: null })), output, log() {}, keyLoader: () => assert.fail('Key should not be loaded'), fetchImpl: () => assert.fail('Network should not be called') };
  await generateFemaleFirst(options);
  await assert.rejects(generateFemaleFirst({ ...options, dryRun: false }), /Missing femaleVoiceIds/);
  await assert.rejects(generateFemaleFirst({ ...options, locale: 'unknown' }), /Choose en-IN/);
  assert.deepEqual(fs.readdirSync(dir), []);
});

test('remaining samples require explicit listening feedback tied to the exact voice and first audio', async t => {
  const { output } = setup(t);
  const row = { ...loadFemaleSamples().find(row => row.locale === 'kn-IN' && row.kind === 'instruction'), speaker: 'abcdefghijklmnopqrst' };
  await generateFemaleFirst({ locale: row.locale, rows: [row], output, dryRun: false, keyLoader: () => key, fetchImpl: async () => goodResponse(), log() {} });
  const cached = findCached(row, [output]);
  const review = { voiceId: row.speaker, sourceTextSha256: hash(row.text), audioSha256: cached.entry.audioSha256, listeningFeedback: 'User feedback captured separately', remainingSamplesApproved: true };
  assert.equal(femaleFirstApproved(row, cached, { languages: { 'kn-IN': review } }), true);
  assert.equal(femaleFirstApproved(row, cached, {}), false);
  for (const changed of [{ ...review, voiceId: 'another-voice' }, { ...review, audioSha256: 'changed' }, { ...review, remainingSamplesApproved: false }, { ...review, listeningFeedback: '' }]) assert.equal(femaleFirstApproved(row, cached, { languages: { 'kn-IN': changed } }), false);
});

test('three valid Kannada texts reuse regional and production sources; all reviews pending', () => {
  assert.deepEqual(rows.map(row => row.kind), ['instruction', 'question', 'mismatch']);
  assert.ok(rows.every(row => row.model === 'eleven_v3' && row.textReview === 'pending' && /[\u0c80-\u0cff]/u.test(row.text) && !/\?{2}/.test(row.text)));
});
test('nine regional samples reuse exact native transcripts and per-language configuration', () => {
  const regional = loadElevenLabsSamples(regionalLocales);
  assert.equal(regional.length, 9);
  const config = JSON.parse(fs.readFileSync('dev/elevenlabs-samples/config.json', 'utf8'));
  for (const locale of regionalLocales) {
    const selected = regional.filter(row => row.locale === locale);
    assert.deepEqual(selected.map(row => row.kind), ['instruction', 'question', 'mismatch']);
    const manifest = JSON.parse(fs.readFileSync(`public/audio/${locale}/manifest.json`, 'utf8'));
    assert.equal(selected.find(row => row.kind === 'question').text, manifest.find(row => row.id === 'sum-fraction-whole').text);
    assert.ok(selected.every(row => row.model === 'eleven_v3' && row.speaker === config.voiceIds[locale] && row.listeningReview === 'pending' && !/\?{2}|\uFFFD/.test(row.text)));
  }
});
test('fifteen female samples use separate per-language IDs without changing original transcripts', () => {
  const female = loadFemaleSamples();
  assert.equal(female.length, 15);
  assert.equal(new Set(female.map(row => row.id)).size, 15);
  for (const locale of allSampleLocales) {
    const selected = female.filter(row => row.locale === locale);
    assert.deepEqual(selected.map(row => row.kind), ['instruction', 'question', 'mismatch']);
    assert.ok(selected.every(row => row.voiceGender === 'female' && row.text && row.listeningReview === 'pending' && (row.speaker === null || /^[a-zA-Z0-9]{20}$/.test(row.speaker))));
    if (locale !== 'en-IN') assert.deepEqual(selected.map(row => row.text), loadElevenLabsSamples([locale]).map(row => row.text));
  }
});
test('female candidate verification requires fetched gender and native/verified-language evidence', () => {
  const row = { locale: 'kn-IN', speaker: 'test-id' };
  const voice = { id: 'test-id', gender: 'Female', language: 'kn' };
  assert.equal(verifiedFemaleVoices([row], { languages: { 'kn-IN': { library: [voice] } } }), true);
  for (const invalid of [{ ...voice, gender: 'male' }, { ...voice, language: 'en' }, { ...voice, id: 'other' }]) assert.equal(verifiedFemaleVoices([row], { languages: { 'kn-IN': { library: [invalid] } } }), false);
  assert.equal(verifiedFemaleVoices([row], null), false);
});
test('explicit credential file only; absent and empty keys are safe', t => {
  const { dir } = setup(t);
  const file = path.join(dir, 'key.local');
  assert.equal(loadKey(file), '');
  fs.writeFileSync(file, 'ELEVENLABS_API_KEY=\n');
  assert.equal(loadKey(file), '');
  fs.writeFileSync(file, `ELEVENLABS_API_KEY="${key}"\n`);
  assert.equal(loadKey(file), key);
});
test('missing key sends zero requests', async t => {
  const { output } = setup(t);
  await assert.rejects(generate({ rows, output, key: '', log() {}, fetchImpl() { assert.fail('Network called'); } }), /Missing ELEVENLABS_API_KEY/);
});
test('dry run and default never call fetch', async t => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('Network called'));
  await main(['--dry-run']);
  await main([]);
  await main(['--regional', '--dry-run']);
  await main(['--female', '--dry-run']);
});
test('one full MP3 per utterance, sanitized provenance, skip and explicit regeneration', async t => {
  const { output, dir } = setup(t);
  let calls = 0;
  const fetchImpl = async (url, options) => {
    calls++;
    assert.match(url, /^https:\/\/api.elevenlabs.io\/v1\/text-to-speech\//);
    assert.equal(options.headers['xi-api-key'], key);
    assert.equal(options.redirect, 'error');
    assert.equal(JSON.parse(options.body).model_id, 'eleven_v3');
    assert.equal(JSON.parse(options.body).language_code, 'kn');
    return goodResponse();
  };
  await generate({ rows, output, key, fetchImpl, log() {} });
  assert.equal(calls, 3);
  for (const row of rows) assert.deepEqual(fs.readFileSync(new URL(`${row.id}.mp3`, output)), mp3);
  const provenance = fs.readFileSync(new URL('provenance.json', output), 'utf8');
  assert.ok(!provenance.includes(key));
  assert.ok(Object.values(JSON.parse(provenance)).every(row => row.listeningReview === 'pending' && row.redistributionReview === 'pending-account-terms'));
  await generate({ rows, output, key: '', fetchImpl, log() {} });
  assert.equal(calls, 3);
  await generate({ rows, output, key, regenerate: true, fetchImpl, log() {} });
  assert.equal(calls, 6);
  assert.equal(fs.readdirSync(dir).length, 4);
});
for (const [status, code, message] of [[401, 'invalid_api_key', /Invalid credentials/], [401, 'missing_permissions', /TTS permission denied/], [401, 'quota_exceeded', /Quota\/payment/], [402, null, /Quota\/payment/], [403, null, /Access denied/], [404, null, /Voice not found/], [429, null, /Rate\/concurrency or quota/], [500, null, /HTTP 500/]]) {
  test(`HTTP ${status} ${code ?? ''} stops after one request without leaking response`, async t => {
    const { output, dir } = setup(t);
    let calls = 0;
    await assert.rejects(generate({ rows, output, key, log() {}, fetchImpl: async () => {
      calls++;
      return new Response(JSON.stringify({ detail: { status: code, message: key } }), { status });
    } }), error => message.test(error.message) && !error.message.includes(key));
    assert.equal(calls, 1);
    assert.deepEqual(fs.readdirSync(dir), []);
  });
}
test('network failure and malformed/truncated audio save nothing and do not retry', async t => {
  const { output, dir } = setup(t);
  for (const response of [() => { throw new Error(key); }, () => new Response('broken', { headers: { 'content-type': 'audio/mpeg' } }), () => new Response(mp3, { headers: { 'content-type': 'application/json' } })]) {
    let calls = 0;
    await assert.rejects(generate({ rows, output, key, log() {}, fetchImpl: async () => { calls++; return response(); } }), error => /Network, timeout or invalid audio/.test(error.message) && !error.message.includes(key));
    assert.equal(calls, 1);
    assert.deepEqual(fs.readdirSync(dir), []);
  }
});
test('failed regeneration preserves existing complete MP3', async t => {
  const { output } = setup(t);
  const file = new URL(`${rows[0].id}.mp3`, output);
  fs.writeFileSync(file, mp3);
  await assert.rejects(generate({ rows, output, key, regenerate: true, log() {}, fetchImpl: async () => new Response('', { status: 500 }) }));
  assert.deepEqual(fs.readFileSync(file), mp3);
});
