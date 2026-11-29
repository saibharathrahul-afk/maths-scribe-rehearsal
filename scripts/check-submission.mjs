import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const docs = [
  "SUBMISSION.md",
  "DEMO_SCRIPT.md",
  "AUDIO_REVIEW_CHECKLIST.md",
  "CONTENT_REVIEW.md",
  "AUDIO_PROVENANCE.md",
  "THIRD_PARTY_NOTICES.md",
  "release/AUDIO_RIGHTS.md",
  "release/HTTPS_DEPLOYMENT.md",
  "release/RELEASE_PREPARATION.md",
];
for (const file of docs) {
  const text = fs.readFileSync(file, "utf8");
  assert(!text.includes("\uFFFD"), `Invalid text encoding: ${file}`);
  for (const [, target] of text.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^https?:/.test(target)) continue;
    assert(
      fs.existsSync(path.resolve(path.dirname(file), target.split("#")[0])),
      `Missing local link: ${file} -> ${target}`,
    );
  }
}
const checklist = fs.readFileSync("AUDIO_REVIEW_CHECKLIST.md", "utf8");
const statuses = JSON.parse(
  fs.readFileSync("public/audio/review-status.json", "utf8"),
);
let files = 0;
for (const locale of ["en-IN", "kn-IN", "ta-IN", "te-IN", "ml-IN"]) {
  const status = statuses[locale];
  for (const key of ["textReview", "audioReview", "pronunciationReview"])
    assert.equal(status[key], "pending");
  assert.equal(status.reviewer, null);
  const block = checklist.split(`(${locale})`)[1]?.split("\n## ")[0];
  assert(block, `Missing checklist: ${locale}`);
  for (const category of [
    "Instructions",
    "Fractions",
    "Brackets",
    "Powers",
    "Mismatch feedback",
    "Success",
  ])
    assert(
      block.includes(`| ${category} |`),
      `Missing ${category} for ${locale}`,
    );
  const manifest = JSON.parse(
    fs.readFileSync(`public/audio/${locale}/manifest.json`, "utf8"),
  );
  assert.equal(manifest.length, 43);
  for (const entry of manifest) {
    assert.equal(entry.textReview, "pending");
    assert.equal(entry.pronunciationReview, "pending");
    assert.equal(entry.audioAvailability, "bundled-synthesized");
    assert(fs.existsSync(`public/audio/${locale}/${entry.id}.wav`));
    files++;
  }
}
assert.equal(files, 215);
assert.equal((checklist.match(/\| \[ \] \|/g) || []).length, 30);
assert(
  !/\[[xX]\]/.test(checklist),
  "Review checklist must not claim completed review.",
);
const demo = fs.readFileSync("DEMO_SCRIPT.md", "utf8");
const stamp = (value) => {
  const [minutes, seconds] = value.split(":").map(Number);
  return minutes * 60 + seconds;
};
let end = 0;
for (const [, start, finish] of demo.matchAll(
  /^## (\d+:\d{2})–(\d+:\d{2}) /gm,
)) {
  assert.equal(stamp(start), end, "Demo time ranges must be continuous");
  assert(stamp(finish) > end);
  end = stamp(finish);
}
assert.equal(end, 175, "Final demo must total two minutes fifty-five seconds");
assert(end < 180, "Demo must remain below three minutes");
console.log(
  "Passed: five six-category checklists, 30 sample paths, 215 asset paths, pending review flags, document links and a continuous 175-second demo plan.",
);
