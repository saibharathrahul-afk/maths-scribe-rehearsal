import {
  compare,
  parseExpression,
  type Comparison,
  type Expr,
} from "../domain/expression";
import { exercises } from "../content/exercises";
import type { Clip } from "../services/audio";
import { getPack, type Locale } from "../content/locales";
import type { VoiceChoice } from "../services/voice";

export type Stage =
  | "language"
  | "student"
  | "handoff"
  | "scribe"
  | "clarificationHandoff"
  | "clarification"
  | "clarificationReturn"
  | "confirmation"
  | "comparing"
  | "comparisonError"
  | "feedback"
  | "retry";
export type Session = {
  stage: Stage;
  attempt: number;
  exerciseIndex: number;
  locale: Locale;
  voice: VoiceChoice;
  draft: string;
  original?: Clip;
  replies: Clip[];
  question: string;
  confirmed?: Expr;
  result?: Comparison;
  error: string;
};
export const initial: Session = {
  stage: "language",
  attempt: 1,
  exerciseIndex: 0,
  locale: "en-IN",
  voice: "current",
  draft: "",
  replies: [],
  question: "",
  error: "",
};
export type Action =
  | {
      type:
        | "begin"
        | "scribe"
        | "review"
        | "edit"
        | "compare"
        | "retry"
        | "next"
        | "studentReady"
        | "studentReplyReady"
        | "returnScribe"
        | "end";
    }
  | { type: "original" | "reply"; clip: Clip }
  | { type: "draft"; value: string }
  | { type: "clarify"; question: string }
  | { type: "result"; result: Comparison }
  | { type: "comparisonFailed" }
  | SelectExercise
  | { type: "locale"; locale: Locale }
  | { type: "voice"; voice: VoiceChoice };
// Exercise selection is permitted only before private practice begins.
export type SelectExercise = { type: "exercise"; index: number };
export function reducer(state: Session, action: Action): Session {
  const transition = (stage: Stage, extra: Partial<Session> = {}) => ({
    ...state,
    stage,
    error: "",
    ...extra,
  });
  switch (action.type) {
    case "locale":
      return { ...state, locale: action.locale, error: "", ...(state.confirmed && state.result ? { result: compareConfirmed(state.confirmed, state.exerciseIndex, action.locale) } : {}) };
    case "voice":
      return { ...state, voice: action.voice };
    case "exercise":
      return state.stage === "language" &&
        Number.isInteger(action.index) &&
        action.index >= 0 &&
        action.index < exercises.length
        ? { ...state, exerciseIndex: action.index }
        : state;
    case "begin":
      return state.stage === "language" ? transition("student") : state;
    case "original":
      return state.stage === "student"
        ? transition("handoff", { original: action.clip })
        : state;
    case "scribe":
      return state.stage === "handoff" && state.original
        ? transition("scribe")
        : state;
    case "draft":
      return state.stage === "scribe"
        ? { ...state, draft: action.value, confirmed: undefined, error: "" }
        : state;
    case "review": {
      if (state.stage !== "scribe") return state;
      try {
        return transition("confirmation", {
          confirmed: parseExpression(state.draft, state.locale),
        });
      } catch (error) {
        return {
          ...state,
          error:
            error instanceof Error
              ? error.message
              : getPack(state.locale).errors.invalid,
        };
      }
    }
    case "edit":
      return ["confirmation", "comparisonError"].includes(state.stage)
        ? transition("scribe", { confirmed: undefined })
        : state;
    case "compare":
      return ["confirmation", "comparisonError"].includes(state.stage) &&
        state.confirmed
        ? transition("comparing")
        : state;
    case "result":
      return state.stage === "comparing"
        ? transition("feedback", { result: action.result })
        : state;
    case "comparisonFailed":
      return state.stage === "comparing"
        ? transition("comparisonError")
        : state;
    case "clarify":
      return state.stage === "scribe" &&
        action.question.trim() &&
        state.replies.length < 3
        ? transition("clarificationHandoff", {
            question: action.question.trim(),
            confirmed: undefined,
          })
        : state;
    case "studentReplyReady":
      return state.stage === "clarificationHandoff"
        ? transition("clarification")
        : state;
    case "reply":
      return state.stage === "clarification"
        ? transition("clarificationReturn", {
            replies: [...state.replies, action.clip],
          })
        : state;
    case "returnScribe":
      return [
        "clarification",
        "clarificationReturn",
        "clarificationHandoff",
      ].includes(state.stage)
        ? transition(
            state.stage === "clarification" ? "clarificationReturn" : "scribe",
          )
        : state;
    case "retry":
      return {
        ...initial,
        stage: "retry",
        attempt: state.attempt + 1,
        locale: state.locale,
        voice: state.voice,
        exerciseIndex: state.exerciseIndex,
      };
    case "next":
      return state.stage === "feedback"
        ? {
            ...initial,
            stage: "retry",
            attempt: state.attempt + 1,
            locale: state.locale,
            voice: state.voice,
            exerciseIndex: (state.exerciseIndex + 1) % exercises.length,
          }
        : state;
    case "studentReady":
      return state.stage === "retry" ? transition("student") : state;
    case "end":
      return { ...initial, locale: state.locale, voice: state.voice };
    default:
      return state;
  }
}
export const compareConfirmed = (
  confirmed: Expr,
  index = 0,
  locale: Locale = "en-IN",
) => compare(exercises[index].target, confirmed, locale);
