import { useContent } from "../app/LocaleContext";

import { useState } from "react";
import { stopPlayback, playbackAllowed, type Clip } from "../services/audio";
import { stoppedText } from '../app/AudioContext';
export function AudioPlayer({ clip, label }: { clip: Clip; label: string }) {
  const { copy, en, locale } = useContent();

  const [error, setError] = useState(false);
  const [status, setStatus] = useState('');
  return (
    <div className="audio-player">
      <span className="eyebrow">{label}</span>
      <audio
        controls
        preload="metadata"
        src={clip.url}
        aria-label={label}
        onPlay={(event) => {
          if (!playbackAllowed()) {
            event.currentTarget.pause();
            return;
          }
          stopPlayback(event.currentTarget);
          setError(false);
        }}
        onWaiting={() => setStatus(copy.loadingEnglishAudio)}
        onPlaying={() => setStatus(copy.playingEnglishAudioUseStopAudioAtAnyTime)}
        onPause={() => setStatus(stoppedText[locale])}
        onEnded={() => setStatus(stoppedText[locale])}
        onError={() => setError(true)}
      />
      <p className="small playback-state" aria-live="polite" aria-atomic="true">{error ? copy.thisRecordingCouldNotPlayTryReplayingItOr : status}</p>
      <p className="small">
        {Math.ceil(clip.seconds)}
        {copy.secondsStaysOnThisDevice}
      </p>
      {error && (
        <p role="alert" className="error-text">
          {copy.thisRecordingCouldNotPlayTryReplayingItOr}
        </p>
      )}
    </div>
  );
}
