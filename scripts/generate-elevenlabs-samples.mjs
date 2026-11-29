// Offline authoring only. No application imports, startup hooks or automatic retries.
import fs from 'node:fs';
import { parseEnv } from 'node:util';
import { pathToFileURL } from 'node:url';
import { hash } from './lib/audio-generation.mjs';
import { loadElevenLabsSamples, loadFemaleSamples, allSampleLocales, outputRoot, regionalLocales } from './lib/elevenlabs-samples.mjs';
import { cacheRoots, findCached } from './lib/elevenlabs-cache.mjs';

export class GenerationError extends Error {}

export function loadKey(file = new URL('../.env.elevenlabs.local', import.meta.url)) {
  try {
    // Explicit file, parsed locally: never Vite's env loader or an inherited key.
    return parseEnv(fs.readFileSync(file, 'utf8')).ELEVENLABS_API_KEY?.trim() || '';
  } catch { return ''; }
}

function failure(status, code) {
  if (code === 'missing_permissions') return 'TTS permission denied. Check Text to Speech access for the local key; Voices Read is not required for a manually selected ID.';
  if (['quota_exceeded', 'insufficient_credits', 'payment_required'].includes(code)) return 'Quota/payment limit. Check account credits and billing.';
  if (status === 404) return 'Voice not found or unavailable to this account. Check the copied voice ID and account access.';
  if (status === 401) return 'Invalid credentials. Check the local API key.';
  if (status === 403) return 'Access denied. Check key permissions, voice access and account quota.';
  if (status === 402) return 'Quota/payment limit. Check account credits and billing.';
  if (status === 429) return 'Rate/concurrency or quota limit. Check billing and usage before retrying.';
  return `Request failed (HTTP ${status}). Check model/voice access and service availability.`;
}

export async function generate({ rows, output = outputRoot, key, regenerate = false, fetchImpl = fetch, log = console.log }) {
  const pending = rows.filter(row => {
    if (!regenerate && fs.existsSync(new URL(`${row.id}.mp3`, output))) { log(`Skipped existing: ${row.id}`); return false; }
    return true;
  });
  const characters = pending.reduce((n, row) => n + [...row.text].length, 0);
  log(`${pending.length} requests planned; ${characters} Unicode code points; API list-price estimate USD ${(characters * 0.08 / 1000).toFixed(5)} at USD 0.08/1000 characters, before taxes/account pricing and voice multipliers.`);
  if (!pending.length) return;
  if (!key) throw new GenerationError('Missing ELEVENLABS_API_KEY in .env.elevenlabs.local. No requests sent.');
  fs.mkdirSync(output, { recursive: true });
  const provenanceFile = new URL('provenance.json', output);
  const provenance = fs.existsSync(provenanceFile) ? JSON.parse(fs.readFileSync(provenanceFile, 'utf8')) : {};
  for (const row of pending) {
    const request = { text: row.text, model_id: row.model, language_code: row.locale.split('-')[0] };
    let response, audio, providerCode;
    try {
      response = await fetchImpl(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(row.speaker)}?output_format=${row.outputFormat}`, {
        method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json', Accept: 'audio/mpeg', 'xi-api-key': key },
        body: JSON.stringify(request), signal: AbortSignal.timeout(90_000),
      });
      if (!response.ok) {
        // Inspect only a known error-code field; never persist or print the body.
        try { providerCode = (await response.json()).detail?.status; } catch { /* Non-JSON failure. */ }
        throw new Error('Request rejected');
      }
      if (!/^audio\/(mpeg|mp3)(;|$)/i.test(response.headers.get('content-type') ?? '')) throw new Error('Expected MP3 audio response.');
      audio = Buffer.from(await response.arrayBuffer());
      if (audio.length < 128 || !(audio.toString('ascii', 0, 3) === 'ID3' || (audio[0] === 0xff && (audio[1] & 0xe0) === 0xe0))) throw new Error('Invalid or empty MP3 response.');
    } catch {
      // Only our static messages can leave this boundary. Never echo provider bodies/errors/headers.
      const reason = response && !response.ok ? failure(response.status, providerCode) : 'Network, timeout or invalid audio response. A request may already be billable.';
      throw new GenerationError(`${row.id}: ${reason} Stopped; no automatic retry or further requests.`);
    }
    const file = new URL(`${row.id}.mp3`, output);
    const temporary = new URL(`${row.id}.mp3.tmp`, output);
    try {
      fs.writeFileSync(temporary, audio, { flag: 'wx' });
      fs.renameSync(temporary, file);
      provenance[row.id] = {
        provider: 'ElevenLabs', generatedAt: new Date().toISOString(), request, voiceId: row.speaker, outputFormat: row.outputFormat,
        ...(row.voiceSelection === 'manual-account-id' ? { voiceSelection: 'manual-account-id', ttsAccessVerification: 'successful-generation', genderVerification: 'user-reported-female-pending-listening' } : {}),
        requestSha256: hash(JSON.stringify({ ...request, voiceId: row.speaker, outputFormat: row.outputFormat })),
        source: row.source, sourceTextSha256: hash(row.text), audioSha256: hash(audio), bytes: audio.length,
        audioAvailability: 'generated-unreviewed', textReview: 'pending', pronunciationReview: 'pending', listeningReview: 'pending',
        reviewer: null, redistributionReview: 'pending-account-terms', docsChecked: '2026-11-27',
      };
      const temporaryProvenance = new URL('provenance.json.tmp', output);
      fs.writeFileSync(temporaryProvenance, `${JSON.stringify(provenance, null, 2)}\n`);
      fs.renameSync(temporaryProvenance, provenanceFile);
    } catch {
      throw new GenerationError(`${row.id}: Could not save output/provenance. Inspect local files before retrying; request may be billable.`);
    }
    log(`Generated unreviewed MP3: ${row.id}`);
  }
}

export async function generateFemaleFirst({ locale, rows = loadFemaleSamples(), output = outputRoot, dryRun = true, keyLoader = loadKey, fetchImpl = fetch, log = console.log }) {
  if (!allSampleLocales.includes(locale)) throw new GenerationError('Choose en-IN, kn-IN, ta-IN, te-IN or ml-IN for --female-first. No requests sent.');
  const selected = rows.filter(row => row.locale === locale && row.kind === 'instruction');
  if (selected.length !== 1) throw new GenerationError('Expected one complete instruction sample. No requests sent.');
  const row = { ...selected[0], voiceSelection: 'manual-account-id' };
  if (row.speaker !== null && row.speaker !== undefined && !/^[a-zA-Z0-9]{20}$/.test(row.speaker)) throw new GenerationError('Invalid candidate ID. Copy a voice ID into femaleVoiceIds for the chosen language. No requests sent.');
  const cached = row.speaker ? findCached(row, cacheRoots(output)) : null;
  const target = new URL(`${row.id}.mp3`, output);
  if (fs.existsSync(target) && (!cached || cached.file.href !== target.href)) throw new GenerationError('Existing first sample differs or is unverified. It has been preserved; use a separate development cache before testing a different candidate. No requests sent.');
  const characters = cached ? 0 : [...row.text].length;
  log(`${locale}: one instruction sample only; ${cached ? 0 : 1} new TTS request; ${characters} characters; base estimate USD ${(characters * 0.08 / 1000).toFixed(5)} before account/voice adjustments and taxes.`);
  if (dryRun) { log('No requests sent. Supply this language\'s femaleVoiceIds entry, then add --generate.'); return; }
  if (!row.speaker) throw new GenerationError(`Missing femaleVoiceIds["${locale}"] in dev/elevenlabs-samples/config.json. No requests sent.`);
  if (cached) {
    if (cached.file.href !== target.href) {
      fs.mkdirSync(output, { recursive: true });
      fs.copyFileSync(cached.file, target, fs.constants.COPYFILE_EXCL);
      const file = new URL('provenance.json', output);
      const provenance = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
      provenance[row.id] = { ...cached.entry, reusedFrom: cached.id, voiceSelection: 'manual-account-id', ttsAccessVerification: 'cached-prior-generation', genderVerification: 'user-reported-female-pending-listening', listeningReview: 'pending' };
      fs.writeFileSync(file, `${JSON.stringify(provenance, null, 2)}\n`);
    }
    log('Reused verified matching audio; no TTS request or fresh access check needed.');
  } else {
    // This single billable TTS request is the access test and the first full sample.
    await generate({ rows: [row], output, key: keyLoader(), fetchImpl, log });
  }
  log('Stopped after the first sample. Listen at http://localhost:8082/ and provide feedback before any remaining samples. TTS success proves access, not gender, native pronunciation or approval.');
}

export function femaleFirstApproved(row, cached, reviews) {
  const review = reviews?.languages?.[row.locale];
  return Boolean(cached && review?.remainingSamplesApproved === true && typeof review.listeningFeedback === 'string' && review.listeningFeedback.trim() && review.voiceId === row.speaker && review.sourceTextSha256 === hash(row.text) && review.audioSha256 === cached.entry.audioSha256);
}

export async function main(args = process.argv.slice(2)) {
  if (args.some(arg => !['--dry-run', '--generate', '--regenerate', '--regional', '--female'].includes(arg) && !arg.startsWith('--female-first=') && !arg.startsWith('--locale='))) throw new Error('Use --female-first=<locale> for one manual sample, or the existing sample options.');
  const firstArgs = args.filter(arg => arg.startsWith('--female-first='));
  const localeArgs = args.filter(arg => arg.startsWith('--locale='));
  if (firstArgs.length > 1 || localeArgs.length > 1) throw new GenerationError('Select one language at a time. No requests sent.');
  if (firstArgs.length) {
    if (args.includes('--regional') || args.includes('--regenerate') || args.includes('--female') || localeArgs.length) throw new GenerationError('Use --female-first=<locale> with --dry-run or --generate only. Existing audio is preserved.');
    const rows = loadFemaleSamples();
    fs.writeFileSync(new URL('../dev/elevenlabs-samples/female-samples.json', import.meta.url), `${JSON.stringify(rows, null, 2)}\n`);
    await generateFemaleFirst({ locale: firstArgs[0].split('=')[1], rows, dryRun: args.includes('--dry-run') || !args.includes('--generate') });
    return;
  }
  const regional = args.includes('--regional');
  const female = args.includes('--female');
  if (regional && female) throw new GenerationError('Choose --regional or --female, not both. No requests sent.');
  const strictCache = regional || female;
  const regenerate = args.includes('--regenerate');
  if (female && regenerate) throw new GenerationError('Female recordings are preserved. Test candidates one sample at a time; regeneration requires a separate explicit workflow. No requests sent.');
  const selectedLocale = localeArgs[0]?.split('=')[1];
  if (localeArgs.length && (!female || !allSampleLocales.includes(selectedLocale))) throw new GenerationError('--locale requires --female and a supported language. No requests sent.');
  const allRows = female ? loadFemaleSamples() : loadElevenLabsSamples(regional ? regionalLocales : undefined);
  const rows = selectedLocale ? allRows.filter(row => row.locale === selectedLocale) : allRows;
  const roots = strictCache ? cacheRoots(outputRoot) : [];
  const plan = rows.map(row => ({ row, cached: !regenerate && strictCache ? findCached(row, roots) : null }));
  if (strictCache) {
    fs.writeFileSync(new URL(`../dev/elevenlabs-samples/${female ? 'female' : 'regional'}-samples.json`, import.meta.url), `${JSON.stringify(allRows, null, 2)}\n`);
    console.log(`${rows.length} ${female ? 'female' : 'regional'} samples prepared; ${plan.filter(item => item.cached).length} verified matching cache hits.`);
    // Preflight all outputs before generation; never trust an existing name alone.
    if (!regenerate && plan.some(({ row, cached }) => !cached && fs.existsSync(new URL(`${row.id}.mp3`, outputRoot)))) throw new GenerationError('Existing regional output is unverified or differs. Archive it or explicitly request --regenerate. No requests sent.');
  }
  if (args.includes('--dry-run') || !args.includes('--generate')) {
    const pending = strictCache ? plan.filter(item => !item.cached).map(item => item.row) : rows.filter(row => regenerate || !fs.existsSync(new URL(`${row.id}.mp3`, outputRoot)));
    const count = pending.reduce((n, row) => n + [...row.text].length, 0);
    console.log(`${pending.length} complete ${female ? 'five-language female' : regional ? 'Tamil/Telugu/Malayalam' : 'Kannada'} MP3 utterances; ${count} Unicode code points; API list-price estimate USD ${(count * 0.08 / 1000).toFixed(5)} at USD 0.08/1000 characters, before taxes/account pricing and voice multipliers.`);
    console.log(`Model: ${rows[0].model}; ${female ? 'female voice IDs configured separately per language' : `candidate voice: ${rows[0].speaker}`}; format: ${rows[0].outputFormat}. All reviews pending.`);
    if (female) for (const row of rows.filter(row => row.kind === 'instruction')) console.log(`${row.locale}: ${row.speaker ?? 'unconfigured; copy a candidate account voice ID into femaleVoiceIds'}`);
    console.log(female ? 'No requests sent. Start with --female-first=<locale> --generate; remaining samples require recorded user listening feedback. Existing female recordings are preserved.' : 'No requests sent. Generation requires --generate; --regenerate explicitly replaces existing development samples.');
    return;
  }
  if (female && rows.some(row => !row.speaker)) throw new GenerationError('Copy a candidate voice ID from your account into femaleVoiceIds for the selected language, then use --female-first=<locale>. No generation requests sent.');
  if (female) {
    const file = new URL('../dev/elevenlabs-samples/female-first-review.json', import.meta.url);
    const reviews = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    if (rows.filter(row => row.kind === 'instruction').some(row => !femaleFirstApproved(row, findCached(row, roots), reviews))) throw new GenerationError('Remaining female samples are paused until user listening feedback authorizes them for this exact first recording and voice ID. No requests sent.');
  }
  const key = loadKey();
  if (strictCache) {
    if (plan.some(item => !item.cached) && !key) throw new GenerationError('Missing ELEVENLABS_API_KEY in .env.elevenlabs.local. No requests sent.');
    fs.mkdirSync(outputRoot, { recursive: true });
    const file = new URL('provenance.json', outputRoot);
    const provenance = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    for (const { row, cached } of plan) if (cached) {
      const target = new URL(`${row.id}.mp3`, outputRoot);
      if (cached.file.href !== target.href) fs.copyFileSync(cached.file, target);
      provenance[row.id] = { ...cached.entry, reusedFrom: cached.entry.reusedFrom ?? cached.id };
    }
    fs.writeFileSync(file, `${JSON.stringify(provenance, null, 2)}\n`);
  }
  await generate({ rows, key, regenerate });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    // main errors below are sanitized too, including config/filesystem failures.
    console.error(error instanceof GenerationError ? error.message : 'Generation did not complete. Check local configuration/files and account access. No automatic retries.');
    process.exitCode = 1;
  });
}
