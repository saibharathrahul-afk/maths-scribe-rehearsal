import { strip, type Expr } from "../domain/expression";
import { numberWords } from "./expression.en";
import { mathWords, numeralWords } from "./regional-main";
import { localeIndex, type Locale } from "./locales";
// Locale-specific structural reading. The AST itself remains language neutral.
export function describe(expr: Expr, locale: Locale = "en-IN"): string {
  const index = localeIndex(locale);
  const w =
    index < 0
      ? [
          "sum",
          "plus",
          "end sum",
          "difference",
          "minus",
          "end difference",
          "fraction",
          "numerator",
          "denominator",
          "end fraction",
          "power",
          "base",
          "exponent",
          "end power",
        ]
      : mathWords[index];
  const read = (e: Expr) => describe(e, locale);
  const e = strip(expr);
  switch (e.kind) {
    case "number":
      return index < 0
        ? numberWords[e.value] || e.value
        : numeralWords[index][Number(e.value)] || e.value;
    case "variable":
      return "x";
    case "add":
      return `${w[0]}: ${read(e.left)}; ${w[1]} ${read(e.right)}; ${w[2]}`;
    case "subtract":
      return `${w[3]}: ${read(e.left)}; ${w[4]} ${read(e.right)}; ${w[5]}`;
    case "fraction":
      return `${w[6]}: ${w[7]} ${read(e.numerator)}; ${w[8]} ${read(e.denominator)}; ${w[9]}`;
    case "power":
      return `${w[10]}: ${w[11]} ${read(e.base)}; ${w[12]} ${read(e.exponent)}; ${w[13]}`;
    default:
      return "";
  }
}
