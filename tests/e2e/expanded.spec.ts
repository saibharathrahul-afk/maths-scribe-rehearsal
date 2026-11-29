import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import { getPack, type Locale } from "../../src/content/locales";
import { exercises, feedbackText } from "../../src/content/exercises";
import { compare } from "../../src/domain/expression";
async function record(page: Page, locale: Locale = "en-IN") {
  const c = getPack(locale).copy;
  await page
    .getByRole("button", {
      name: `${c.record2}${c.myDescription}`.trim(),
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("button", { name: c.stopRecording }),
  ).toBeFocused();
  await expect(page.getByText("0:01", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: c.stopRecording }).click();
  await page.getByRole("button", { name: c.readyForMyScribe }).click();
  await page.getByRole("button", { name: c.iAmTheScribe }).click();
}
test("a power exercise compares the selected target and Next clears the round", async ({
  page,
}, info) => {
  await page.goto("/");
  await page.getByLabel("Practice exercise", { exact: true }).selectOption("6");
  await page.getByRole("button", { name: "Continue in English" }).click();
  await page
    .getByRole("button", { name: "I’m ready for private listening" })
    .click();
  await expect(
    page.getByRole("button", { name: "Base", exact: true }),
  ).toBeVisible();
  await record(page);
  await page.getByLabel("Expression", { exact: true }).fill("x + 1^2");
  await page.getByRole("button", { name: "Review my entry" }).click();
  await page.getByRole("button", { name: "Confirm and compare" }).click();
  await expect(
    page.getByText(exercises[6].feedback, { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Listen to feedback" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Playing English audio" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Stop audio", exact: true }).click();
  await page.screenshot({
    path: info.outputPath("power-feedback.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Next exercise" }).click();
  await page
    .getByRole("button", { name: "I’m ready to explore privately" })
    .click();
  await record(page);
  await expect(page.getByLabel("Expression", { exact: true })).toHaveValue("");
  await page.getByLabel("Expression", { exact: true }).fill("((x^2)) + (1)");
  await page.getByRole("button", { name: "Review my entry" }).click();
  await page.getByRole("button", { name: "Confirm and compare" }).click();
  await expect(
    page.getByText(getPack().en.match, { exact: true }),
  ).toBeVisible();
});
for (const [locale, name] of [
  ["kn-IN", "Kannada"],
  ["ta-IN", "Tamil"],
  ["te-IN", "Telugu"],
  ["ml-IN", "Malayalam"],
] as const) {
  test(`${locale} draft flow has native text, clear review status and no English voice substitution`, async ({
    page,
  }, info) => {
    await page.addInitScript(() => {
      const observed: HTMLMediaElement[] = [];
      const starts: { source: string; milliseconds: number }[] = [];
      Object.assign(window, { observed, audioStarts: starts });
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        observed.push(this);
        const started = performance.now();
        this.addEventListener("playing", () => starts.push({ source: this.src, milliseconds: performance.now() - started }), { once: true });
        return play.call(this);
      };
      Object.defineProperty(window, "speechSynthesis", {
        configurable: true,
        value: {
          getVoices: () => [{ lang: "en-US", localService: true }],
          cancel() {},
          addEventListener() {},
          removeEventListener() {},
          speak() {
            throw new Error("Regional text must not use English voice");
          },
        },
      });
    });
    const c = getPack(locale).copy;
    const audioRequests: string[] = [];
    page.on("request", (request) => {
      if (/\/audio\/.*\.(?:wav|mp3)(?:\?|$)/.test(request.url()))
        audioRequests.push(request.url());
    });
    await page.goto("/");
    await page.getByRole("radio", { name: new RegExp(name) }).check();
    await page.getByRole("button", { name: "Hear sample" }).click();
    await expect.poll(() => page.evaluate(() => (window as any).observed.at(-1)?.currentTime || 0)).toBeGreaterThan(0.15);
    await page.getByRole("button", { name: c.stopAudio, exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await page.getByText('Language details', { exact: true }).click();
    await expect(page.getByText(c.textStatus, { exact: true })).toBeVisible();
    await expect(
      page.getByText(c.regionalAudioStatus, { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /^Continue in/ }),
    ).toBeDisabled();
    await page.getByRole("checkbox", { name: c.reviewAcknowledgement }).check();
    await page.getByRole("button", { name: /^Continue in/ }).click();
    await page
      .getByRole("button", { name: c.imReadyForPrivateListening })
      .click();
    await page
      .getByRole("button", {
        name: `${c.play} ${c.wholeExpression.toLowerCase()}`.trim(),
      })
      .click();
    await expect(
      page
        .getByRole("status")
        .filter({ hasText: c.playingEnglishAudioUseStopAudioAtAnyTime }),
    ).toBeVisible();
    await expect.poll(() => page.evaluate(() => (window as any).observed.at(-1)?.currentTime || 0)).toBeGreaterThan(0.15);
    await page.getByRole("button", { name: c.stopAudio, exact: true }).click();
    expect(audioRequests.length).toBeGreaterThanOrEqual(1);
    expect(
      audioRequests.every((url) => url.includes(`/audio/${locale}/`)),
    ).toBe(true);
    await page.screenshot({
      path: info.outputPath(`${locale}-student.png`),
      fullPage: true,
    });
    await record(page, locale);
    await page.getByLabel(c.expression, { exact: true }).fill("x + (1/2)");
    await page.getByRole("button", { name: c.reviewMyEntry }).click();
    await page.getByRole("button", { name: c.confirmAndCompare }).click();
    const feedback = feedbackText(
      exercises[0],
      exercises[0].contrastExpr,
      compare(exercises[0].target, exercises[0].contrastExpr, locale),
      locale,
    );
    await expect(page.getByText(feedback, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: c.listenToFeedback }).click();
    await expect(
      page
        .getByRole("status")
        .filter({ hasText: c.playingEnglishAudioUseStopAudioAtAnyTime }),
    ).toBeVisible();
    await expect.poll(() => page.evaluate(() => (window as any).observed.at(-1)?.currentTime || 0)).toBeGreaterThan(0.15);
    const timingPath = info.outputPath("audio-starts.json");
    fs.writeFileSync(timingPath, JSON.stringify(await page.evaluate(() => (window as any).audioStarts), null, 2));
    await info.attach("audio-starts", { path: timingPath, contentType: "application/json" });
    await page.getByRole("button", { name: c.stopAudio, exact: true }).click();
    if (info.project.name === "narrow")
      await page.setViewportSize({ width: 320, height: 844 });
    await page.screenshot({
      path: info.outputPath(`${locale}-feedback.png`),
      fullPage: true,
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    if (overflow)
      console.log(
        await page.evaluate(() =>
          Array.from(document.querySelectorAll("body *"))
            .filter(
              (el) =>
                el.getBoundingClientRect().right > innerWidth + 0.5 ||
                el.scrollWidth > el.clientWidth + 1,
            )
            .map((el) => ({
              tag: el.tagName,
              text: el.textContent?.slice(0, 60),
              class: el.className,
              right: el.getBoundingClientRect().right,
              scroll: el.scrollWidth,
              width: el.clientWidth,
            })),
        ),
      );
    expect(overflow).toBe(false);
    expect(audioRequests.length).toBeGreaterThanOrEqual(2);
    expect(
      audioRequests.every((url) => url.includes(`/audio/${locale}/`)),
    ).toBe(true);
  });
}
test("fresh startup uses only local assets and asks for no keys", async ({
  page,
  baseURL,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (
      new URL(request.url()).origin !== new URL(baseURL!).origin &&
      !request.url().startsWith("data:") &&
      !request.url().startsWith("blob:")
    )
      requests.push(request.url());
  });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Continue in English" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hear sample" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Playing English audio" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Stop audio", exact: true }).click();
  expect(requests).toEqual([]);
  await expect(page.locator("input[type=password]")).toHaveCount(0);
});
test("end dialog cancels pending capture and restores keyboard focus", async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => new Promise(() => {});
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Continue in English" }).click();
  await page.getByRole("button", { name: "Record my description" }).click();
  await expect(
    page.getByRole("button", { name: "Cancel microphone request" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "End session", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Keep practising" }).click();
  await expect(
    page.getByRole("button", { name: "End session", exact: true }),
  ).toBeFocused();
  await expect(
    page.getByRole("button", { name: "Cancel microphone request" }),
  ).toHaveCount(0);
});
