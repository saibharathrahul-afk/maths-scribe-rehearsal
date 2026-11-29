import recordings from '../../public/audio/voice-recordings.json';
import { getPack, type Locale } from '../content/locales';

export type VoiceChoice = 'current' | 'male' | 'female';
export type VoiceRecording = {
  locale: Locale;
  voice: 'male' | 'female';
  id: string;
  text: string;
  file: string;
  generated: boolean;
  listeningReview: 'pending' | 'approved';
};

export function approvedVoiceRecording(text: string, locale: Locale, voice: VoiceChoice, entries: VoiceRecording[] = recordings) {
  return entries.find(row => row.locale === locale && row.voice === voice && row.text === text && row.generated && row.listeningReview === 'approved' && new RegExp(`^${voice}/[a-zA-Z0-9-]+\\.mp3$`).test(row.file));
}

export function voiceChoiceNotice(locale: Locale, voice: VoiceChoice) {
  const { copy } = getPack(locale);
  if (voice === 'current') return '';
  if (voice === 'male' && locale === 'kn-IN') return '';
  const available = (recordings as VoiceRecording[]).some(row => approvedVoiceRecording(row.text, locale, voice));
  return available ? copy.voicePartial : voice === 'female' ? copy.femalePending : copy.maleUnavailable;
}

export const preferenceKey = 'practice-audio-preferences';
export function loadAudioPreferences(): { locale: Locale; voice: VoiceChoice } {
  const fallback = { locale: 'en-IN' as const, voice: 'current' as const };
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey) ?? 'null');
    if (saved && ['en-IN', 'kn-IN', 'ta-IN', 'te-IN', 'ml-IN'].includes(saved.locale) && ['current', 'male', 'female'].includes(saved.voice)) return { locale: saved.locale, voice: saved.voice };
  } catch { /* Storage can be unavailable; use the original default. */ }
  return fallback;
}

export function saveAudioPreferences(locale: Locale, voice: VoiceChoice) {
  try { localStorage.setItem(preferenceKey, JSON.stringify({ locale, voice })); } catch { /* Practice works without storage. */ }
}
