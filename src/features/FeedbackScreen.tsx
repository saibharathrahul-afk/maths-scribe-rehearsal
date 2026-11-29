import { useContent } from "../app/LocaleContext";

import { Listen } from "../app/AudioContext";
import { ExpressionView } from "../components/ExpressionView";
import type { Comparison, Expr } from "../domain/expression";
import type { Exercise } from "../content/exercises";

import { feedbackText } from "../content/exercises";
export function FeedbackScreen({
  result,
  entry,
  retry,
  end,
  exercise,
  next,
}: {
  exercise: Exercise;
  next: () => void;
  result: Comparison;
  entry: Expr;
  retry: () => void;
  end: () => void;
}) {
  const { copy, en, locale } = useContent();

  const message = feedbackText(exercise, entry, result, locale);
  const matching = result.structure === "match";
  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">{copy.aMomentToLearnTogether}</span>
        <h1 tabIndex={-1}>
          {matching
            ? copy.youCapturedTheExpression
            : result.messageId === "grouping"
              ? copy.theExpressionsDifferInGrouping
              : copy.theWrittenStructureChanged}
        </h1>
      </div>
      <section className={`card result-card ${matching ? "matched" : ""}`}>
        <span className="result-symbol" aria-hidden="true">
          {matching ? "✓" : "≠"}
        </span>
        <span className="eyebrow">
          {matching ? copy.structureMatches : copy.whatChanged}
        </span>
        <p className="feedback-message">{message}</p>
        <Listen text={`${message} ${en.mathematics[result.mathematics]}`}>
          {copy.listenToFeedback}
        </Listen>
      </section>
      <div className="actions">
        <button onClick={retry}>{copy.tryTheSameExpressionAgain}</button>
        <button className="secondary" onClick={next}>
          {copy.nextExercise}
        </button>
        <button className="secondary" onClick={end}>
          {copy.endSession}
        </button>
      </div>
      <div className="comparison-grid">
        <section className="card">
          <h2>{copy.target}</h2>
          <ExpressionView expr={exercise.target} />
        </section>
        <section className="card">
          <h2>{copy.confirmedScribeEntry}</h2>
          <ExpressionView expr={entry} />
        </section>
      </div>
      <section className="relationship">
        <h2>{copy.mathematicalRelationship}</h2>
        <p>{en.mathematics[result.mathematics]}</p>
        {!matching && result.mathematics === "equivalent" && (
          <p>{copy.theValueIsTheSameButThisPracticeAsks}</p>
        )}
        {result.witness && (
          <details>
            <summary>{copy.exploreANumericalExample}</summary>
            <p>{result.witness}</p>
          </details>
        )}
      </section>
      <p className="privacy-note">
        {copy.aDifferenceIsAChanceToClarifyItDoesnt}
      </p>
    </>
  );
}
