// Grammar errors and mathematical speech are content, separate from parsing/comparison.
export const expressionCopy = {
  undefinedMath:
    "This expression is undefined. Check division by zero or zero to the power zero.",
  workLimit:
    "This expression is too large to evaluate safely. Use smaller powers or numbers.",
  invalid: "Check the expression before continuing.",
  empty: "Enter the expression you understood before reviewing.",
  tooLong: "Keep the expression within 256 characters.",
  tooManyParts: "This expression has too many parts.",
  nestedGroups: "Use fewer nested groups (maximum depth 16).",
  nestedOperations: "Use fewer nested operations (maximum depth 16).",
  closeParenthesis: "Close the parenthesis for this group.",
  digits: "Use at most 12 digits in each number.",
  expected: (token?: string) =>
    token
      ? `Expected a number, x or a group, instead of “${token}”.`
      : "Finish the expression with a number, x or a group.",
  unexpected: (token: string) =>
    `Unexpected “${token}”. Use only numbers, x, +, -, /, ^ and parentheses.`,
  power: "Use a whole-number power from 0 through 9.",
  denominator: "A denominator cannot be zero.",
  witness: (x: string, target: string, entry: string) =>
    `At x = ${x}, the target is ${target} and the entry is ${entry}.`,
  undefinedValue: "undefined",
};
export const numberWords: Record<string, string> = {
  "0": "zero",
  "1": "one",
  "2": "two",
  "3": "three",
  "4": "four",
  "5": "five",
  "6": "six",
  "7": "seven",
  "8": "eight",
  "9": "nine",
};
