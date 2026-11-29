import { expect, it } from "vitest";
import { initial, reducer } from "../src/app/session";
it("cannot compare without the current scribe confirmation", () => {
  const state = { ...initial, stage: "scribe" as const, draft: "(x + 1) / 2" };
  expect(reducer(state, { type: "compare" })).toBe(state);
  const reviewed = reducer(state, { type: "review" });
  expect(reviewed.stage).toBe("confirmation");
  const edited = reducer(reviewed, { type: "edit" });
  expect(edited.confirmed).toBeUndefined();
  expect(reducer(edited, { type: "compare" })).toBe(edited);
});
it("clears attempt data on retry and ignores stale comparison results", () => {
  const feedback = {
    ...initial,
    stage: "feedback" as const,
    draft: "x + 1",
    original: { url: "blob:old", seconds: 1, interrupted: false },
  };
  const retry = reducer(feedback, { type: "retry" });
  expect(retry).toMatchObject({
    stage: "retry",
    attempt: 2,
    draft: "",
    replies: [],
  });
  expect(retry.original).toBeUndefined();
  expect(
    reducer(retry, {
      type: "result",
      result: {
        structure: "match",
        mathematics: "equivalent",
        messageId: "match",
      },
    }),
  ).toBe(retry);
});
