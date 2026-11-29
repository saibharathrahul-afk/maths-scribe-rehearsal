import { copy } from "./ui.en";
import { en } from "./en";
import { expressionCopy } from "./expression.en";
import { regionalUi } from "./regional-ui";
import { mainText, mathText, microphoneText, errorText } from "./regional-main";
import type { Locale } from "./locale-types";
import { hasBundledPractice } from '../services/audio-assets';
export type { Locale } from "./locale-types";
export const localeOrder: Locale[] = [
  "en-IN",
  "kn-IN",
  "ta-IN",
  "te-IN",
  "ml-IN",
];
export const languages = [
  { name: "English", native: "English", locale: "en-IN" },
  { name: "Kannada", native: "ಕನ್ನಡ", locale: "kn-IN" },
  { name: "Tamil", native: "தமிழ்", locale: "ta-IN" },
  { name: "Telugu", native: "తెలుగు", locale: "te-IN" },
  { name: "Malayalam", native: "മലയാളം", locale: "ml-IN" },
] as const;
export const localeIndex = (locale: Locale) => localeOrder.indexOf(locale) - 1;
function column<T extends Record<string, string[]>>(
  table: T,
  index: number,
): { [K in keyof T]: string } {
  return Object.fromEntries(
    Object.entries(table).map(([key, values]) => [key, values[index]]),
  ) as { [K in keyof T]: string };
}
function regionalPack(index: number) {
  return {
    copy: {
      ...copy,
      ...column(regionalUi, index),
      round: (n: number) =>
        [` · ಸುತ್ತು ${n}`, ` · சுற்று ${n}`, ` · రౌండ్ ${n}`, ` · റൗണ്ട് ${n}`][
          index
        ],
      replyLabel: (n: number) =>
        [
          `ಸ್ಪಷ್ಟೀಕರಣದ ಉತ್ತರ ${n}`,
          `விளக்கப் பதில் ${n}`,
          `స్పష్టీకరణ సమాధానం ${n}`,
          `വ്യക്തീകരണ മറുപടി ${n}`,
        ][index],
      recordedSeconds: (n: number) =>
        [
          `${n} ಸೆಕೆಂಡ್ ರೆಕಾರ್ಡ್ ಆಗಿದೆ`,
          `${n} வினாடிகள் பதிவாகின`,
          `${n} సెకన్లు రికార్డ్ అయ్యాయి`,
          `${n} സെക്കൻഡ് റെക്കോർഡ് ചെയ്തു`,
        ][index],
      exerciseOption: (n: number) =>
        [
          `ಪ್ರಶ್ನೆ ${n} / 10`,
          `கணக்கு ${n} / 10`,
          `వ్యక్తీకరణ ${n} / 10`,
          `പ്രശ്നം ${n} / 10`,
        ][index],
    },
    en: {
      ...column(mainText, index),
      mathematics: column(mathText, index),
      microphone: column(microphoneText, index),
    },
    errors: {
      ...column(errorText, index),
      expected: (token?: string) =>
        token
          ? [
              `“${token}” ಬದಲು ಸಂಖ್ಯೆ, x ಅಥವಾ ಗುಂಪು ಬೇಕು.`,
              `“${token}” என்பதற்குப் பதில் எண், x அல்லது தொகுதி தேவை.`,
              `“${token}” బదులు సంఖ్య, x లేదా సమూహం కావాలి.`,
              `“${token}” എന്നതിന് പകരം സംഖ്യയോ x-ഓ ഗ്രൂപ്പോ വേണം.`,
            ][index]
          : [
              "ಸಂಖ್ಯೆ, x ಅಥವಾ ಗುಂಪಿನಿಂದ ಅಭಿವ್ಯಕ್ತಿ ಮುಗಿಸಿ.",
              "எண், x அல்லது தொகுதியுடன் கோவையை முடிக்கவும்.",
              "సంఖ్య, x లేదా సమూహంతో వ్యక్తీకరణ పూర్తి చేయండి.",
              "സംഖ്യയോ x-ഓ ഗ്രൂപ്പോ ഉപയോഗിച്ച് പദാവലി പൂർത്തിയാക്കുക.",
            ][index],
      unexpected: (token: string) =>
        [
          `ಅನಿರೀಕ್ಷಿತ “${token}”. ಸಂಖ್ಯೆಗಳು, x, +, -, /, ^ ಮತ್ತು ಆವರಣ ಮಾತ್ರ ಬಳಸಿ.`,
          `எதிர்பாராத “${token}”. எண்கள், x, +, -, /, ^, அடைப்புக்குறிகள் மட்டும் பயன்படுத்தவும்.`,
          `అనుకోని “${token}”. సంఖ్యలు, x, +, -, /, ^, కుండలీకరణాలు మాత్రమే వాడండి.`,
          `പ്രതീക്ഷിക്കാത്ത “${token}”. സംഖ്യകൾ, x, +, -, /, ^, ബ്രാക്കറ്റുകൾ മാത്രം ഉപയോഗിക്കുക.`,
        ][index],
      witness: (x: string, target: string, entry: string) =>
        [
          `x = ${x} ಇದ್ದಾಗ ಗುರಿ ${target}, ನಮೂದು ${entry}.`,
          `x = ${x} எனில் இலக்கு ${target}, உள்ளீடு ${entry}.`,
          `x = ${x} వద్ద లక్ష్యం ${target}, నమోదు ${entry}.`,
          `x = ${x} ആകുമ്പോൾ ലക്ഷ്യം ${target}, എൻട്രി ${entry}.`,
        ][index],
    },
  };
}
const packs = {
  "en-IN": { copy, en, errors: expressionCopy },
  "kn-IN": regionalPack(0),
  "ta-IN": regionalPack(1),
  "te-IN": regionalPack(2),
  "ml-IN": regionalPack(3),
};
export const getPack = (locale: Locale = "en-IN") => packs[locale];
export const reviewStatus = Object.fromEntries(
  localeOrder.map((locale) => [
    locale,
    {
      text: "draft-complete",
      textReview: "pending",
      audio: hasBundledPractice(locale) ? "bundled-synthetic-core; local-voice-for-other-text" : "partial-or-omitted-bundled-audio; device-voice-or-text",
      audioReview: "pending",
      pronunciationReview: "pending",
      reviewer: null,
    },
  ]),
) as Record<
  Locale,
  {
    text: string;
    textReview: string;
    audio: string;
    audioReview: string;
    pronunciationReview: string;
    reviewer: null;
  }
>;
export function differenceText(
  locale: Locale,
  path: string,
  target: string,
  entry: string,
) {
  const c = getPack(locale).copy;
  const localizedPath = path
    .replace("the whole expression", c.wholeExpression)
    .replaceAll("numerator", c.numerator)
    .replaceAll("denominator", c.denominator)
    .replaceAll("left term", c.leftTerm)
    .replaceAll("right term", c.rightTerm)
    .replaceAll("base", c.base)
    .replaceAll("exponent", c.exponent);
  const index = localeIndex(locale);
  return index < 0
    ? `At ${path}, the target has ${target}. Your entry has ${entry}.`
    : [
        `${localizedPath}: ಗುರಿಯಲ್ಲಿ ${target}. ನಿಮ್ಮ ನಮೂದಿನಲ್ಲಿ ${entry}.`,
        `${localizedPath}: இலக்கில் ${target}. உங்கள் உள்ளீட்டில் ${entry}.`,
        `${localizedPath}: లక్ష్యంలో ${target}. మీ నమోదులో ${entry}.`,
        `${localizedPath}: ലക്ഷ്യത്തിൽ ${target}. നിങ്ങളുടെ എൻട്രിയിൽ ${entry}.`,
      ][index];
}
