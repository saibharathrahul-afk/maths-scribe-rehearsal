// Offline authoring only. The synthesizer is not shipped in the browser bundle.
import fs from "node:fs";
import crypto from "node:crypto";
import initialize from "@echogarden/espeak-ng-emscripten";

const module = await initialize();
const synth = new module.eSpeakNGWorker();
const voices = synth.list_voices();
const hash = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
function wave(samples, rate) {
  const bytes = Buffer.alloc(44 + samples.length * 2);
  bytes.write("RIFF");
  bytes.writeUInt32LE(bytes.length - 8, 4);
  bytes.write("WAVEfmt ", 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(rate, 24);
  bytes.writeUInt32LE(rate * 2, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write("data", 36);
  bytes.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++)
    bytes.writeInt16LE(samples[i], 44 + i * 2);
  return bytes;
}
try {
  for (const locale of ["kn-IN", "ta-IN", "te-IN", "ml-IN"]) {
    const language = locale.split("-")[0];
    const voice = voices.find(
      (voice) =>
        voice.identifier === `dra/${language}` &&
        voice.languages.some((item) => item.name === language),
    );
    if (!voice)
      throw new Error(
        `Required ${locale} voice missing; refusing voice fallback.`,
      );
    synth.set_voice(voice.identifier);
    synth.set_rate(145);
    const rate = synth.get_samplerate();
    const root = `public/audio/${locale}`;
    const manifest = JSON.parse(
      fs.readFileSync(`${root}/manifest.json`, "utf8"),
    );
    for (const entry of manifest) {
      const chunks = [];
      synth.synthesize(entry.text, (samples) => {
        if (samples?.length) chunks.push(Int16Array.from(samples));
      });
      const samples = new Int16Array(
        chunks.reduce((total, chunk) => total + chunk.length, 0),
      );
      let offset = 0;
      for (const chunk of chunks) {
        samples.set(chunk, offset);
        offset += chunk.length;
      }
      if (
        samples.length < rate / 4 ||
        !samples.some((sample) => Math.abs(sample) > 100)
      )
        throw new Error(`Empty/silent speech: ${locale}/${entry.id}`);
      const bytes = wave(samples, rate);
      const file = `${root}/${entry.id}.wav`;
      fs.writeFileSync(`${file}.tmp`, bytes);
      fs.renameSync(`${file}.tmp`, file);
      entry.audioAvailability = "bundled-synthesized";
      entry.generator = {
        package: "@echogarden/espeak-ng-emscripten",
        version: "0.3.5",
        voice: voice.identifier,
        rate: 145,
        sampleRate: rate,
        sourceTextSha256: hash(entry.text),
        wavSha256: hash(bytes),
      };
      // Availability is not approval: preserve separate pending review fields.
      entry.textReview = "pending";
      entry.pronunciationReview = "pending";
    }
    fs.writeFileSync(
      `${root}/manifest.json`,
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
    console.log(
      `${locale}: ${manifest.length} non-silent WAVs generated with ${voice.identifier}; review pending.`,
    );
  }
} finally {
  synth.delete?.();
}
