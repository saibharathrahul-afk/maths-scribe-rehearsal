import type { copy } from "./ui.en";
import type { en } from "./en";
import type { expressionCopy } from "./expression.en";
export type Locale = "en-IN" | "kn-IN" | "ta-IN" | "te-IN" | "ml-IN";
export type StringKeys<T> = {
  [K in keyof T]: T[K] extends string ? K : never;
}[keyof T];
export type UiStrings = Pick<typeof copy, StringKeys<typeof copy>>;
export type MainStrings = Omit<typeof en, "mathematics" | "microphone">;
export type ErrorStrings = Pick<
  typeof expressionCopy,
  StringKeys<typeof expressionCopy>
>;
