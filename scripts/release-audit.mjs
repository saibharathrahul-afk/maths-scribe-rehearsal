import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

// Never emit matched values. Scan the exact prospective Git file set, including
// binary files for any known local secret, without publishing that local file.
const git = args => execFileSync('git', args, { encoding: 'utf8' });
const files = [...new Set(git(['ls-files', '--cached', '--others', '--exclude-standard', '-z']).split('\0').filter(Boolean))];
const known = [];
for (const name of fs.readdirSync('.').filter(n => n.startsWith('.env'))) {
  for (const line of fs.readFileSync(name, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*[A-Z_]*(?:KEY|TOKEN|SECRET|PASSWORD)[A-Z_]*\s*=\s*["']?([^\s"']+)/i);
    if (m && m[1].length >= 12) known.push(m[1]);
  }
}
const patterns = [
  ['github-token', /(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/],
  ['provider-token', /\b(?:sk-proj-|sk_live_|sk_test_)[A-Za-z0-9_-]{20,}/],
  ['aws-key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['private-key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['credential-url', /https?:\/\/[^\s/@:]+:[^\s/@]+@/],
];
const findings = [], audio = [];
for (const file of files) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) continue;
  const bytes = fs.readFileSync(file);
  if (known.some(v => bytes.includes(Buffer.from(v)))) findings.push({ file, rule: 'local-secret-value', redacted: true });
  if (!bytes.includes(0)) {
    bytes.toString('utf8').split(/\r?\n/).forEach((line, index) => {
      for (const [rule, pattern] of patterns) if (pattern.test(line)) findings.push({ file, line: index + 1, rule, redacted: true });
    });
  }
  if (/\.(wav|mp3|webm|m4a|ogg|mp4|flac)$/i.test(file)) audio.push({ file, bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex'), expectedBundledAsset: /^public\/audio\/(en|kn|ta|te|ml)-IN\/.+\.(wav|mp3)$/.test(file) });
}
let commits = 0;
try { commits = Number(git(['rev-list', '--all', '--count']).trim()); } catch { /* Unborn repository. */ }
const excludedBundledAudio = fs.existsSync('release/AUDIO_INVENTORY.json') ? JSON.parse(fs.readFileSync('release/AUDIO_INVENTORY.json')).filter(row => !files.includes(row.file)).length : null;
const report = { scannedFiles: files.length, localSecretFilesExcluded: fs.readdirSync('.').filter(n => n.startsWith('.env')).every(n => !files.includes(n)), findings, audioFiles: audio.length, excludedBundledAudio, unexpectedMedia: audio.filter(a => !a.expectedBundledAsset), historyCommitsAtScan: commits, limits: 'Pattern/exact-known-value scan, not a guarantee. Before the initial commit there is no history to inspect. Local bundled audio is inventoried separately and excluded from the code-only commit under the owner rights hold.', audio };
fs.mkdirSync('release', { recursive: true });
fs.writeFileSync('release/SECURITY_AUDIT.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ ...report, audio: `${audio.length} media paths/hashes saved; values withheld from console` }, null, 2));
if (findings.length || report.unexpectedMedia.length || !report.localSecretFilesExcluded) process.exitCode = 1;
