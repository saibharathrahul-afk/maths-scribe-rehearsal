import { createContext, useContext, useState } from "react";
import { useContent } from './LocaleContext';
import { stopPlayback } from '../services/audio';
export const stoppedText = { 'en-IN': 'Stopped.', 'kn-IN': 'ನಿಲ್ಲಿಸಲಾಗಿದೆ.', 'ta-IN': 'நிறுத்தப்பட்டது.', 'te-IN': 'ఆపబడింది.', 'ml-IN': 'നിർത്തി.' };
export type AudioContextValue = {
  say: (text: string, report?: (message: string) => void) => void;
  blocked: boolean;
};
export const AudioContext = createContext<AudioContextValue>({
  say: () => {},
  blocked: false,
});
export const useAudio = () => useContext(AudioContext);
export function Listen({
  text,
  children,
}: {
  text: string;
  children: React.ReactNode;
}) {
  const { say, blocked } = useAudio();
  const { locale, copy } = useContent();
  const [message, setMessage] = useState('');
  return (
    <div className="listen-control">
    <button
      className="secondary listen-button"
      disabled={blocked}
      onClick={() => say(text, value => setMessage(value || stoppedText[locale]))}
    >
      <span aria-hidden="true">◖))</span> {children}
    </button>
    <button className="text-button" disabled={blocked} aria-label={`${copy.stopAudio} — ${copy.play}`} onClick={() => { stopPlayback(); setMessage(stoppedText[locale]); }}>{copy.stopAudio}</button>
    <p className="small playback-state" aria-live="polite" aria-atomic="true">{message}</p>
    </div>
  );
}
