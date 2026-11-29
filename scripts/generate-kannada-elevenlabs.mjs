// Development-only bulk authoring. Production files are never written here.
import fs from 'node:fs';
import { inventoryKannada, inventoryFile, bulkRoot } from './lib/kannada-inventory.mjs';
import { outputRoot } from './lib/elevenlabs-samples.mjs';
import { planKannada } from './lib/elevenlabs-cache.mjs';
import { generate, loadKey, GenerationError } from './generate-elevenlabs-samples.mjs';

try {
  const args = process.argv.slice(2);
  if (args.some(arg => !['--dry-run', '--generate'].includes(arg))) throw new Error('Unsupported option');
  const inventory = await inventoryKannada();
  fs.writeFileSync(inventoryFile, `${JSON.stringify(inventory, null, 2)}\n`);
  const plan = planKannada(inventory.rows, [bulkRoot, outputRoot]);
  const pending = plan.filter(item => !item.cached);
  const characters = pending.reduce((n, item) => n + [...item.row.text].length, 0);
  console.log(`${inventory.rows.length} unique complete utterances; ${plan.length - pending.length} verified cache hits; ${pending.length} new requests; ${characters} Unicode code points.`);
  console.log(`Model ${inventory.model}; voice ${inventory.voiceId}; ${inventory.outputFormat}. Estimated USD ${(characters * 0.08 / 1000).toFixed(5)} at USD 0.08/1000, before account pricing, taxes and voice multipliers.`);
  if (!args.includes('--generate') || args.includes('--dry-run')) {
    console.log('No API calls. Generate: node scripts/generate-kannada-elevenlabs.mjs --generate');
  } else {
    const key = loadKey();
    if (pending.length && !key) throw new Error('Missing local key');
    fs.mkdirSync(bulkRoot, { recursive: true });
    const provenanceFile = new URL('provenance.json', bulkRoot);
    const provenance = fs.existsSync(provenanceFile) ? JSON.parse(fs.readFileSync(provenanceFile, 'utf8')) : {};
    for (const { row, cached } of plan) {
      const target = new URL(`${row.id}.mp3`, bulkRoot);
      if (!cached && fs.existsSync(target)) throw new Error('Unverified existing output; archive it before retrying');
      if (cached) {
        if (cached.file.href !== target.href) fs.copyFileSync(cached.file, target);
        provenance[row.id] = { ...cached.entry, reusedFrom: cached.entry.reusedFrom ?? cached.id, source: row.source };
      }
    }
    fs.writeFileSync(provenanceFile, `${JSON.stringify(provenance, null, 2)}\n`);
    await generate({ rows: inventory.rows, output: bulkRoot, key });
    console.log('Cached complete MP3s ready. Validate before integration: node scripts/integrate-kannada-elevenlabs.mjs');
  }
} catch (error) {
  // Do not echo raw exceptions, config values, response bodies or credentials.
  console.error(error instanceof GenerationError ? error.message : 'Kannada preparation/generation stopped. Check local configuration, key, verified cache and account usage before retrying. Existing production audio is preserved.');
  process.exitCode = 1;
}
