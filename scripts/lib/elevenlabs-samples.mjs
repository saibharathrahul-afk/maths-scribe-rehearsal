// Development-only configuration/text loader; never reads credentials.
import fs from 'node:fs';

export const outputRoot = new URL('../../dev/elevenlabs-samples/generated/', import.meta.url);
export const regionalLocales = ['ta-IN', 'te-IN', 'ml-IN'];
export const allSampleLocales = ['en-IN', 'kn-IN', ...regionalLocales];

export function verifiedFemaleVoices(rows, discovery) {
  return rows.every(row => {
    const voices = discovery?.languages?.[row.locale];
    return [...(voices?.account ?? []), ...(voices?.library ?? [])].some(voice =>
      voice.id === row.speaker && String(voice.gender).toLowerCase() === 'female' &&
      (voice.language === row.locale.split('-')[0] || (voice.verifiedLanguages ?? []).some(item => item.language === row.locale.split('-')[0])));
  });
}

export function loadFemaleSamples() {
  const config = JSON.parse(fs.readFileSync(new URL('../../dev/elevenlabs-samples/config.json', import.meta.url), 'utf8'));
  const regional = loadElevenLabsSamples(['kn-IN', ...regionalLocales]);
  const english = JSON.parse(fs.readFileSync(new URL('../../public/audio/en-IN/manifest.json', import.meta.url), 'utf8'));
  return allSampleLocales.flatMap(locale => ['instruction', 'question', 'mismatch'].map(kind => {
    let row;
    if (locale === 'en-IN') {
      const entry = english.find(item => kind === 'instruction' ? item.id === 'preview' : kind === 'question' ? ['whole', 'sum-fraction-whole'].includes(item.id) : ['grouping', 'sum-fraction-feedback'].includes(item.id));
      if (!entry) throw new Error('Missing English source transcript');
      row = { text: entry.text, intendedMeaning: entry.text, source: `public/audio/en-IN/manifest.json#${entry.id}`, language: 'English' };
    } else row = regional.find(item => item.locale === locale && item.kind === kind);
    const speaker = config.femaleVoiceIds?.[locale] ?? null;
    if (speaker !== null && !/^[a-zA-Z0-9]{20}$/.test(speaker)) throw new Error('Invalid female voice ID configuration');
    return {
      ...row, id: `elevenlabs-female-${locale}-${kind}`, provider: 'ElevenLabs', locale, kind, voiceGender: 'female',
      model: config.model, outputFormat: config.outputFormat, speaker,
      candidateStatus: speaker ? 'candidate-pending-listening' : 'pending-voice-discovery',
      textReview: 'pending', pronunciationReview: 'pending', listeningReview: 'pending', reviewer: null,
    };
  }));
}
export function loadElevenLabsSamples(locales = ['kn-IN']) {
  const languages = { 'kn-IN': 'Kannada', 'ta-IN': 'Tamil', 'te-IN': 'Telugu', 'ml-IN': 'Malayalam' };
  if (locales.some(locale => !Object.hasOwn(languages, locale))) throw new Error('Unsupported sample locale');
  const config = JSON.parse(fs.readFileSync(new URL('../../dev/elevenlabs-samples/config.json', import.meta.url), 'utf8'));
  if (config.model !== 'eleven_v3' || config.outputFormat !== 'mp3_44100_128') throw new Error('Unsupported sample model/format');
  for (const locale of ['kn-IN', 'ta-IN', 'te-IN', 'ml-IN']) {
    if (!/^[a-zA-Z0-9]{20}$/.test(config.voiceIds[locale])) throw new Error('Invalid voice ID configuration');
  }
  const regional = JSON.parse(fs.readFileSync(new URL('../../dev/sarvam-samples/samples.json', import.meta.url), 'utf8'));
  return locales.flatMap(locale => {
  const manifest = JSON.parse(fs.readFileSync(new URL(`../../public/audio/${locale}/manifest.json`, import.meta.url), 'utf8'));
  return ['instruction', 'question', 'mismatch'].map(kind => {
    const source = kind === 'question'
      ? { text: manifest.find(row => row.id === 'sum-fraction-whole')?.text, intendedMeaning: regional.find(row => row.id === `${locale}-fraction`)?.intendedMeaning }
      : regional.find(row => row.id === `${locale}-${kind}`);
    if (!source?.text || /\?{2}|\uFFFD/.test(source.text) || source.text.length > 5000) throw new Error('Invalid sample transcript');
    return {
      id: `elevenlabs-${locale}-${kind}`, provider: 'ElevenLabs', locale, language: languages[locale], kind,
      text: source.text, intendedMeaning: source.intendedMeaning,
      source: kind === 'question' ? `public/audio/${locale}/manifest.json#sum-fraction-whole` : `dev/sarvam-samples/samples.json#${locale}-${kind}`,
      model: config.model, speaker: config.voiceIds[locale], outputFormat: config.outputFormat,
      textReview: 'pending', pronunciationReview: 'pending', listeningReview: 'pending', reviewer: null,
    };
  });
  });
}
