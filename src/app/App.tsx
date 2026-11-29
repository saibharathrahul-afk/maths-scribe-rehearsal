import { useContent, LocaleContext } from "./LocaleContext";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { AudioContext, Listen } from "./AudioContext";
import { compareConfirmed, initial, reducer, type Action } from "./session";

import { StudentScreen, PrivateExplorer } from "../features/StudentScreen";
import { ScribeScreen } from "../features/ScribeScreen";
import { FeedbackScreen } from "../features/FeedbackScreen";
import { Recorder } from "../components/Recorder";
import { ExpressionView } from "../components/ExpressionView";
import { describe } from "../content/describe";
import {
  releaseClip,
  speak,
  stopPlayback,
  interruptCapture,
} from "../services/audio";
import { exercises } from "../content/exercises";
import { getPack, languages, type Locale } from "../content/locales";
import { localVoiceAvailable } from "../services/audio";
import { practiceGuide } from '../content/practice-guide';
import { loadAudioPreferences, saveAudioPreferences } from '../services/voice';
import { SaathiPanel } from '../components/SaathiPanel';
import { hasBundledPractice, practiceAudioNotice } from '../services/audio-assets';

export default function App() {
  const [session, dispatch] = useReducer(reducer, initial, state => ({ ...state, ...loadAudioPreferences(), voice: 'current' as const }));
  const locale = session.locale;
  const { copy, en } = getPack(locale);
  const [draftAccepted, setDraftAccepted] = useState(false);
  const [hasVoice, setHasVoice] = useState(false);
  useEffect(() => {
    document.documentElement.lang = locale;
    const update = () => setHasVoice(localVoiceAvailable(locale));
    update();
    window.speechSynthesis?.addEventListener?.("voiceschanged", update);
    return () =>
      window.speechSynthesis?.removeEventListener?.("voiceschanged", update);
  }, [locale]);
  const exercise = exercises[session.exerciseIndex];
  const [audioMode, setAudioMode] = useState("app");
  const [audioMessage, setAudioMessage] = useState("");
  useEffect(() => {
    stopPlayback();
    setAudioMessage('');
    saveAudioPreferences(locale, 'current');
  }, [locale]);
  const [recording, setRecording] = useState(false);
  const [ending, setEnding] = useState(false);
  const [reexplore, setReexplore] = useState(false);
  const main = useRef<HTMLElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    endButton = useRef<HTMLButtonElement>(null);
  const latest = useRef(session);
  latest.current = session;
  const editFocus = useRef(false);
  const selection = useRef<[number, number]>([0, 0]);
  const endTrigger = useRef<HTMLElement | null>(null);
  function openEnding() {
    endTrigger.current = document.activeElement as HTMLElement;
    stopPlayback();
    interruptCapture();
    setEnding(true);
  }
  function closeEnding() {
    dialog.current?.close();
    setEnding(false);
    endTrigger.current?.focus();
  }
  const send = useCallback((action: Action) => {
    if (action.type !== "draft") {
      stopPlayback();
      setAudioMessage("");
    }
    dispatch(action);
  }, []);
  const activeChanged = useCallback((active: boolean) => {
    setRecording(active);
    if (active) setAudioMessage("");
  }, []);
  function clearClips() {
    releaseClip(latest.current.original);
    latest.current.replies.forEach(releaseClip);
  }
  function retry() {
    clearClips();
    send({ type: "retry" });
  }
  function end() {
    clearClips();
    send({ type: "end" });
    setEnding(false);
  }
  useEffect(() => {
    stopPlayback();
    setAudioMessage("");
    setReexplore(false);
    if (session.stage === "scribe" && editFocus.current) {
      const field =
        main.current?.querySelector<HTMLTextAreaElement>("#expression");
      field?.focus();
      field?.setSelectionRange(...selection.current);
      editFocus.current = false;
    } else main.current?.querySelector<HTMLElement>("h1")?.focus();
  }, [session.stage]);
  useEffect(() => {
    if (session.stage !== "comparing" || !session.confirmed) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        dispatch({
          type: "result",
          result: compareConfirmed(
            session.confirmed!,
            session.exerciseIndex,
            locale,
          ),
        });
      } catch {
        dispatch({ type: "comparisonFailed" });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [session.stage, session.confirmed, session.exerciseIndex, locale]);
  useEffect(() => {
    const hidden = () => {
      if (document.hidden) {
        stopPlayback();
        setAudioMessage("");
      }
    };
    const unload = () => {
      stopPlayback();
      clearClips();
    };
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", unload);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", unload);
      stopPlayback();
      clearClips();
    };
  }, []);
  useEffect(() => {
    if (ending) dialog.current?.showModal();
  }, [ending]);
  const say = (text: string, report?: (message: string) => void) => {
    if (!recording && audioMode === "app") speak(text, message => { setAudioMessage(message); report?.(message); }, locale);
  };
  const scribe = [
    "scribe",
    "confirmation",
    "comparing",
    "comparisonError",
  ].includes(session.stage);
  const role =
    session.stage === "language"
      ? copy.welcome
      : session.stage === "feedback"
        ? copy.together
        : scribe
          ? copy.scribe
          : [
                "handoff",
                "clarificationHandoff",
                "clarificationReturn",
                "retry",
              ].includes(session.stage)
            ? copy.handoff
            : copy.student;
  const progress =
    session.stage === "feedback"
      ? 3
      : scribe || session.stage.startsWith("clarification")
        ? 2
        : session.stage === "handoff" || recording
          ? 1
          : 0;
  return (
    <LocaleContext.Provider value={locale}>
      <AudioContext.Provider
        value={{ say, blocked: recording || audioMode === "reader" }}
      >
        <a className="skip-link" href="#main">
          {copy.skipToPractice}
        </a>
        <header className="site-header">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              {copy.m}
              <span>∿</span>
            </span>
            <div>
              <span className="brand-name">{copy.mathsScribe}</span>
              <span className="brand-caption">{copy.rEHEARSAL}</span>
            </div>
          </div>
          <div className="header-tools">
            <SaathiPanel scope={`${session.stage}:${session.attempt}:${locale}`} stage={session.stage} recording={recording} />
            <span className="language-label">
              {copy.english}
              <span className="small">{copy.available}</span>
            </span>
            <button
              className="text-button"
              disabled={recording}
              onClick={() => {
                stopPlayback();
                setAudioMessage("");
              }}
            >
              {copy.stopAudio}
            </button>
            {session.stage !== "language" && (
              <button
                className="text-button"
                ref={endButton}
                onClick={openEnding}
              >
                {copy.endSession}
              </button>
            )}
          </div>
        </header>
        <div className="workspace">
          <div className="session-bar">
            <span className="role-label">
              {role}
              {session.stage !== "language" && copy.round(session.attempt)}
            </span>
            {session.stage !== "language" && <div className="audio-preferences">
              <label className="audio-mode">
                {copy.languageLabel}
                <select value={locale} disabled={recording} onChange={event => { setDraftAccepted(false); send({ type: 'locale', locale: event.target.value as Locale }); }}>
                  {languages.map(language => <option key={language.locale} value={language.locale}>{language.native}</option>)}
                </select>
              </label>
            </div>}
            <label className="audio-mode">
              {copy.audioMode}
              <select
                aria-label={copy.audioMode}
                value={audioMode}
                disabled={recording}
                onChange={(event) => {
                  stopPlayback();
                  setAudioMessage("");
                  setAudioMode(event.target.value);
                }}
              >
                <option value="app">{copy.appAudio}</option>
                <option value="reader">{copy.screenReaderFirst}</option>
              </select>
            </label>
          </div>
          {(
            <nav aria-label={copy.practiceProgress}>
              <ol className="progress">
                {[copy.explore, copy.record, copy.scribe, copy.feedback].map(
                  (label, index) => (
                    <li
                      key={label}
                      aria-current={session.stage !== "language" && index === progress ? "step" : undefined}
                    >
                      <span aria-hidden="true">
                        {index < progress ? "✓" : index + 1}
                      </span>
                      {label}
                    </li>
                  ),
                )}
              </ol>
            </nav>
          )}
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className={audioMessage || audioMode === "reader" ? "audio-status audio-notice" : "sr-only"}
          >
            {audioMode === "reader" ? copy.readerAudioHint : audioMessage}
          </div>
          <main id="main" ref={main} tabIndex={-1}>
            <div className={session.stage === 'language' ? 'welcome-layout' : undefined}>
            {session.stage === 'language' && <section className="welcome-introduction" aria-label="About practice">
              <h2 lang="en">A little practice.<br/>A clearer understanding.</h2>
              <div className="role-illustrations" aria-label="Student and human scribe">
                <figure><img src="/images/student-speaking.svg" alt="Male blind student speaking, with glasses and a white cane" width="240" height="230"/><figcaption>Student · describe</figcaption></figure>
                <figure><img src="/images/scribe-writing.svg" alt="Female human scribe writing the student's description" width="240" height="230"/><figcaption>Scribe · listen and write</figcaption></figure>
              </div>
              <p lang="en">The student describes an expression privately, and a human scribe listens, writes and checks it together.</p>
                        <details className="practice-help" onToggle={() => stopPlayback()}>
              <summary>{({ 'en-IN': 'How to practise', 'kn-IN': 'ಅಭ್ಯಾಸ ಮಾಡುವುದು ಹೇಗೆ', 'ta-IN': 'பயிற்சி செய்வது எப்படி', 'te-IN': 'ఎలా అభ్యాసం చేయాలి', 'ml-IN': 'എങ്ങനെ പരിശീലിക്കാം' })[locale]}</summary>
              <ol>
                {practiceGuide[locale].map((step, index) => <li key={index}><p>{step}</p><Listen text={step}>{copy.play} {index + 1}</Listen></li>)}
              </ol>
              <p className="small" lang={hasBundledPractice(locale) ? locale : 'en'}>{hasBundledPractice(locale) ? (hasVoice ? copy.voiceAvailable : copy.voiceUnavailable) : practiceAudioNotice(locale)}</p>
            </details>
</section>}
            {session.stage !== 'language' && <>
            <details className="practice-help" onToggle={() => stopPlayback()}>
              <summary>{({ 'en-IN': 'How to practise', 'kn-IN': 'ಅಭ್ಯಾಸ ಮಾಡುವುದು ಹೇಗೆ', 'ta-IN': 'பயிற்சி செய்வது எப்படி', 'te-IN': 'ఎలా అభ్యాసం చేయాలి', 'ml-IN': 'എങ്ങനെ പരിശീലിക്കാം' })[locale]}</summary>
              <ol>
                {practiceGuide[locale].map((step, index) => <li key={index}><p>{step}</p><Listen text={step}>{copy.play} {index + 1}</Listen></li>)}
              </ol>
              <p className="small" lang={hasBundledPractice(locale) ? locale : 'en'}>{hasBundledPractice(locale) ? (hasVoice ? copy.voiceAvailable : copy.voiceUnavailable) : practiceAudioNotice(locale)}</p>
            </details>
            <p className="step-guidance">{session.stage === 'student' || session.stage === 'retry' ? en.studentBody : session.stage === 'scribe' ? en.scribeBody : session.stage === 'confirmation' ? copy.confirmingWillRevealTheTargetAndFeedbackToBoth : session.stage === 'feedback' ? copy.listenToTheExplanationThenTryAgainTogether : ''}</p>
            </>}
            {session.stage === "language" && (
              <>
                <section className="card welcome-card language-picker" aria-labelledby="language-heading">
                  <h1 id="language-heading" tabIndex={-1} lang="en">Which language feels comfortable?</h1>
                  <fieldset>
                    <legend className="sr-only">{copy.practiceLanguage}</legend>
                    <div className="language-list">
                      {languages.map(language => <div className="language-tile" data-selected={language.locale === locale} key={language.locale}><label className={`language-option ${language.locale === locale ? 'available' : 'planned'}`}>
                        <input type="radio" name="language" checked={language.locale === locale} onChange={() => { setDraftAccepted(false); send({type:'locale',locale:language.locale}); }} />
                        <span className="language-names" id={`name-${language.locale}`}><span lang={language.locale}>{language.native}</span><span lang="en" className="language-english">{language.name}</span></span>
                        <span className="language-check" aria-hidden="true">{language.locale === locale ? '✓' : ''}</span>
                      </label><button type="button" className="sample-button secondary" disabled={recording || audioMode === 'reader'} aria-label={language.locale === locale ? 'Hear sample' : `Hear ${language.name} sample`} aria-describedby={`name-${language.locale}`} onClick={()=>speak(getPack(language.locale).copy.explorePrivatelyDescribeYourExpressionThenPassTheDevice,setAudioMessage,language.locale)}><span aria-hidden="true">◖))</span><span lang="en">Sample</span></button></div>)}
                    </div>
                  </fieldset>
                  {(!hasBundledPractice(locale) || !hasVoice) && <p className="small" role="status" lang="en">{hasBundledPractice(locale) ? 'Practice clips are available. Other readbacks need a local voice for this language.' : practiceAudioNotice(locale)}</p>}
                  <details className="language-details">
                    <summary lang="en">Language details</summary>
                    <section className="language-status" aria-label={copy.practiceLanguage}>
                      <p>{copy.textStatus}</p><p lang={hasBundledPractice(locale) ? locale : 'en'}>{hasBundledPractice(locale) ? (locale === 'en-IN' ? copy.audioStatus : copy.regionalAudioStatus) : practiceAudioNotice(locale)}</p>
                      <p>{hasVoice ? copy.voiceAvailable : hasBundledPractice(locale) ? copy.voiceUnavailable : ''}</p><p>{copy.pronunciationStatus}</p><p>{copy.draftWarning}</p>
                    </section>
                  </details>
                  {locale !== 'en-IN' && <div className="language-acknowledgement"><label><input type="checkbox" checked={draftAccepted} onChange={event => setDraftAccepted(event.target.checked)} /> {copy.reviewAcknowledgement}</label>
                    {!draftAccepted && <p className="small" lang="en">Acknowledge the pending language review to continue.</p>}
                  </div>}
                  <label htmlFor="exercise-choice">{copy.exerciseChoice}</label>
                  <select
                    id="exercise-choice"
                    value={session.exerciseIndex}
                    onChange={(event) =>
                      send({
                        type: "exercise",
                        index: Number(event.target.value),
                      })
                    }
                  >
                    {exercises.map((item, index) => (
                      <option key={item.id} value={index}>
                        {copy.exerciseOption(item.number)}
                      </option>
                    ))}
                  </select>
                  <div className="actions language-continue">
                    <button disabled={locale !== 'en-IN' && !draftAccepted} onClick={() => send({type:'begin'})} lang="en">Continue in {languages.find(language => language.locale === locale)!.name}</button>
                  </div>
                </section>
                <p className="privacy-note">
                  {copy.noKeysNoAccountYourRecordingsStayInThis}
                </p>
              </>
            )}
            </div>
            {session.stage === "student" && (
              <StudentScreen
                exercise={exercise}
                key={session.attempt}
                accept={(clip) => send({ type: "original", clip })}
                activeChanged={activeChanged}
              />
            )}
            {session.stage === "handoff" && (
              <Neutral
                title={copy.yourRecordingIsReady}
                body={copy.passTheDeviceToYourScribeThePrivateExpression}
                action={copy.iAmTheScribe}
                onClick={() => send({ type: "scribe" })}
              />
            )}
            {session.stage === "scribe" && session.original && (
              <ScribeScreen
                savedQuestion={session.question}
                original={session.original}
                replies={session.replies}
                draft={session.draft}
                error={session.error}
                change={(value) => send({ type: "draft", value })}
                review={(start, end) => {
                  selection.current = [start, end];
                  send({ type: "review" });
                }}
                clarify={(question, start, end) => {
                  selection.current = [start, end];
                  editFocus.current = true;
                  send({ type: "clarify", question });
                }}
                retry={retry}
              />
            )}
            {session.stage === "clarificationHandoff" && (
              <Neutral
                title={copy.passBackToTheStudent}
                body={copy.yourEntryAndOriginalRecordingAreKeptLetThe}
                action={copy.iAmTheStudent}
                onClick={() => send({ type: "studentReplyReady" })}
              />
            )}
            {session.stage === "clarification" && (
              <>
                <div className="page-intro">
                  <span className="eyebrow">{copy.aMomentToClarify}</span>
                  <h1 tabIndex={-1}>{copy.yourScribeHasAQuestion}</h1>
                  <p>{session.question}</p>
                  <Listen text={session.question}>
                    {copy.play} — {copy.listenToTheQuestion}
                  </Listen>
                </div>
                <button
                  className="secondary"
                  disabled={recording}
                  aria-expanded={reexplore}
                  onClick={() => {
                    stopPlayback();
                    setReexplore((value) => !value);
                  }}
                >
                  {copy.explorePrivatelyAgain}
                </button>
                {reexplore && <PrivateExplorer exercise={exercise} />}
                <Recorder
                  reply
                  accept={(clip) => send({ type: "reply", clip })}
                  activeChanged={activeChanged}
                />
                <button
                  className="text-button"
                  disabled={recording}
                  onClick={() => send({ type: "returnScribe" })}
                >
                  {copy.returnWithoutAReply}
                </button>
              </>
            )}
            {session.stage === "clarificationReturn" && (
              <Neutral
                title={copy.passBackToYourScribe}
                body={copy.yourOriginalRecordingAndTheScribesEntryAreReady}
                action={copy.iAmTheScribe}
                onClick={() => send({ type: "returnScribe" })}
              />
            )}
            {["confirmation", "comparing", "comparisonError"].includes(
              session.stage,
            ) &&
              session.confirmed && (
                <>
                  <div className="page-intro">
                    <span className="eyebrow">{copy.oneLastListen}</span>
                    <h1 tabIndex={-1}>{copy.isThisTheExpressionYouIntended}</h1>
                    <p>{copy.reviewTheMeaningOfYourEntryBeforeComparing}</p>
                  </div>
                  <section className="card">
                    <h2>{copy.yourConfirmedPreview}</h2>
                    <ExpressionView expr={session.confirmed} />
                    <Listen text={describe(session.confirmed, locale)}>
                      {copy.listenToMyEntry}
                    </Listen>
                    <p>{copy.confirmingWillRevealTheTargetAndFeedbackToBoth}</p>
                    {session.stage === "comparisonError" && (
                      <p role="alert" className="error-text">
                        {copy.weCouldntFinishTheCheckTryAgainOrEdit}
                      </p>
                    )}
                    <div className="actions">
                      <button
                        disabled={session.stage === "comparing"}
                        onClick={() => send({ type: "compare" })}
                      >
                        {session.stage === "comparing"
                          ? copy.checkingTheExpression
                          : copy.confirmAndCompare}
                      </button>
                      <button
                        className="secondary"
                        disabled={session.stage === "comparing"}
                        onClick={() => {
                          editFocus.current = true;
                          send({ type: "edit" });
                        }}
                      >
                        {copy.editEntry}
                      </button>
                    </div>
                  </section>
                </>
              )}
            {session.stage === "feedback" &&
              session.result &&
              session.confirmed && (
                <FeedbackScreen
                  exercise={exercise}
                  next={() => {
                    clearClips();
                    send({ type: "next" });
                  }}
                  result={session.result}
                  entry={session.confirmed}
                  retry={retry}
                  end={openEnding}
                />
              )}
            {session.stage === "retry" && (
              <Neutral
                title={copy.aFreshStartTogether}
                body={copy.passBackToTheStudentThePreviousEntryAnd}
                action={copy.imReadyToExplorePrivately}
                onClick={() => send({ type: "studentReady" })}
              />
            )}
          </main>
          <footer>
            {copy.mathsScribeRehearsal}
            <span>{copy.madeForPracticeAtYourPace}</span>
          </footer>
        </div>
        {ending && (
          <dialog
            ref={dialog}
            aria-labelledby="end-title"
            onCancel={(event) => {
              event.preventDefault();
              closeEnding();
            }}
          >
            <h2 id="end-title">{copy.endThisPracticeSession}</h2>
            <p>{copy.yourRecordingRepliesAndEntryWillBeCleared}</p>
            <div className="actions">
              <button autoFocus className="secondary" onClick={closeEnding}>
                {copy.keepPractising}
              </button>
              <button onClick={end}>{copy.clearAndEndSession}</button>
            </div>
          </dialog>
        )}
      </AudioContext.Provider>
    </LocaleContext.Provider>
  );
}
function Neutral({
  title,
  body,
  action,
  onClick,
}: {
  title: string;
  body: string;
  action: string;
  onClick: () => void;
}) {
  const { copy } = useContent();
  return (
    <section className="card neutral">
      <span className="handoff-symbol" aria-hidden="true">
        ◇
      </span>
      <span className="eyebrow">{copy.aMomentToSwitch}</span>
      <h1 tabIndex={-1}>{title}</h1>
      <p>{body}</p>
      <button onClick={onClick}>{action}</button>
    </section>
  );
}
