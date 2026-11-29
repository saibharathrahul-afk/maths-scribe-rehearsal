import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
// Report files in this checkout, rather than treating provenance as availability.
const audioRoot = path.resolve("public/audio");
const audioFiles = fs.existsSync(audioRoot)
  ? fs.readdirSync(audioRoot, { recursive: true }).map(String)
      .filter(file => /\.(wav|mp3)$/i.test(file))
      .map(file => `audio/${file.replaceAll('\\', '/')}`)
  : [];
export default defineConfig({
  plugins: [react()],
  define: { __BUNDLED_AUDIO_FILES__: JSON.stringify(audioFiles) },
  test: {
    environment: "jsdom",
    setupFiles: ["tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
