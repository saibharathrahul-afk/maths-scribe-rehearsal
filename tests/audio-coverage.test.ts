import { expect, it } from "vitest";
import fs from "node:fs";
import crypto from "node:crypto";
import { localeOrder, getPack } from "../src/content/locales";
import { exercises, feedbackText } from "../src/content/exercises";
import { compare } from "../src/domain/expression";
import { describe } from "../src/content/describe";
it.each(localeOrder)(
  "has exact ten-exercise narration transcripts and honest audio status for %s",
  (locale) => {
    const manifest = JSON.parse(
      fs.readFileSync(`public/audio/${locale}/manifest.json`, "utf8"),
    );
    for (const exercise of exercises) {
      const result = compare(exercise.target, exercise.contrastExpr, locale);
      const text = `${feedbackText(exercise, exercise.contrastExpr, result, locale)} ${getPack(locale).en.mathematics[result.mathematics]}`;
      expect(
        manifest.some((item: { text: string }) => item.text === text),
      ).toBe(true);
      expect(
        manifest.some(
          (item: { text: string }) =>
            item.text === describe(exercise.target, locale),
        ),
      ).toBe(true);
    }
    for (const item of manifest) {
      expect(item).toMatchObject({
        textReview: "pending",
        pronunciationReview: "pending",
      });
      {
        expect(item.audioAvailability).toBe("bundled-synthesized");
        const bytes = fs.readFileSync(`public/audio/${locale}/${item.id}.wav`);
        expect(bytes.toString("ascii", 0, 4)).toBe("RIFF");
        expect(bytes.length).toBeGreaterThan(1000);
        if (locale !== "en-IN") {
          const hash = (data: string | Buffer) =>
            crypto.createHash("sha256").update(data).digest("hex");
          expect(item.generator.voice).toBe(`dra/${locale.split("-")[0]}`);
          expect(item.generator.sourceTextSha256).toBe(hash(item.text));
          expect(item.generator.wavSha256).toBe(hash(bytes));
          expect(bytes.readUInt32LE(24)).toBe(22050);
          let energy = 0;
          for (let i = 44; i < bytes.length; i += 2)
            energy += bytes.readInt16LE(i) ** 2;
          expect(Math.sqrt(energy / ((bytes.length - 44) / 2))).toBeGreaterThan(
            100,
          );
        }
      }
    }
  },
);
