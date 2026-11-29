import { useContent } from "../app/LocaleContext";

import { useEffect, useRef, useState } from "react";
import { AudioPlayer } from "./AudioPlayer";
import {
  Capture,
  releaseClip,
  type CaptureUpdate,
  type Clip,
} from "../services/audio";
export function Recorder({
  reply = false,
  accept,
  activeChanged,
}: {
  reply?: boolean;
  accept: (clip: Clip) => void;
  activeChanged: (active: boolean) => void;
}) {
  const { copy, en, locale } = useContent();

  const [state, setState] = useState<CaptureUpdate>({ status: "idle" });
  const [elapsed, setElapsed] = useState(0);
  const clip = useRef<Clip | undefined>(undefined);
  const accepted = useRef(false);
  const stop = useRef<HTMLButtonElement>(null);
  const recordStart = useRef<HTMLButtonElement>(null);
  const previousStatus = useRef(state.status);
  const pendingCancel = useRef<HTMLButtonElement>(null);
  const review = useRef<HTMLHeadingElement>(null);
  const error = useRef<HTMLParagraphElement>(null);
  const capture = useRef<Capture | null>(null);
  if (!capture.current)
    capture.current = new Capture((update) => {
      clip.current = update.clip;
      setState(update);
    }, locale);
  useEffect(() => capture.current?.setLocale(locale), [locale]);
  const busy = ["requesting", "recording", "finalizing"].includes(state.status);
  useEffect(() => {
    const previous = previousStatus.current;
    previousStatus.current = state.status;
    if (state.status === "idle" && previous !== "idle")
      recordStart.current?.focus();
    activeChanged(busy);
    return () => activeChanged(false);
  }, [busy, activeChanged]);
  useEffect(() => {
    if (state.status === "requesting") pendingCancel.current?.focus();
    if (state.status === "recording") {
      stop.current?.focus();
      setElapsed(0);
      const timer = setInterval(() => setElapsed((value) => value + 1), 1000);
      return () => clearInterval(timer);
    }
    if (state.status === "review") review.current?.focus();
    if (state.status === "error") error.current?.focus();
  }, [state.status]);
  useEffect(() => {
    const interrupted = () => {
      if (document.hidden) capture.current?.interrupt();
    };
    const pageExit = () => capture.current?.cancel();
    document.addEventListener("visibilitychange", interrupted);
    window.addEventListener("pagehide", pageExit);
    return () => {
      document.removeEventListener("visibilitychange", interrupted);
      window.removeEventListener("pagehide", pageExit);
      capture.current?.cancel();
      if (!accepted.current) releaseClip(clip.current);
    };
  }, []);
  function restart() {
    releaseClip(clip.current);
    clip.current = undefined;
    setElapsed(0);
    void capture.current?.start();
  }
  function cancel() {
    capture.current?.cancel();
    releaseClip(clip.current);
    clip.current = undefined;
    setState({ status: "idle" });
  }
  return (
    <section
      className={`card recording-card ${state.status === "recording" ? "is-recording" : ""}`}
      aria-label={reply ? copy.clarificationRecording : copy.yourRecording}
      aria-busy={state.status === "finalizing"}
    >
      <div className="section-heading">
        <span className="step-icon" aria-hidden="true">
          ●
        </span>
        <h2>{reply ? copy.recordYourReply : copy.yourRecording}</h2>
      </div>
      {state.status === "idle" && (
        <>
          <p>
            {copy.noRecordingYet}
            {reply
              ? copy.answerYourScribesQuestionWhenYoureReady
              : copy.describeTheExpressionWhenYouFeelReady}
          </p>
          <button ref={recordStart} onClick={restart}>
            {copy.record2}
            {reply ? copy.myReply : copy.myDescription}
          </button>
        </>
      )}
      {state.status === "requesting" && (
        <>
          <p role="status">{copy.allowMicrophoneAccessInYourBrowserToStart}</p>
          <button ref={pendingCancel} className="secondary" onClick={cancel}>
            {copy.cancelMicrophoneRequest}
          </button>
        </>
      )}
      {state.status === "recording" && (
        <>
          <p role="status" className="recording-label">
            {copy.recording}
          </p>
          <p className="timer" aria-label={copy.recordedSeconds(elapsed)}>
            {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}
          </p>
          {elapsed >= 105 && (
            <p role="status">
              {copy.yourRecordingWillFinishAtTwoMinutesYouCan}
            </p>
          )}
          <div className="actions">
            <button ref={stop} onClick={() => capture.current?.stop()}>
              {copy.stopRecording}
            </button>
            <button className="secondary" onClick={cancel}>
              {copy.cancelRecording}
            </button>
          </div>
        </>
      )}
      {state.status === "finalizing" && (
        <p role="status">{copy.preparingYourRecording}</p>
      )}
      {state.status === "review" && state.clip && (
        <>
          <h3 ref={review} tabIndex={-1}>
            {copy.recordingReady}
          </h3>
          {state.clip.interrupted && (
            <p role="status">
              {copy.recordingWasInterruptedReviewItOrRecordAgain}
            </p>
          )}
          <AudioPlayer
            clip={state.clip}
            label={
              reply ? copy.yourClarificationReply : copy.yourOriginalRecording
            }
          />
          <div className="actions">
            <button
              onClick={() => {
                accepted.current = true;
                accept(state.clip!);
              }}
            >
              {reply ? copy.sendReplyBackToScribe : copy.readyForMyScribe}
            </button>
            <button className="secondary" onClick={restart}>
              {copy.deleteAndRecordAgain}
            </button>
          </div>
        </>
      )}
      {state.status === "error" && (
        <>
          <p ref={error} tabIndex={-1} role="alert" className="error-text">
            {state.error}
          </p>
          <button onClick={restart}>{copy.tryMicrophoneAgain}</button>
        </>
      )}
    </section>
  );
}
