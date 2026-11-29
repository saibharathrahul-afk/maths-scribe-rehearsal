import { test, expect, type Page } from "@playwright/test";
import { en } from "../../src/content/en";
async function capture(page: Page, reply = false) {
  await page
    .getByRole("button", {
      name: reply ? "Record my reply" : "Record my description",
    })
    .click();
  const stop = page.getByRole("button", {
    name: "Stop recording",
    exact: true,
  });
  await expect(stop).toBeFocused();
  await expect(page.getByText("0:01", { exact: true })).toBeVisible();
  await stop.click();
  await page
    .getByRole("button", {
      name: reply ? "Send reply back to scribe" : "Ready for my scribe",
    })
    .click();
}
async function scribe(page: Page) {
  await capture(page);
  await page.getByRole("button", { name: "I am the scribe" }).click();
  await expect(
    page.getByRole("heading", { name: en.scribeTitle }),
  ).toBeFocused();
  await expect(page.locator(".private-reading")).toHaveCount(0);
}
async function compare(page: Page, entry: string) {
  await page.getByLabel("Expression", { exact: true }).fill(entry);
  await page.getByRole("button", { name: "Review my entry" }).click();
  await expect(
    page.getByRole("heading", { name: "Target", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Confirm and compare" }).click();
}
async function reflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
}
test("records, hears grouping difference, retries and captures the target", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Which language feels comfortable?" })).toBeFocused();
  await reflow(page);
  await page.screenshot({
    path: testInfo.outputPath("welcome.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Continue in English" }).click();
  await page
    .getByRole("button", { name: "I’m ready for private listening" })
    .click();
  await page.getByRole("button", { name: "Show expression visually" }).click();
  await reflow(page);
  await page.screenshot({
    path: testInfo.outputPath("student.png"),
    fullPage: true,
  });
  await scribe(page);
  const player = page.getByLabel("Student’s original recording");
  await player.evaluate((audio: HTMLAudioElement) => audio.play());
  await expect
    .poll(() => player.evaluate((audio: HTMLAudioElement) => audio.paused))
    .toBe(false);
  await page.getByLabel("Expression", { exact: true }).fill("x + (1 / 2)");
  await reflow(page);
  await page.screenshot({
    path: testInfo.outputPath("scribe.png"),
    fullPage: true,
  });
  await compare(page, "x + (1 / 2)");
  await expect(page.getByText(en.grouping, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Listen to feedback" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Playing English audio" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Stop audio", exact: true }).click();
  await reflow(page);
  await page.screenshot({
    path: testInfo.outputPath("grouping-feedback.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Try the same expression again" })
    .click();
  await expect(page.getByText(en.grouping, { exact: true })).toHaveCount(0);
  await page
    .getByRole("button", { name: "I’m ready to explore privately" })
    .click();
  await scribe(page);
  await expect(page.getByLabel("Expression", { exact: true })).toHaveValue("");
  await compare(page, " ((x + 1)) / (2) ");
  await expect(page.getByText(en.match, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Listen to feedback" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Playing English audio" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Stop audio", exact: true }).click();
  await page.screenshot({
    path: testInfo.outputPath("success.png"),
    fullPage: true,
  });
  expect(errors).toEqual([]);
});
test("clarification preserves draft and original recording", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Continue in English" }).click();
  await scribe(page);
  await page.getByLabel("Expression", { exact: true }).fill("x + (1 / 2)");
  const original = await page
    .getByLabel("Student’s original recording")
    .getAttribute("src");
  await page.getByRole("button", { name: "Ask for clarification" }).click();
  await page
    .getByLabel("What would you like the student to clarify?")
    .fill("Does the two divide the whole sum?");
  await page.getByRole("button", { name: "Pass to student" }).click();
  await page.getByRole("button", { name: "I am the student" }).click();
  await expect(page.getByLabel("Expression", { exact: true })).toHaveCount(0);
  await capture(page, true);
  await page.getByRole("button", { name: "I am the scribe" }).click();
  await expect(page.getByLabel("Expression", { exact: true })).toHaveValue(
    "x + (1 / 2)",
  );
  await expect(page.getByLabel("Student’s original recording")).toHaveAttribute(
    "src",
    original!,
  );
  await expect(page.getByLabel("Clarification reply 1")).toBeVisible();
  await reflow(page);
});
test("microphone failure shows recovery without permitting empty handoff", async ({
  page,
}, testInfo) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException("Test denial", "NotAllowedError");
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Continue in English" }).click();
  await page.getByRole("button", { name: "Record my description" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    en.microphone.NotAllowedError,
  );
  await expect(
    page.getByRole("button", { name: "Ready for my scribe" }),
  ).toHaveCount(0);
  await expect(page.getByRole("alert")).toBeFocused();
  await reflow(page);
  await page.screenshot({
    path: testInfo.outputPath("microphone-error.png"),
    fullPage: true,
  });
});
test("keyboard can record, enter, review and confirm a practice round", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Continue in English" }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "I’m ready for private listening" }),
  ).toBeFocused();
  await page.keyboard.press("Space");
  await expect(
    page.getByRole("button", { name: "Whole expression", exact: true }),
  ).toBeFocused();
  // Traverse the actual controls, including Listen's local Stop control.
  const record = page.getByRole('button', { name: 'Record my description', exact: true });
  for (let i = 0; i < 12 && !(await record.evaluate(e => e === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(
    page.getByRole("button", { name: "Record my description" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Stop recording", exact: true }),
  ).toBeFocused();
  await expect(page.getByText("0:01", { exact: true })).toBeVisible();
  await page.keyboard.press("Space");
  await expect(
    page.getByRole("heading", { name: "Recording ready" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Ready for my scribe" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "I am the scribe" }).focus();
  await page.keyboard.press("Enter");
  await page.getByLabel("Expression", { exact: true }).focus();
  await page.keyboard.type("(x + 1) / 2");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Listen to my entry" }),
  ).toBeFocused();
  const review = page.getByRole('button', { name: 'Review my entry', exact: true });
  for (let i = 0; i < 8 && !(await review.evaluate(e => e === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(review).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Is this the expression you intended?" }),
  ).toBeFocused();
  const confirm = page.getByRole('button', { name: 'Confirm and compare', exact: true });
  for (let i = 0; i < 8 && !(await confirm.evaluate(e => e === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(
    page.getByRole("button", { name: "Confirm and compare" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText(en.match, { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "You captured the expression." }),
  ).toBeFocused();
});
