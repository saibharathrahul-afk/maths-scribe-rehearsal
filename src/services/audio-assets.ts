import type { Locale } from '../content/locale-types';
declare const __BUNDLED_AUDIO_FILES__: string[];
const files = new Set(__BUNDLED_AUDIO_FILES__);
export const audioAssetPresent = (locale: Locale, file: string) => files.has(`audio/${locale}/${file}`);
export const practiceAudioCount = (locale: Locale) => [...files].filter(file => file.startsWith(`audio/${locale}/`)).length;
export const hasBundledPractice = (locale: Locale) => practiceAudioCount(locale) >= 43;
export const practiceAudioNotice = (locale: Locale) =>
  `This build includes ${practiceAudioCount(locale)} practice audio files for this language. Missing recordings need a matching local device voice; otherwise use the structural text or a screen reader. Your own recordings can still be recorded and replayed.`;
