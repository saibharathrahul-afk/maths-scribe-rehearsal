import { expect, it, vi } from "vitest";
import { getPack, localeOrder, reviewStatus } from "../src/content/locales";
import { copy } from "../src/content/ui.en";
import { exercises, feedbackText } from "../src/content/exercises";
import { compare, parseExpression } from "../src/domain/expression";
import { describe } from "../src/content/describe";
import { speak, Capture, playbackAllowed } from "../src/services/audio";
import { getUserMedia, tracks, play } from "./setup";
import { stopPlayback } from "../src/services/audio";
it.each(localeOrder)(
  "covers UI, grammar, math speech and ten feedback scripts in %s",
  (locale) => {
    const pack = getPack(locale);
    expect(Object.keys(pack.copy).sort()).toEqual(Object.keys(copy).sort());
    Object.values(pack.copy).forEach((value) => {
      if (typeof value === "string") expect(value.trim()).not.toBe("");
    });
    expect(reviewStatus[locale]).toMatchObject({
      textReview: "pending",
      pronunciationReview: "pending",
      reviewer: null,
    });
    for (const exercise of exercises) {
      const feedback = feedbackText(
        exercise,
        exercise.contrastExpr,
        compare(exercise.target, exercise.contrastExpr, locale),
        locale,
      );
      expect(feedback.length).toBeGreaterThan(30);
      expect(describe(exercise.target, locale)).not.toBe(
        describe(exercise.contrastExpr, locale),
      );
      if (locale !== "en-IN") {
        expect(feedback).not.toBe(exercise.feedback);
        expect(describe(exercise.target, locale)).not.toContain("numerator");
      }
    }
    expect(() => parseExpression("1/0", locale)).toThrow(
      pack.errors.denominator,
    );
    expect(() => parseExpression("x+", locale)).toThrow(pack.errors.expected());
  },
);
it("never substitutes an English voice for regional-language text", () => {
  vi.stubGlobal("speechSynthesis", {
    cancel: vi.fn(),
    getVoices: () => [{ lang: "en-US", localService: true }],
    speak: vi.fn(),
  });
  const done = vi.fn();
  speak("ಕನ್ನಡ", done, "kn-IN");
  expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  expect(done).toHaveBeenCalledWith(
    getPack("kn-IN").copy.noLocalEnglishVoiceIsAvailableYetYouCan,
  );
});
it.each(localeOrder.filter((locale) => locale !== "en-IN"))(
  "plays curated %s target and feedback with no device voices",
  (locale) => {
    const done = vi.fn();
    const exercise = exercises[6];
    speak(describe(exercise.target, locale), done, locale);
    const result = compare(exercise.target, exercise.contrastExpr, locale);
    const feedback = `${feedbackText(exercise, exercise.contrastExpr, result, locale)} ${getPack(locale).en.mathematics[result.mathematics]}`;
    speak(feedback, done, locale);
    expect(play.mock.instances).toHaveLength(2);
    expect((play.mock.instances[1] as HTMLAudioElement).src).toContain(
      locale === "kn-IN"
        ? "/audio/kn-IN/elevenlabs/sum-power-feedback.mp3"
        : `/audio/${locale}/sum-power-feedback.wav`,
    );
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
    stopPlayback();
  },
);
it("blocks narration throughout a microphone request and releases a late stream after interruption", async () => {
  let grant!: (stream: unknown) => void;
  getUserMedia.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        grant = resolve;
      }),
  );
  const updates = vi.fn();
  const capture = new Capture(updates);
  const pending = capture.start();
  expect(playbackAllowed()).toBe(false);
  const done = vi.fn();
  speak("anything", done);
  expect(done).toHaveBeenCalledWith(copy.blockedRecording);
  capture.interrupt();
  expect(playbackAllowed()).toBe(true);
  grant({ getTracks: () => [tracks] });
  await pending;
  expect(tracks.stop).toHaveBeenCalled();
  expect(updates).not.toHaveBeenCalledWith(
    expect.objectContaining({ status: "recording" }),
  );
});
