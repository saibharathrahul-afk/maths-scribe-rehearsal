// Read-only discovery. Keeps only public voice metadata, never account details or credentials.
import fs from 'node:fs';
import { loadKey } from './generate-elevenlabs-samples.mjs';

const locales = ['en-IN', 'kn-IN', 'ta-IN', 'te-IN', 'ml-IN'];
const key = loadKey();
if (!key) { console.error('Missing local ElevenLabs key. No requests sent.'); process.exit(2); }
const discovery = { fetchedAt: new Date().toISOString(), model: 'eleven_v3', languages: {} };
const compact = voice => ({
  id: voice.voice_id, name: voice.name, category: voice.category,
  gender: voice.labels?.gender ?? voice.gender ?? null,
  language: voice.labels?.language ?? voice.language ?? null,
  accent: voice.labels?.accent ?? voice.accent ?? null,
  description: voice.description ?? '',
  useCase: voice.labels?.use_case ?? voice.use_case ?? null,
  verifiedLanguages: (voice.verified_languages ?? []).map(item => ({ language: item.language, model: item.model_id, locale: item.locale, accent: item.accent })),
  availableForTiers: voice.available_for_tiers ?? [],
  freeUsersAllowed: voice.free_users_allowed ?? voice.sharing?.free_users_allowed ?? null,
  rate: voice.rate ?? voice.sharing?.rate ?? null,
});
async function get(path, authenticated = true) {
  const response = await fetch(`https://api.elevenlabs.io${path}`, { headers: authenticated ? { 'xi-api-key': key } : {}, redirect: 'error', signal: AbortSignal.timeout(30_000) });
  if (!response.ok) {
    let reason = 'unclassified';
    try {
      const body = await response.json();
      if (['missing_permissions', 'invalid_api_key', 'invalid_authorization_header', 'unauthorized', 'key_not_found'].includes(body.detail?.status)) reason = body.detail.status;
      if (body.detail?.status === 'missing_permissions' && /voices_read|voices:read/.test(body.detail?.message ?? '')) reason = 'missing-voices-read-permission';
    } catch { /* Never print provider bodies. */ }
    console.error(`Voice discovery ${path.split('?')[0]}: HTTP ${response.status}, ${reason}.`);
    const error = new Error('Metadata request failed'); error.status = response.status; throw error;
  }
  return response.json();
}
try {
  for (const locale of locales) {
    const language = locale.split('-')[0];
    let account = { voices: [], has_more: false }, accountStatus = 'available';
    try { account = await get(`/v2/voices?gender=female&language=${language}&page_size=100&include_custom_rates=true`); }
    catch (error) { if (![401, 403].includes(error.status)) throw error; accountStatus = `unavailable-HTTP-${error.status}`; }
    const library = await get(`/v1/shared-voices?gender=female&language=${language}&page_size=10&include_custom_rates=true`);
    discovery.languages[locale] = {
      accountStatus, accountHasMore: Boolean(account.has_more), libraryHasMore: Boolean(library.has_more),
      account: (account.voices ?? []).map(compact), library: (library.voices ?? []).map(compact),
    };
    console.log(`${locale}: account ${accountStatus}; ${discovery.languages[locale].account.length} account and ${discovery.languages[locale].library.length} public-library female candidates retrieved (read-only).`);
  }
  fs.writeFileSync(new URL('../dev/elevenlabs-samples/voice-discovery.json', import.meta.url), `${JSON.stringify(discovery, null, 2)}\n`);
  const candidates = {};
  for (const [locale, result] of Object.entries(discovery.languages)) {
    const language = locale.split('-')[0];
    const matching = [...result.account.map(row => ({ ...row, source: 'account' })), ...result.library.map(row => ({ ...row, source: 'library' }))]
      .filter(row => String(row.gender).toLowerCase() === 'female' && (row.language === language || row.verifiedLanguages.some(item => item.language === language)));
    const score = row => (row.source === 'account' ? 10 : 0) + (row.verifiedLanguages.some(item => item.language === language && item.model === 'eleven_v3') ? 8 : 0) + (/clear|calm|warm|friendly|narrat|educat/i.test(`${row.name} ${row.description} ${row.useCase}`) ? 3 : 0) - (/intense|dramatic|suspense|seductive|whisper/i.test(`${row.name} ${row.description}`) ? 4 : 0);
    matching.sort((a, b) => score(b) - score(a));
    candidates[locale] = { status: matching.length ? 'candidate-pending-listening' : 'no-language-matched-candidate', choices: matching.slice(0, 3), selected: matching[0] ?? null };
  }
  fs.writeFileSync(new URL('../dev/elevenlabs-samples/female-candidates.json', import.meta.url), `${JSON.stringify(candidates, null, 2)}\n`);
  fs.writeFileSync(new URL('../dev/elevenlabs-samples/voice-discovery-status.json', import.meta.url), `${JSON.stringify({ status: 'complete', fetchedAt: discovery.fetchedAt, note: 'Select IDs from female-candidates.json into config.json after checking each language. Discovery never edits configured IDs or account voices.' }, null, 2)}\n`);
} catch (error) {
  if (Number.isInteger(error.status)) console.error(`Voice library request returned HTTP ${error.status}.`);
  console.error('Voice discovery stopped. Check key voice-read permissions, account access and network. No generation or account changes performed. Provider responses/credentials are not printed.');
  fs.writeFileSync(new URL('../dev/elevenlabs-samples/voice-discovery-status.json', import.meta.url), `${JSON.stringify({ status: 'blocked', checkedAt: new Date().toISOString(), httpStatus: error.status ?? null, requiredPermission: 'voices_read', note: 'No verified female voice IDs selected; no generation performed.' }, null, 2)}\n`);
  process.exitCode = 1;
}
