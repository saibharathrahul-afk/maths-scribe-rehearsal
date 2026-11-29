import {
  parseExpression,
  structurallyEqual,
  type Expr,
  type Comparison,
} from "../domain/expression";
import { describe } from "./describe";
import { en } from "./en";
import { getPack, localeIndex, differenceText, type Locale } from "./locales";
import { regionalFeedback } from "./regional-feedback";

const definitions = [
  [
    "sum-fraction",
    "(x + 1) / 2",
    "x + (1 / 2)",
    "The target divides the whole sum by two. Your entry divides only the one by two.",
  ],
  [
    "difference-fraction",
    "(x - 3) / 4",
    "x - (3 / 4)",
    "The target divides the whole difference by four. Your entry divides only the three by four.",
  ],
  [
    "denominator-group",
    "1 / (x + 2)",
    "(1 / x) + 2",
    "The target has x plus two together in the denominator. Your entry divides one by x, then adds two outside the fraction.",
  ],
  [
    "nested-fraction",
    "(x / 2) / 3",
    "x / (2 / 3)",
    "The target divides x by two, then divides that result by three. Your entry divides x by the fraction two thirds.",
  ],
  [
    "subtract-sum",
    "x - (2 + 1)",
    "(x - 2) + 1",
    "The target subtracts the whole sum of two and one from x. Your entry subtracts two from x, then adds one.",
  ],
  [
    "subtract-difference",
    "x - (2 - 1)",
    "(x - 2) - 1",
    "The target subtracts the difference of two and one from x. Your entry subtracts two from x, then subtracts one again.",
  ],
  [
    "sum-power",
    "(x + 1)^2",
    "x + (1^2)",
    "The target squares the whole sum of x and one. Your entry squares only the one, then adds x.",
  ],
  [
    "power-then-add",
    "(x^2) + 1",
    "(x + 1)^2",
    "The target squares only x, then adds one. Your entry squares the whole sum of x and one.",
  ],
  [
    "fraction-power",
    "(x / 2)^2",
    "x / (2^2)",
    "The target squares the whole fraction x over two. Your entry squares only the denominator two.",
  ],
  [
    "denominator-power",
    "1 / ((x^2) + 1)",
    "1 / ((x + 1)^2)",
    "In the target denominator, only x is squared before adding one. In your entry denominator, the whole sum of x and one is squared.",
  ],
] as const;
export const exercises = definitions.map(
  ([id, source, contrast, feedback], index) => ({
    id,
    number: index + 1,
    source,
    contrast,
    feedback,
    target: parseExpression(source),
    contrastExpr: parseExpression(contrast),
  }),
);
export type Exercise = (typeof exercises)[number];
export function feedbackText(
  exercise: Exercise,
  entry: Expr,
  result: Comparison,
  locale: Locale = "en-IN",
): string {
  const { en } = getPack(locale);
  if (result.structure === "match") return en.match;
  if (structurallyEqual(entry, exercise.contrastExpr))
    return locale === "en-IN"
      ? exercise.feedback
      : regionalFeedback[exercise.number - 1][localeIndex(locale)];
  const difference = result.difference;
  return difference
    ? differenceText(
        locale,
        difference.path,
        describe(difference.target, locale),
        describe(difference.entry, locale),
      )
    : en.structure;
}
