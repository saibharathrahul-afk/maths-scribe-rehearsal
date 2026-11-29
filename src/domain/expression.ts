import { expressionCopy as words } from "../content/expression.en";
import { getPack, type Locale } from "../content/locales";
export type Expr =
  | { kind: "number"; value: string }
  | { kind: "variable"; name: "x" }
  | { kind: "add" | "subtract"; left: Expr; right: Expr }
  | { kind: "fraction"; numerator: Expr; denominator: Expr }
  | { kind: "power"; base: Expr; exponent: Expr }
  | { kind: "group"; child: Expr };

type Rational = { n: bigint; d: bigint };
class WorkLimit extends Error {}
const abs = (a: bigint) => (a < 0n ? -a : a);
function rational(n: bigint, d = 1n): Rational {
  if (!d) throw new Error(words.undefinedMath);
  if (abs(n).toString().length > 2048 || abs(d).toString().length > 2048)
    throw new WorkLimit(words.workLimit);
  let a = abs(n),
    b = abs(d);
  while (b) {
    const c = a % b;
    a = b;
    b = c;
  }
  const sign = d < 0n ? -1n : 1n;
  return { n: (n / (a || 1n)) * sign, d: abs(d) / (a || 1n) };
}
function numeric(value: string): Rational {
  const negative = value.startsWith("-");
  const [whole, decimal = ""] = value.replace(/^-/, "").split(".");
  return rational(
    BigInt(whole + decimal) * (negative ? -1n : 1n),
    10n ** BigInt(decimal.length),
  );
}
export const strip = (e: Expr): Expr =>
  e.kind === "group" ? strip(e.child) : e;
function children(e: Expr): Expr[] {
  switch (e.kind) {
    case "add":
    case "subtract":
      return [e.left, e.right];
    case "fraction":
      return [e.numerator, e.denominator];
    case "power":
      return [e.base, e.exponent];
    case "group":
      return [e.child];
    default:
      return [];
  }
}
function hasVariable(e: Expr): boolean {
  return e.kind === "variable" || children(e).some(hasVariable);
}
function evaluate(expr: Expr, x: Rational): Rational {
  const e = strip(expr);
  switch (e.kind) {
    case "number":
      return numeric(e.value);
    case "variable":
      return x;
    case "add":
    case "subtract": {
      const a = evaluate(e.left, x),
        b = evaluate(e.right, x);
      return rational(
        a.n * b.d + (e.kind === "add" ? 1n : -1n) * b.n * a.d,
        a.d * b.d,
      );
    }
    case "fraction": {
      const a = evaluate(e.numerator, x),
        b = evaluate(e.denominator, x);
      return rational(a.n * b.d, a.d * b.n);
    }
    case "power": {
      const a = evaluate(e.base, x),
        b = evaluate(e.exponent, x);
      if (b.d !== 1n || b.n < 0n || b.n > 9n || (a.n === 0n && b.n === 0n))
        throw new Error(words.undefinedMath);
      return rational(a.n ** b.n, a.d ** b.n);
    }
    default:
      throw new Error(words.invalid);
  }
}

export function parseExpression(input: string, locale: Locale = "en-IN"): Expr {
  const words = getPack(locale).errors;
  if (!input.trim()) throw new Error(words.empty);
  if (input.length > 256) throw new Error(words.tooLong);
  const tokens = input.match(/\d+(?:\.\d+)?|x|[+\-/^()]|[^\s]/g) || [];
  let pos = 0,
    nodes = 0;
  function node<T extends Expr>(e: T): T {
    if (++nodes > 128) throw new Error(words.tooManyParts);
    return e;
  }
  function primary(depth: number): Expr {
    if (depth > 16) throw new Error(words.nestedGroups);
    const token = tokens[pos++];
    if (token === "(") {
      const child = sum(depth + 1);
      if (tokens[pos++] !== ")") throw new Error(words.closeParenthesis);
      return node({ kind: "group", child });
    }
    if (token === "x") return node({ kind: "variable", name: "x" });
    if (token && /^\d+(\.\d+)?$/.test(token)) {
      if (token.replace(".", "").length > 12) throw new Error(words.digits);
      return node({ kind: "number", value: token });
    }
    throw new Error(words.expected(token));
  }
  function power(depth: number): Expr {
    let base = primary(depth);
    if (tokens[pos] === "^") {
      pos++;
      base = node({ kind: "power", base, exponent: unary(depth + 1) });
    }
    return base;
  }
  function unary(depth: number): Expr {
    if (depth > 16) throw new Error(words.nestedOperations);
    if (tokens[pos] !== "-") return power(depth);
    pos++;
    const value = unary(depth + 1);
    return value.kind === "number"
      ? node({
          kind: "number",
          value: value.value.startsWith("-")
            ? value.value.slice(1)
            : `-${value.value}`,
        })
      : node({
          kind: "subtract",
          left: node({ kind: "number", value: "0" }),
          right: value,
        });
  }
  function division(depth: number): Expr {
    let e = unary(depth);
    while (tokens[pos] === "/") {
      pos++;
      e = node({ kind: "fraction", numerator: e, denominator: unary(depth) });
    }
    return e;
  }
  function sum(depth: number): Expr {
    let e = division(depth);
    while (tokens[pos] === "+" || tokens[pos] === "-") {
      const op = tokens[pos++];
      e = node({
        kind: op === "+" ? "add" : "subtract",
        left: e,
        right: division(depth),
      });
    }
    return e;
  }
  const result = sum(0);
  if (pos !== tokens.length) throw new Error(words.unexpected(tokens[pos]));
  function validate(e: Expr, depth: number) {
    if (depth > 16) throw new Error(words.nestedOperations);
    if (e.kind === "power") {
      const exponent = strip(e.exponent);
      if (
        exponent.kind !== "number" ||
        !/^\d+$/.test(exponent.value) ||
        BigInt(exponent.value) > 9n
      )
        throw new Error(words.power);
    }
    children(e).forEach((child) => validate(child, depth + 1));
    if (
      e.kind === "fraction" &&
      !hasVariable(e.denominator) &&
      evaluate(e.denominator, rational(1n)).n === 0n
    )
      throw new Error(words.denominator);
    if (!hasVariable(e)) evaluate(e, rational(1n));
  }
  try {
    validate(result, 0);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === getPack().errors.undefinedMath)
        throw new Error(words.undefinedMath);
      if (error.message === getPack().errors.workLimit)
        throw new Error(words.workLimit);
    }
    throw error;
  }
  return result;
}

function key(expr: Expr, simplify = false): string {
  const e = strip(expr);
  if (simplify && !hasVariable(e)) {
    const q = evaluate(e, rational(1n));
    return `num:${q.n}/${q.d}`;
  }
  if (e.kind === "number") {
    const q = numeric(e.value);
    return `num:${q.n}/${q.d}`;
  }
  if (e.kind === "variable") return "x";
  const cs = children(e).map((child) => key(child, simplify));
  if (
    simplify &&
    (e.kind === "add" || e.kind === "subtract") &&
    cs[1] === "num:0/1"
  )
    return cs[0];
  if (simplify && e.kind === "add" && cs[0] === "num:0/1") return cs[1];
  return `${e.kind}(${cs.join(",")})`;
}
export function format(expr: Expr): string {
  const e = strip(expr);
  switch (e.kind) {
    case "number":
      return e.value;
    case "variable":
      return "x";
    case "add":
      return `(${format(e.left)} + ${format(e.right)})`;
    case "subtract":
      return `(${format(e.left)} - ${format(e.right)})`;
    case "fraction":
      return `(${format(e.numerator)} / ${format(e.denominator)})`;
    case "power":
      return `(${format(e.base)} ^ ${format(e.exponent)})`;
    default:
      return "";
  }
}
export type Comparison = {
  structure: "match" | "mismatch";
  mathematics: "equivalent" | "different" | "unknown";
  messageId: "match" | "grouping" | "structure";
  witness?: string;
  difference?: { path: string; target: Expr; entry: Expr };
};
export const structurallyEqual = (a: Expr, b: Expr) => key(a) === key(b);
function firstDifference(
  a: Expr,
  b: Expr,
  path = "the whole expression",
): Comparison["difference"] {
  if (structurallyEqual(a, b)) return;
  const left = strip(a),
    right = strip(b);
  if (left.kind !== right.kind || !children(left).length)
    return { path, target: left, entry: right };
  const names =
    left.kind === "fraction"
      ? ["numerator", "denominator"]
      : left.kind === "power"
        ? ["base", "exponent"]
        : ["left term", "right term"];
  const ac = children(left),
    bc = children(right);
  for (let i = 0; i < ac.length; i++) {
    const found = firstDifference(ac[i], bc[i], `${path}, ${names[i]}`);
    if (found) return found;
  }
}
export function compare(
  target: Expr,
  entry: Expr,
  locale: Locale = "en-IN",
): Comparison {
  const words = getPack(locale).errors;
  const match = key(target) === key(entry);
  let mathematics: Comparison["mathematics"] = match ? "equivalent" : "unknown";
  let witness: string | undefined;
  try {
    if (key(target, true) === key(entry, true)) mathematics = "equivalent";
    else
      for (const x of [
        rational(0n),
        rational(1n),
        rational(-1n),
        rational(2n),
        rational(1n, 2n),
      ]) {
        let a: Rational | undefined, b: Rational | undefined;
        try {
          a = evaluate(target, x);
        } catch (error) {
          if (error instanceof WorkLimit) throw error;
        }
        try {
          b = evaluate(entry, x);
        } catch (error) {
          if (error instanceof WorkLimit) throw error;
        }
        if (
          (a && !b) ||
          (!a && b) ||
          (a && b && (a.n !== b.n || a.d !== b.d))
        ) {
          mathematics = "different";
          const show = (q?: Rational) =>
            !q ? words.undefinedValue : q.d === 1n ? `${q.n}` : `${q.n}/${q.d}`;
          witness = words.witness(show(x), show(a), show(b));
          break;
        }
      }
  } catch {
    mathematics = match ? "equivalent" : "unknown";
  }
  const grouping =
    key(target) === key(parseExpression("(x + 1) / 2")) &&
    key(entry) === key(parseExpression("x + (1 / 2)"));
  return {
    structure: match ? "match" : "mismatch",
    mathematics,
    messageId: match ? "match" : grouping ? "grouping" : "structure",
    witness,
    ...(match ? {} : { difference: firstDifference(target, entry) }),
  };
}
