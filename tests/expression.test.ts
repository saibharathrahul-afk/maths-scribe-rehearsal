import { describe, it, expect } from "vitest";
import { compare, parseExpression, format } from "../src/domain/expression";
const target = parseExpression("(x + 1) / 2");
describe("confirmed expression comparison", () => {
  it("accepts spacing and redundant groups without flattening meaningful scope", () => {
    expect(
      compare(target, parseExpression(" ( (x+01.0) ) / ((2)) ")),
    ).toMatchObject({ structure: "match", mathematics: "equivalent" });
  });
  it("finds the grouping mismatch even though both agree at zero", () => {
    expect(compare(target, parseExpression("x + (1 / 2)"))).toMatchObject({
      structure: "mismatch",
      mathematics: "different",
      messageId: "grouping",
      witness: "At x = 1, the target is 1 and the entry is 3/2.",
    });
  });
  it("separates equivalent arithmetic from captured structure", () => {
    expect(
      compare(parseExpression("x + (1 + 1)"), parseExpression("x + 2")),
    ).toMatchObject({ structure: "mismatch", mathematics: "equivalent" });
    expect(
      compare(parseExpression("1 + x"), parseExpression("x + 1")),
    ).toMatchObject({ structure: "mismatch", mathematics: "unknown" });
  });
  it("preserves denominator domains and subtraction order", () => {
    expect(
      compare(parseExpression("x / x"), parseExpression("1")),
    ).toMatchObject({ structure: "mismatch", mathematics: "different" });
    expect(
      compare(parseExpression("x - 1"), parseExpression("1 - x")).mathematics,
    ).toBe("different");
  });
  it.each([
    "",
    "x +",
    "x * 2",
    "alert(1)",
    "1 / 0",
    "1 / (2 - 2)",
    "0^0",
    "x^10",
    "x^x",
    "(".repeat(20) + "x" + ")".repeat(20),
  ])("rejects invalid or unsupported input %s", (input) => {
    expect(() => parseExpression(input)).toThrow();
  });
  it("keeps unary-minus and power precedence explicit", () => {
    expect(format(parseExpression("-2^2"))).toBe("(0 - (2 ^ 2))");
    expect(format(parseExpression("(-2)^2"))).toBe("(-2 ^ 2)");
  });
});
