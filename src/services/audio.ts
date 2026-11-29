import { copy } from "../content/ui.en";
import { en } from "../content/en";
import manifest from "../../public/audio/en-IN/manifest.json";
import kannada from "../../public/audio/kn-IN/manifest.json";
import kannadaElevenLabs from "../../public/audio/kn-IN/elevenlabs-manifest.json";
import tamil from "../../public/audio/ta-IN/manifest.json";
import telugu from "../../public/audio/te-IN/manifest.json";
import malayalam from "../../public/audio/ml-IN/manifest.json";
import { getPack, type Locale } from "../content/locales";
import { approvedVoiceRecording, type VoiceChoice } from './voice';
import { audioAssetPresent } from './audio-assets';

export type Clip = { url: string; seconds: number; interrupted: boolean };
export type CaptureStatus =
  | "idle"
  | "requesting"
  | "recording"
  | "finalizing"
  | "review"
  | "error";
export type CaptureUpdate = {
  status: CaptureStatus;
  error?: string;
  clip?: Clip;
};
let narration: HTMLAudioElement | undefined;
let narrationGeneration = 0;
let narrationStatus: ((message: string) => void) | undefined;
let loadingTimer: ReturnType<typeof setTimeout> | undefined;
let captureOwner: Capture | undefined;
export const playbackAllowed = () => !captureOwner;
export const interruptCapture = () => captureOwner?.interrupt();
export function stopPlayback(except?: HTMLMediaElement) {
  narrationGeneration++;
  clearTimeout(loadingTimer);
  narrationStatus?.("");
  narrationStatus = undefined;
  if (narration) {
    narration.pause();
    narration.removeAttribute("src");
    narration.load();
    narration = undefined;
  }
  document.querySelectorAll<HTMLMediaElement>("audio").forEach((audio) => {
    if (audio !== except) audio.pause();
  });
  window.speechSynthesis?.cancel();
}
export function releaseClip(clip?: Clip) {
  if (clip) URL.revokeObjectURL(clip.url);
}

// Owns every stream, including one delivered after a cancelled permission request.
export class Capture {
  private generation = 0;
  private recorder?: MediaRecorder;
  private stream?: MediaStream;
  private timeout?: ReturnType<typeof setTimeout>;
  private startTime = 0;
  private interrupted = false;
  private chunks: Blob[] = [];
  constructor(
    private update: (update: CaptureUpdate) => void,
    private locale: Locale = "en-IN",
  ) {}
  setLocale(locale: Locale) {
    this.locale = locale;
  }
  async start() {
    const { en } = getPack(this.locale);
    this.cancel();
    captureOwner?.cancel();
    captureOwner = this;
    stopPlayback();
    const generation = this.generation;
    this.update({ status: "requesting" });
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      this.fail(en.microphone.unsupported);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (generation !== this.generation) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.stream = stream;
      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/mp4",
        "audio/webm",
      ].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined,
      );
      this.recorder = recorder;
      this.startTime = Date.now();
      this.interrupted = false;
      this.chunks = [];
      recorder.ondataavailable = (event) => {
        if (generation === this.generation && event.data.size)
          this.chunks.push(event.data);
      };
      recorder.onerror = () => {
        if (generation === this.generation) this.fail(en.microphone.other);
      };
      recorder.onstop = () => {
        if (generation !== this.generation) return;
        const blob = new Blob(this.chunks, {
          type: recorder.mimeType || "audio/webm",
        });
        const seconds = Math.max(0.1, (Date.now() - this.startTime) / 1000);
        this.releaseHardware();
        this.chunks = [];
        if (!blob.size)
          this.update({ status: "error", error: en.microphone.empty });
        else
          this.update({
            status: "review",
            clip: {
              url: URL.createObjectURL(blob),
              seconds,
              interrupted: this.interrupted,
            },
          });
      };
      stream.getTracks().forEach((track) => {
        track.onended = () => this.stop(true);
      });
      recorder.start(500);
      this.timeout = setTimeout(() => this.stop(), 120_000);
      this.update({ status: "recording" });
    } catch (error) {
      if (generation !== this.generation) return;
      const name =
        error && typeof error === "object" && "name" in error
          ? String(error.name)
          : "";
      this.fail(
        en.microphone[name as keyof typeof en.microphone] ||
          en.microphone.other,
      );
    }
  }
  stop(interrupted = false) {
    if (this.recorder?.state === "recording") {
      this.interrupted = interrupted;
      this.update({ status: "finalizing" });
      clearTimeout(this.timeout);
      this.recorder.stop();
      this.stream?.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });
    }
  }
  private releaseHardware() {
    if (captureOwner === this) captureOwner = undefined;
    clearTimeout(this.timeout);
    this.stream?.getTracks().forEach((track) => {
      track.onended = null;
      track.stop();
    });
    this.stream = undefined;
    if (this.recorder) {
      this.recorder.ondataavailable = null;
      this.recorder.onerror = null;
      this.recorder.onstop = null;
    }
    this.recorder = undefined;
  }
  private fail(error: string) {
    this.cancel();
    this.update({ status: "error", error });
  }
  cancel() {
    this.generation++;
    if (this.recorder) {
      this.recorder.ondataavailable = null;
      this.recorder.onstop = null;
      this.recorder.onerror = null;
      if (this.recorder.state !== "inactive") this.recorder.stop();
    }
    this.releaseHardware();
    this.chunks = [];
  }
  interrupt() {
    if (this.recorder?.state === "recording") this.stop(true);
    else if (captureOwner === this && !this.recorder)
      this.fail(getPack(this.locale).en.microphone.other);
  }
}

export const localVoiceAvailable = (locale: Locale) =>
  !!window.speechSynthesis
    ?.getVoices()
    .some(
      (voice) =>
        voice.localService &&
        voice.lang.toLowerCase().split(/[-_]/)[0] === locale.split("-")[0],
    );
export function speak(
  text: string,
  done: (message: string) => void,
  locale: Locale = "en-IN",
  voice: VoiceChoice = 'current',
): void {
  const { copy } = getPack(locale);
  if (!playbackAllowed()) {
    done(copy.blockedRecording);
    return;
  }
  stopPlayback();
  const generation = narrationGeneration;
  narrationStatus = done;
  const fail = () => {
    if (generation !== narrationGeneration) return;
    stopPlayback();
    done(copy.audioCouldNotPlayReadTheTextOrTry);
  };
  const loading = () => {
    if (generation !== narrationGeneration) return;
    done(copy.loadingEnglishAudio);
    clearTimeout(loadingTimer);
    loadingTimer = setTimeout(fail, 12_000);
  };
  const manifests = {
    "en-IN": manifest,
    "kn-IN": [...kannadaElevenLabs, ...kannada],
    "ta-IN": tamil,
    "te-IN": telugu,
    "ml-IN": malayalam,
  };
  const currentBundled = manifests[locale].find(
    (item) =>
      item.text === text && item.audioAvailability === "bundled-synthesized" &&
      audioAssetPresent(locale, 'file' in item && typeof item.file === 'string' ? item.file : `${item.id}.wav`),
  );
  const alternate = approvedVoiceRecording(text, locale, voice);
  const bundled = voice === 'current' ? currentBundled : alternate ?? (voice === 'male' && locale === 'kn-IN' ? currentBundled : undefined);
  if (bundled) {
    const audio = new Audio(
      `${import.meta.env.BASE_URL}audio/${locale}/${"file" in bundled ? bundled.file : `${bundled.id}.wav`}`,
    );
    narration = audio;
    audio.preload = "auto";
    loading();
    audio.onwaiting = loading;
    audio.onplaying = () => {
      if (generation === narrationGeneration) {
        clearTimeout(loadingTimer);
        done(copy.playingEnglishAudioUseStopAudioAtAnyTime);
      }
    };
    audio.onended = () => {
      if (generation === narrationGeneration) {
        narration = undefined;
        narrationStatus = undefined;
        clearTimeout(loadingTimer);
        done("");
      }
    };
    audio.onerror = fail;
    void audio.play().catch(fail);
    return;
  }
  if (voice !== 'current') {
    done(voice === 'female' ? copy.femaleMissing : copy.maleMissing);
    return;
  }
  const synthesis = window.speechSynthesis;
  const localVoice = synthesis
    ?.getVoices()
    .find(
      (voice) =>
        voice.localService &&
        voice.lang.toLowerCase().split(/[-_]/)[0] === locale.split("-")[0],
    );
  if (!synthesis || !localVoice) {
    done(copy.noLocalEnglishVoiceIsAvailableYetYouCan);
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = localVoice;
  utterance.lang = localVoice.lang;
  utterance.rate = 0.9;
  utterance.onstart = () => {
    if (generation !== narrationGeneration) return;
    clearTimeout(loadingTimer);
    done(copy.playingEnglishAudioUseStopAudioAtAnyTime);
  };
  utterance.onerror = (event) => {
    if (
      generation === narrationGeneration &&
      event.error !== "canceled" &&
      event.error !== "interrupted"
    )
      fail();
  };
  utterance.onend = () => {
    if (generation === narrationGeneration) stopPlayback();
  };
  loading();
  try {
    synthesis.speak(utterance);
  } catch {
    fail();
  }
}
