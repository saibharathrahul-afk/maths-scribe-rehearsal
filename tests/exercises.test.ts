import { expect, it } from "vitest";
import { exercises, feedbackText } from "../src/content/exercises";
import { compare, parseExpression } from "../src/domain/expression";
import { describe } from "../src/content/describe";
import { initial, reducer, compareConfirmed } from "../src/app/session";
it("contains ten unique fraction, bracket and power exercises", () => {
  expect(exercises).toHaveLength(10);
  expect(new Set(exercises.map((e) => e.id)).size).toBe(10);
});
it.each(exercises)(
  "compares $id with precise scope feedback and harmless groups",
  (exercise) => {
    const correct = parseExpression(` (( ${exercise.source} )) `);
    expect(compare(exercise.target, correct)).toMatchObject({
      structure: "match",
      mathematics: "equivalent",
    });
    const mismatch = compare(exercise.target, exercise.contrastExpr);
    expect(mismatch.structure).toBe("mismatch");
    expect(mismatch.mathematics).toBe("different");
    expect(feedbackText(exercise, exercise.contrastExpr, mismatch)).toBe(
      exercise.feedback,
    );
    expect(describe(exercise.target)).not.toBe(describe(exercise.contrastExpr));
    expect(compareConfirmed(correct, exercise.number - 1).structure).toBe(
      "match",
    );
  },
);
it("identifies a changed subtree outside the curated contrast", () => {
  const exercise = exercises[6];
  const entry = parseExpression("(x + 3)^2");
  const result = compare(exercise.target, entry);
  expect(result.difference?.path).toContain("base");
  expect(feedbackText(exercise, entry, result)).toContain("three");
});
it("preserves the selected target on retry and changes it only on next", () => {
  const selected = reducer(initial, { type: "exercise", index: 6 });
  expect(reducer(selected, { type: "begin" }).exerciseIndex).toBe(6);
  expect(
    reducer({ ...selected, stage: "feedback" }, { type: "retry" })
      .exerciseIndex,
  ).toBe(6);
  const next = reducer(
    { ...selected, stage: "feedback", draft: "old" },
    { type: "next" },
  );
  expect(next).toMatchObject({
    stage: "retry",
    exerciseIndex: 7,
    draft: "",
    replies: [],
  });
  expect(next.original).toBeUndefined();
});
