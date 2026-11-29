import { useContent } from "../app/LocaleContext";

import { useEffect, useRef, useState } from "react";
import { AudioPlayer } from "../components/AudioPlayer";
import { ExpressionView } from "../components/ExpressionView";
import { Listen } from "../app/AudioContext";
import { parseExpression, type Expr } from "../domain/expression";
import { describe } from "../content/describe";

import type { Clip } from "../services/audio";

type Props = {
  savedQuestion: string;
  original: Clip;
  replies: Clip[];
  draft: string;
  error: string;
  change: (text: string) => void;
  review: (start: number, end: number) => void;
  clarify: (question: string, start: number, end: number) => void;
  retry: () => void;
};
export function ScribeScreen({
  original,
  replies,
  draft,
  error,
  change,
  review,
  clarify,
  retry,
  savedQuestion,
}: Props) {
  const { copy, en, locale } = useContent();

  const [ask, setAsk] = useState(false),
    [question, setQuestion] = useState(savedQuestion);
  const errorRef = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  let preview: Expr | undefined;
  try {
    preview = parseExpression(draft, locale);
  } catch {
    /* Explicit Review reports validation. */
  }
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);
  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">{copy.aMomentToUnderstand}</span>
        <h1 tabIndex={-1}>{en.scribeTitle}</h1>
      </div>
      <div className="scribe-grid">
        <aside className="card">
          <h2>{copy.listenToYourStudent}</h2>
          <AudioPlayer clip={original} label={copy.studentsOriginalRecording} />
          {replies.map((clip, i) => (
            <AudioPlayer
              key={clip.url}
              clip={clip}
              label={copy.replyLabel(i + 1)}
            />
          ))}
          {replies.length < 3 ? (
            <button
              className="secondary"
              aria-expanded={ask}
              onClick={() => setAsk((value) => !value)}
            >
              {copy.askForClarification}
            </button>
          ) : (
            <>
              <p>{copy.youveUsedThreeRepliesKeepEditingOrStartA}</p>
              <button className="secondary" onClick={retry}>
                {copy.startAFreshAttempt}
              </button>
            </>
          )}
          {ask && (
            <form
              className="clarification-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (question.trim())
                  clarify(
                    question,
                    input.current?.selectionStart ?? 0,
                    input.current?.selectionEnd ?? 0,
                  );
              }}
            >
              <label htmlFor="question">
                {copy.whatWouldYouLikeTheStudentToClarify}
              </label>
              <textarea
                id="question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                required
                maxLength={300}
                autoFocus
              />
              <p className="small">
                {copy.yourEntryWillBeKeptWhileTheStudentRecords}
              </p>
              <button>{copy.passToStudent}</button>
            </form>
          )}
          <div className="quiet-tip">
            <strong>{copy.listenForTheBoundaries}</strong>
            <p>{copy.whichTermsBelongTogetherWhatIsAboveAndBelow}</p>
          </div>
        </aside>
        <section className="card">
          <h2>{copy.yourEntry}</h2>
          <p>{copy.enterOnlyWhatYouUnderstoodFromTheRecording}</p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              review(
                input.current?.selectionStart ?? 0,
                input.current?.selectionEnd ?? 0,
              );
            }}
          >
            {error && (
              <div
                className="error-summary"
                ref={errorRef}
                tabIndex={-1}
                role="alert"
              >
                <strong>{copy.checkYourEntry}</strong>
                <p>{error}</p>
                <a
                  href="#expression"
                  onClick={(event) => {
                    event.preventDefault();
                    input.current?.focus();
                  }}
                >
                  {copy.returnToExpression}
                </a>
              </div>
            )}
            <label htmlFor="expression">{copy.expression}</label>
            <textarea
              id="expression"
              ref={input}
              className="expression-input"
              value={draft}
              onChange={(event) => change(event.target.value)}
              aria-invalid={!!error}
              aria-describedby="expression-help"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={256}
            />
            <p id="expression-help" className="small">
              {copy.useNumbersXAndParenthesesPowersMustBeWhole}
            </p>
            <div className="entry-preview">
              <span className="eyebrow">{copy.whatYourEntryMeans}</span>
              {preview ? (
                <>
                  <ExpressionView expr={preview} />
                  <Listen text={describe(preview, locale)}>
                    {copy.listenToMyEntry}
                  </Listen>
                </>
              ) : (
                <p>
                  {draft.trim()
                    ? copy.finishYourEntryToSeeItsMeaningReviewWill
                    : copy.yourEntryIsEmptyListenThenEnterWhatYou}
                </p>
              )}
            </div>
            <button className="wide">{copy.reviewMyEntry}</button>
          </form>
        </section>
      </div>
    </>
  );
}
