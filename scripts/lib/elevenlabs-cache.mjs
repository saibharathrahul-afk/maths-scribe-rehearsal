import fs from 'node:fs';
import { hash } from './audio-generation.mjs';

export const fingerprint = row => hash(JSON.stringify({ text: row.text, model_id: row.model, language_code: row.locale.split('-')[0], voiceId: row.speaker, outputFormat: row.outputFormat }));

export function cacheRoots(root) {
  if (!fs.existsSync(root)) return [];
  return [root, ...fs.readdirSync(root, { withFileTypes: true }).filter(entry => entry.isDirectory()).flatMap(entry => cacheRoots(new URL(`${entry.name}/`, root)))];
}

export function findCached(row, roots) {
  for (const root of roots) {
    const file = new URL('provenance.json', root);
    if (!fs.existsSync(file)) continue;
    const provenance = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const [id, entry] of Object.entries(provenance)) {
      if (!/^[a-zA-Z0-9-]+$/.test(id)) continue;
      if (entry.requestSha256 !== fingerprint(row)) continue;
      const audio = new URL(`${id}.mp3`, root);
      if (fs.existsSync(audio) && entry.audioSha256 === hash(fs.readFileSync(audio)) && entry.sourceTextSha256 === hash(row.text)) return { file: audio, entry, id };
    }
  }
  return null;
}

export function planKannada(rows, roots) {
  return rows.map(row => ({ row, cached: findCached(row, roots) }));
}
