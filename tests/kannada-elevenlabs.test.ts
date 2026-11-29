import { expect, it, vi } from 'vitest';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { speak, stopPlayback } from '../src/services/audio';
import { exercises, feedbackText } from '../src/content/exercises';
import { compare } from '../src/domain/expression';
import { describe } from '../src/content/describe';
import { getPack } from '../src/content/locales';

const hash = (data: Buffer | string) => crypto.createHash('sha256').update(data).digest('hex');
const manifest = JSON.parse(fs.readFileSync('public/audio/kn-IN/elevenlabs-manifest.json', 'utf8'));

it('has 43 verified complete Kannada MP3s and only two exact sample voice-quality approvals', () => {
  expect(manifest).toHaveLength(43);
  expect(manifest.filter((row: any) => row.voiceQualityReview === 'approved-by-user-for-this-sample')).toHaveLength(2);
  const approval = JSON.parse(fs.readFileSync('dev/elevenlabs-samples/review.json', 'utf8'));
  expect(Object.values(approval.samples)).toHaveLength(3);
  for (const row of manifest) {
    const bytes = fs.readFileSync(`public/audio/kn-IN/${row.file}`);
    expect(hash(bytes)).toBe(row.generator.audioSha256);
    expect(hash(row.text)).toBe(row.generator.sourceTextSha256);
    expect(row.generator).toMatchObject({ provider: 'ElevenLabs', model: 'eleven_v3', voice: 'JBFqnCBsd6RMkjVDRZzb' });
    expect(row).toMatchObject({ textReview: 'pending', pronunciationReview: 'pending', listeningReview: 'pending' });
    expect(row.validation.decoded).toBe(true);
    expect(row.validation.seconds).toBeGreaterThan(0.15);
    expect(row.validation.rms).toBeGreaterThan(0.001);
  }
  for (const exercise of exercises) {
    expect(manifest.some((row: any) => row.text === describe(exercise.target, 'kn-IN'))).toBe(true);
    const result = compare(exercise.target, exercise.contrastExpr, 'kn-IN');
    const text = `${feedbackText(exercise, exercise.contrastExpr, result, 'kn-IN')} ${getPack('kn-IN').en.mathematics[result.mathematics]}`;
    expect(manifest.some((row: any) => row.text === text)).toBe(true);
  }
});

it('selects Kannada ElevenLabs files while preserving other-language WAV selection', () => {
  const sources: string[] = [];
  vi.stubGlobal('Audio', function (source: string) {
    sources.push(source);
    return { play: () => Promise.resolve(), pause() {}, load() {}, removeAttribute() {} };
  });
  speak(getPack('kn-IN').copy.explorePrivatelyDescribeYourExpressionThenPassTheDevice, () => {}, 'kn-IN');
  expect(sources.at(-1)).toContain('audio/kn-IN/elevenlabs/preview.mp3');
  for (const locale of ['en-IN', 'ta-IN', 'te-IN', 'ml-IN'] as const) {
    speak(getPack(locale).copy.explorePrivatelyDescribeYourExpressionThenPassTheDevice, () => {}, locale);
    expect(sources.at(-1)).toContain(`audio/${locale}/preview.wav`);
  }
  stopPlayback();
});

it('keeps arbitrary Kannada clarification local and reports missing local voice', () => {
  const done = vi.fn();
  speak('ಇದು ಸಂಗ್ರಹದಲ್ಲಿ ಇಲ್ಲದ ಸ್ಪಷ್ಟೀಕರಣದ ಪ್ರಶ್ನೆ.', done, 'kn-IN');
  expect(done).toHaveBeenCalledWith(getPack('kn-IN').copy.noLocalEnglishVoiceIsAvailableYetYouCan);
  expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  stopPlayback();
});
