import fs from "node:fs";

const languages = [
  ["en-IN", "English"],
  ["kn-IN", "Kannada — ಕನ್ನಡ"],
  ["ta-IN", "Tamil — தமிழ்"],
  ["te-IN", "Telugu — తెలుగు"],
  ["ml-IN", "Malayalam — മലയാളം"],
];
const categories = [
  [
    "Instructions",
    ["preview"],
    "Explore privately, describe the expression, then pass the device to the human scribe. Do not imply automatic transcription.",
  ],
  [
    "Fractions",
    ["whole", "sum-fraction-whole"],
    "(x + 1) / 2: x plus one is the whole numerator; two is the denominator. Both numerator terms are divided by two.",
  ],
  [
    "Brackets",
    ["subtract-sum-whole"],
    "x - (2 + 1): subtract the entire sum of two and one from x; do not subtract two and then add one.",
  ],
  [
    "Powers",
    ["sum-power-whole"],
    "(x + 1)^2: square the whole sum; x plus one is the base and two is the exponent. Do not square only one.",
  ],
  [
    "Mismatch feedback",
    ["grouping", "sum-fraction-feedback"],
    "Target (x + 1) / 2 versus entry x + (1 / 2): the target divides the whole sum by two; the entry divides only one by two. The expressions differ mathematically too.",
  ],
  [
    "Success",
    ["match"],
    "The confirmed entry matches the target structure and has the same value/domain. This does not assess equation-solving or assign blame.",
  ],
];
let output = `# Audio-review checklist\n\nStatus: **all reviews pending**. Deadline: 30 November 2026. This is a six-clip triage sample per language, not approval of all 43 clips. Each language's linked manifest contains the exact native transcript and all ten exercises; complete the full-manifest pass before signing off.\n\nUse headphones. First listen without reading the transcript, state what you understood, then compare with the intended meaning and manifest. Check native terminology, x/numerals, scope boundaries, pronunciation, pace, pauses, clipping and text/audio agreement. Files are synthetic draft audio; availability is not approval.\n\nFor each language record reviewer name, date, device/headphones, text review, audio review and pronunciation review separately. Record a problem as: file + timestamp; heard meaning; intended meaning; proposed correction; severity (meaning-changing, pronunciation, or usability). An unchecked box means not reviewed; a checked box means listened/reviewed, not automatically approved. Do not change machine-readable review flags without a recorded human decision.\n\n`;
for (const [locale, name] of languages) {
  const root = `public/audio/${locale}`;
  const manifest = JSON.parse(fs.readFileSync(`${root}/manifest.json`, "utf8"));
  output += `## ${name} (${locale})\n\nText review: **pending** · Audio review: **pending** · Pronunciation: **pending**. Reviewer/date: not yet recorded.\n\n[Exact transcripts and all 43 clips](${root}/manifest.json).\n\n| Listened | Category | File | Intended meaning / error to catch |\n| --- | --- | --- | --- |\n`;
  for (const [category, ids, meaning] of categories) {
    const entry = manifest.find((entry) => ids.includes(entry.id));
    if (!entry) throw new Error(`No ${category} entry for ${locale}`);
    const file = `${root}/${entry.id}.wav`;
    if (!fs.existsSync(file)) throw new Error(`Missing review asset: ${file}`);
    output += `| [ ] | ${category} | [${entry.id}.wav](${file}) | ${meaning} |\n`;
  }
  output +=
    "\n- [ ] Full pass: review every remaining manifest clip, including all ten target/contrast explanations; do not infer approval from the six samples.\n- [ ] Log corrections and re-listen to regenerated/replaced files before recording any approval.\n\n";
}
output +=
  "## Coverage limits\n\nArbitrary question/entry readbacks outside the bundled transcripts still require a matching local browser voice. Test these separately on the intended device; no remote or English substitution is allowed. A native-speaker language review and a blind/low-vision participant walkthrough are both still required. See [CONTENT_REVIEW.md](CONTENT_REVIEW.md), [AUDIO_PROVENANCE.md](AUDIO_PROVENANCE.md) and [VERIFICATION.md](VERIFICATION.md).\n";
fs.writeFileSync("AUDIO_REVIEW_CHECKLIST.md", output);
console.log(
  "Prepared five pending language checklists: 30 core sample clips plus full-manifest review tasks.",
);
