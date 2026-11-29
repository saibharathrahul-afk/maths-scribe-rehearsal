import fs from "node:fs";
import crypto from "node:crypto";
import { createServer } from "vite";
const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
try {
  const { exercises, feedbackText } = await server.ssrLoadModule(
    "/src/content/exercises.ts",
  );
  const { describe } = await server.ssrLoadModule("/src/content/describe.ts");
  const { compare, strip } = await server.ssrLoadModule(
    "/src/domain/expression.ts",
  );
  const { getPack, localeOrder, reviewStatus } = await server.ssrLoadModule(
    "/src/content/locales.ts",
  );
  for (const locale of localeOrder) {
    const directory = `public/audio/${locale}`;
    fs.mkdirSync(directory, { recursive: true });
    const old = fs.existsSync(`${directory}/manifest.json`)
      ? JSON.parse(fs.readFileSync(`${directory}/manifest.json`, "utf8"))
      : [];
    const previous = new Map(old.map((item) => [item.text, item]));
    const entries = new Map();
    function add(id, text) {
      if (!entries.has(text))
        entries.set(text, previous.get(text) || { id, text });
    }
    const pack = getPack(locale);
    add(
      "preview",
      pack.copy.explorePrivatelyDescribeYourExpressionThenPassTheDevice,
    );
    add("match", `${pack.en.match} ${pack.en.mathematics.equivalent}`);
    for (const exercise of exercises) {
      add(`${exercise.id}-whole`, describe(exercise.target, locale));
      add(`${exercise.id}-contrast`, describe(exercise.contrastExpr, locale));
      const e = strip(exercise.target);
      const children =
        e.kind === "fraction"
          ? [e.numerator, e.denominator]
          : e.kind === "power"
            ? [e.base, e.exponent]
            : [e.left, e.right];
      children
        .filter(Boolean)
        .forEach((child, index) =>
          add(`${exercise.id}-part-${index}`, describe(child, locale)),
        );
      const result = compare(exercise.target, exercise.contrastExpr, locale);
      add(
        `${exercise.id}-feedback`,
        `${feedbackText(exercise, exercise.contrastExpr, result, locale)} ${pack.en.mathematics[result.mathematics]}`,
      );
    }
    const hash = (bytes) =>
      crypto.createHash("sha256").update(bytes).digest("hex");
    const manifest = [...entries.values()].map((item) => ({
      ...item,
      textReview: "pending",
      audioAvailability:
        fs.existsSync(`${directory}/${item.id}.wav`) &&
        previous.has(item.text) &&
        (locale === "en-IN" ||
          (item.generator?.sourceTextSha256 === hash(item.text) &&
            item.generator?.wavSha256 ===
              hash(fs.readFileSync(`${directory}/${item.id}.wav`))))
          ? "bundled-synthesized"
          : "no-bundled-file",
      pronunciationReview: "pending",
    }));
    fs.writeFileSync(
      `${directory}/manifest.json`,
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
    console.log(
      `${locale}: ${manifest.length} transcripts; ${manifest.filter((item) => item.audioAvailability === "bundled-synthesized").length} verified bundled files; review pending.`,
    );
  }
  fs.writeFileSync(
    "public/audio/review-status.json",
    `${JSON.stringify(reviewStatus, null, 2)}\n`,
  );
} finally {
  await server.close();
}
