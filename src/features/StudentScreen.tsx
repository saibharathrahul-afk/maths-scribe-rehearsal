import { useContent } from "../app/LocaleContext";

import { useEffect, useRef, useState } from "react";
import { Listen } from "../app/AudioContext";
import { Recorder } from "../components/Recorder";
import { ExpressionView } from "../components/ExpressionView";
import { strip } from "../domain/expression";
import { describe } from "../content/describe";
import type { Exercise } from "../content/exercises";

import { stopPlayback, type Clip } from "../services/audio";

export function PrivateExplorer({ exercise }: { exercise: Exercise }) {
  const { copy, en, locale } = useContent();

  const target = exercise.target;
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [part, setPart] = useState(0);
  const firstPart = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (ready) firstPart.current?.focus();
  }, [ready]);
  const e = strip(target);
  const parts =
    e.kind === "fraction"
      ? [
          { name: copy.wholeExpression, expr: target },
          { name: copy.numerator, expr: e.numerator },
          { name: copy.denominator, expr: e.denominator },
        ]
      : e.kind === "power"
        ? [
            { name: copy.wholeExpression, expr: target },
            { name: copy.base, expr: e.base },
            { name: copy.exponent, expr: e.exponent },
          ]
        : e.kind === "add" || e.kind === "subtract"
          ? [
              { name: copy.wholeExpression, expr: target },
              { name: copy.leftTerm, expr: e.left },
              { name: copy.rightTerm, expr: e.right },
            ]
          : [{ name: copy.wholeExpression, expr: target }];
  return (
    <section
      className="card explorer"
      aria-label={copy.privateExpressionExplorer}
    >
      <div className="section-heading">
        <span className="step-icon" aria-hidden="true">
          ◇
        </span>
        <h2>{copy.explorePrivately}</h2>
        <span className="pill">{copy.studentOnly}</span>
      </div>
      {!ready ? (
        <>
          <p>{copy.useHeadphonesBeforeListeningToYourPracticeExpressionThe}</p>
          <button className="secondary" onClick={() => setReady(true)}>
            {copy.imReadyForPrivateListening}
          </button>
        </>
      ) : (
        <>
          <p className="small">{copy.listenToTheWholeExpressionOrTakeItOne}</p>
          <div className="parts" aria-label={copy.expressionParts}>
            {parts.map((item, index) => (
              <button
                key={item.name}
                ref={index === 0 ? firstPart : undefined}
                className={part === index ? "part selected" : "part"}
                aria-pressed={part === index}
                onClick={() => { stopPlayback(); setPart(index); }}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div className="exploration-reading">
          {visible && <ExpressionView expr={target} description={false} />}
          <div
            className="private-reading"
            aria-live="polite"
            aria-atomic="true"
          >
            <span className="eyebrow">{parts[part].name}</span>
            <p>{describe(parts[part].expr, locale)}.</p>
          </div>
          </div>
          <div className="actions">
            <Listen text={describe(parts[part].expr, locale)}>
              {copy.play}{" "}
              {parts[part].name.toLowerCase()}
            </Listen>
            <button className="secondary" aria-label={`${copy.stopAudio} — ${copy.privateExpressionExplorer}`} onClick={() => stopPlayback()}>{copy.stopAudio}</button>
            <button
              className="text-button"
              aria-expanded={visible}
              onClick={() => setVisible((value) => !value)}
            >
              {visible
                ? copy.hideVisualExpression
                : copy.showExpressionVisually}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
export function StudentScreen({
  accept,
  activeChanged,
  exercise,
}: {
  exercise: Exercise;
  accept: (clip: Clip) => void;
  activeChanged: (active: boolean) => void;
}) {
  const { copy, en, locale } = useContent();

  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">{copy.aMomentForYou}</span>
        <h1 tabIndex={-1}>{en.studentTitle}</h1>
      </div>
      <PrivateExplorer exercise={exercise} />
      <Recorder accept={accept} activeChanged={activeChanged} />
      <p className="privacy-note">
        {copy.privatePracticeAudioStaysInThisTabNoAccount}
      </p>
    </>
  );
}
