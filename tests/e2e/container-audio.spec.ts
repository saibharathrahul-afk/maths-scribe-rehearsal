import { expect, test, type Page } from "@playwright/test";
import { getPack, languages } from "../../src/content/locales";

// Observe the real browser media pipeline, including detached Audio instances.
// No playback, speech or microphone APIs are replaced here.
async function observeAudio(page: Page) {
  await page.addInitScript(() => {
    const observed: HTMLMediaElement[] = [];
    Object.assign(window, { observedAudio: observed });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!observed.includes(this)) observed.push(this);
      return play.call(this);
    };
  });
}

async function completedAudio(page: Page, index: number) {
  await expect.poll(() => page.evaluate((i) => {
    const audio = (window as unknown as { observedAudio: HTMLMediaElement[] }).observedAudio[i];
    return Boolean(audio && audio.ended && audio.currentTime > 0 && !audio.error);
  }, index), { timeout: 30_000 }).toBe(true);
}

test("all five bundled previews play to completion without external requests or keys", async ({ page, baseURL }, info) => {
  test.setTimeout(120_000);
  const external: string[] = [];
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(baseURL!).origin)
      external.push(request.url());
  });
  await observeAudio(page);
  await page.goto("/");
  await page.screenshot({ path: info.outputPath("main-screen.png"), fullPage: true });
  await expect(page.locator("input[type=password]")).toHaveCount(0);
  for (const [index, language] of languages.entries()) {
    const c = getPack(language.locale).copy;
    await page.getByRole("radio", { name: new RegExp(language.name) }).check();
    await page.getByRole("button", { name: "Hear sample" }).click();
    await completedAudio(page, index);
    const source = await page.evaluate(i => (window as unknown as { observedAudio: HTMLMediaElement[] }).observedAudio[i].src, index);
    expect(source).toContain(`/audio/${language.locale}/`);
  }
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test("target, mismatch and success audio finish during a complete two-attempt rehearsal", async ({ page }, info) => {
  test.setTimeout(120_000);
  await observeAudio(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Continue in English" }).click();
  await page.getByRole("button", { name: "I’m ready for private listening" }).click();
  await page.getByRole("button", { name: /Play whole expression/i }).click();
  await completedAudio(page, 0);
  for (const [attempt, entry] of ["x + (1 / 2)", "((x + 1)) / (2)"].entries()) {
    await page.getByRole("button", { name: "Record my description", exact: true }).click();
    await expect(page.getByText("0:01", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Stop recording", exact: true }).click();
    await page.getByRole("button", { name: "Ready for my scribe" }).click();
    await page.getByRole("button", { name: "I am the scribe" }).click();
    await expect(page.locator(".private-reading")).toHaveCount(0);
    await expect(page.getByLabel("Expression", { exact: true })).toHaveValue("");
    await page.getByLabel("Expression", { exact: true }).fill(entry);
    await page.getByRole("button", { name: "Review my entry" }).click();
    await page.getByRole("button", { name: "Confirm and compare" }).click();
    await expect(page.getByText(attempt === 0 ? getPack().en.grouping : getPack().en.match, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Listen to feedback" }).click();
    await completedAudio(page, attempt + 1);
    await page.screenshot({ path: info.outputPath(attempt === 0 ? "mismatch.png" : "success.png"), fullPage: true });
    if (attempt === 0) {
      await page.getByRole("button", { name: "Try the same expression again" }).click();
      await page.getByRole("button", { name: "I’m ready to explore privately" }).click();
    }
  }
});
