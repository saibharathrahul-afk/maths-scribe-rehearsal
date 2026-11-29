import { test, expect } from "@playwright/test";

test("changing an exploration part stops the previous reading", async ({ page }, info) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      Object.assign(window, { lastAudio: this });
      return play.call(this);
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Continue in English" }).click();
  await page.getByRole("button", { name: "I’m ready for private listening" }).click();
  await page.getByRole("button", { name: /Listen to whole expression|Play whole expression/i }).click();
  await expect.poll(() => page.evaluate(() => !(window as any).lastAudio.paused)).toBe(true);
  await page.screenshot({ path: info.outputPath("student.png"), fullPage: true });
  await page.getByRole("button", { name: "Numerator", exact: true }).click();
  await expect.poll(() => page.evaluate(() => (window as any).lastAudio.paused)).toBe(true);
});

test("screen reader mode explains why app playback is disabled", async ({ page }) => {
  test.setTimeout(15_000);
  await page.goto("/");
  await page.getByLabel("Audio mode", { exact: true }).selectOption("reader");
  await expect(page.getByRole("status")).toContainText(/screen reader|Screen reader/);
});

test("rapid replay, Stop and language/exercise changes cancel older players", async ({ page }) => {
  await page.addInitScript(() => {
    const audio: HTMLMediaElement[] = [];
    Object.assign(window, { players: audio });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { audio.push(this); return play.call(this); };
  });
  await page.goto("/");
  const preview = page.getByRole("button", { name: "Hear sample" });
  await preview.click({ clickCount: 3 });
  await expect.poll(() => page.evaluate(() => (window as any).players.filter((a: HTMLAudioElement) => !a.paused).length)).toBe(1);
  await page.getByRole("button", { name: "Stop audio", exact: true }).click();
  await expect(page.getByRole("status")).toBeEmpty();
  await preview.click();
  await page.getByLabel("Practice exercise", { exact: true }).selectOption("6");
  await expect.poll(() => page.evaluate(() => (window as any).players.every((a: HTMLAudioElement) => a.paused))).toBe(true);
  await page.getByRole("radio", { name: /Tamil/ }).check();
  await expect(page.locator("html")).toHaveAttribute("lang", "ta-IN");
});

test("rejected play promise and stalled loading offer retry instead of false Playing", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("Test autoplay denial", "NotAllowedError"));
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Hear sample" }).click();
  await expect(page.getByRole("status")).toContainText(/could not play/i);
});

test("loading has a deadline and late events cannot restore Playing", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () {
      Object.assign(window, { stalledAudio: this });
      return new Promise(() => {});
    };
  });
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Hear sample" }).click();
  await expect(page.getByRole("status")).toContainText(/Loading/);
  await page.clock.fastForward(13_000);
  await expect(page.getByRole("status")).toContainText(/could not play/i);
  await page.evaluate(() => (window as any).stalledAudio.dispatchEvent(new Event("playing")));
  await expect(page.getByRole("status")).toContainText(/could not play/i);
});

test("broken bundled file gives a visible recoverable error", async ({ page }) => {
  await page.route("**/audio/en-IN/preview.wav", route => route.fulfill({ status: 404, body: "missing" }));
  await page.goto("/");
  await page.getByRole("button", { name: "Hear sample" }).click();
  await expect(page.getByRole("status")).toContainText(/could not play/i);
  await page.unroute("**/audio/en-IN/preview.wav");
  await page.getByRole("button", { name: "Hear sample" }).click();
  await expect(page.getByRole("status")).toContainText(/Playing English audio/);
});

test("handoff stops target audio and clarification reports missing dynamic voice", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { getVoices: () => [], cancel() {}, addEventListener() {}, removeEventListener() {} } });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { Object.assign(window, { lastAudio: this }); return play.call(this); };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Continue in English" }).click();
  await expect(page.getByRole("button", { name: "Play whole expression" })).toHaveCount(0);
  await page.getByRole("button", { name: "I’m ready for private listening" }).click();
  await page.getByRole("button", { name: "Play whole expression" }).click();
  await expect(page.getByRole("status")).toContainText(/Playing/);
  await page.getByRole("button", { name: "Record my description", exact: true }).click();
  await expect.poll(() => page.evaluate(() => (window as any).lastAudio.paused)).toBe(true);
  await expect(page.getByText("0:01", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Stop recording", exact: true }).click();
  await page.getByRole("button", { name: "Ready for my scribe" }).click();
  await page.getByRole("button", { name: "I am the scribe" }).click();
  await expect(page.locator(".private-reading")).toHaveCount(0);
  await page.getByRole("button", { name: "Ask for clarification" }).click();
  await page.getByLabel("What would you like the student to clarify?").fill("Please describe the denominator again.");
  await page.getByRole("button", { name: "Pass to student" }).click();
  await page.getByRole("button", { name: "I am the student" }).click();
  await page.getByRole("button", { name: /Play.*Listen to the question/ }).click();
  await expect(page.getByRole("status")).toContainText(/No local English voice/);
});
