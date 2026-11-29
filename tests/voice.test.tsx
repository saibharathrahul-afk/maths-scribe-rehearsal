import { expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/app/App';
import { initial, reducer } from '../src/app/session';
import { speak, stopPlayback } from '../src/services/audio';
import { getPack, localeOrder } from '../src/content/locales';
import { approvedVoiceRecording, loadAudioPreferences, saveAudioPreferences, type VoiceRecording } from '../src/services/voice';
import { play } from './setup';

it('preserves exercise, attempt, recordings and drafts when language or voice changes', () => {
  const state = { ...initial, stage: 'scribe' as const, exerciseIndex: 6, attempt: 3, draft: 'x + (1/2)', question: 'Clarify denominator', original: { url: 'blob:original', seconds: 1, interrupted: false } };
  const female = reducer(state, { type: 'voice', voice: 'female' });
  const kannada = reducer(female, { type: 'locale', locale: 'kn-IN' });
  expect(kannada).toEqual({ ...state, voice: 'female', locale: 'kn-IN' });
  expect(reducer(kannada, { type: 'retry' }).voice).toBe('female');
  expect(reducer({ ...kannada, stage: 'feedback' }, { type: 'next' }).voice).toBe('female');
  expect(reducer(kannada, { type: 'end' })).toMatchObject({ locale: 'kn-IN', voice: 'female' });
});

it('stores only the validated language and voice together and handles unavailable storage', () => {
  saveAudioPreferences('ta-IN', 'female');
  expect(loadAudioPreferences()).toEqual({ locale: 'ta-IN', voice: 'female' });
  expect(JSON.parse(localStorage.getItem('practice-audio-preferences')!)).toEqual({ locale: 'ta-IN', voice: 'female' });
  localStorage.setItem('practice-audio-preferences', '{"locale":"wrong","voice":"female"}');
  expect(loadAudioPreferences()).toEqual({ locale: 'en-IN', voice: 'current' });
  vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => { throw new Error('Storage denied'); });
  expect(loadAudioPreferences()).toEqual({ locale: 'en-IN', voice: 'current' });
});

it.each(localeOrder)('female playback in %s never substitutes current audio or an unverified local voice', locale => {
  const done = vi.fn();
  speak(getPack(locale).copy.explorePrivatelyDescribeYourExpressionThenPassTheDevice, done, locale, 'female');
  expect(play).not.toHaveBeenCalled();
  expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  expect(done).toHaveBeenLastCalledWith(getPack(locale).copy.femaleMissing);
  stopPlayback();
});

it('requires generated and approved exact language/voice/text matches for alternate audio', () => {
  const row: VoiceRecording = { locale: 'kn-IN', voice: 'female', id: 'test', text: 'ಪರೀಕ್ಷೆ', file: 'female/test.mp3', generated: true, listeningReview: 'approved' };
  expect(approvedVoiceRecording(row.text, row.locale, 'female', [row])).toEqual(row);
  for (const changed of [{ ...row, generated: false }, { ...row, listeningReview: 'pending' as const }, { ...row, file: '../secret.mp3' }]) expect(approvedVoiceRecording(row.text, row.locale, 'female', [changed])).toBeUndefined();
  expect(approvedVoiceRecording(row.text, 'ta-IN', 'female', [row])).toBeUndefined();
  expect(approvedVoiceRecording(row.text, row.locale, 'male', [row])).toBeUndefined();
  expect(approvedVoiceRecording('different', row.locale, 'female', [row])).toBeUndefined();
});
it('does not infer male gender for unclassified legacy regional recordings', () => {
  const done = vi.fn();
  speak(getPack('ta-IN').copy.explorePrivatelyDescribeYourExpressionThenPassTheDevice, done, 'ta-IN', 'male');
  expect(play).not.toHaveBeenCalled();
  expect(done).toHaveBeenLastCalledWith(getPack('ta-IN').copy.maleMissing);
  stopPlayback();
});

it('hides the paused selector and restores current recordings without losing the saved language', async () => {
  saveAudioPreferences('kn-IN', 'female');
  const user = userEvent.setup();
  render(<App />);
  const c = getPack('kn-IN').copy;
  expect(screen.queryByRole('combobox', { name: c.voiceLabel })).not.toBeInTheDocument();
  expect(screen.queryByText(c.femalePending)).not.toBeInTheDocument();
  expect(screen.getByRole('radio', { name: /Kannada/ })).toBeChecked();
  expect(loadAudioPreferences()).toEqual({ locale: 'kn-IN', voice: 'current' });
  await user.click(screen.getByRole('button', { name: "Hear sample" }));
  expect((play.mock.instances[0] as HTMLAudioElement).src).toContain('/audio/kn-IN/elevenlabs/preview.mp3');
  stopPlayback();
});

it('keeps language switching in the scribe stage without losing the draft or recorded description', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Continue in English' }));
  await user.click(screen.getByRole('button', { name: 'Record my description' }));
  await user.click(await screen.findByRole('button', { name: 'Stop recording' }));
  await user.click(await screen.findByRole('button', { name: 'Ready for my scribe' }));
  await user.click(screen.getByRole('button', { name: 'I am the scribe' }));
  await user.type(screen.getByLabelText('Expression', { exact: true }), 'x + (1/2)');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'kn-IN');
  const c = getPack('kn-IN').copy;
  expect(screen.getByLabelText(c.expression, { exact: true })).toHaveValue('x + (1/2)');
  expect(screen.getByLabelText(c.studentsOriginalRecording)).toBeInTheDocument();
  expect(screen.queryByRole('combobox', { name: c.voiceLabel })).not.toBeInTheDocument();
  expect(URL.revokeObjectURL).not.toHaveBeenCalled();
});
