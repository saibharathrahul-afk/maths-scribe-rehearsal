import { expect, it, vi } from "vitest";
import { Capture, type CaptureUpdate } from "../src/services/audio";
import { en } from "../src/content/en";
import { getUserMedia, tracks } from "./setup";
it.each(["NotFoundError", "NotReadableError"] as const)(
  "describes %s without opening a ready handoff",
  async (name) => {
    getUserMedia.mockRejectedValueOnce(new DOMException("test", name));
    const updates: CaptureUpdate[] = [];
    const capture = new Capture((update) => updates.push(update));
    await capture.start();
    expect(updates.at(-1)).toEqual({
      status: "error",
      error: en.microphone[name],
    });
    expect(updates.some((update) => update.status === "review")).toBe(false);
  },
);
it("explains unsupported recording", async () => {
  vi.stubGlobal("MediaRecorder", undefined);
  const updates: CaptureUpdate[] = [];
  await new Capture((update) => updates.push(update)).start();
  expect(updates.at(-1)?.error).toBe(en.microphone.unsupported);
  expect(getUserMedia).not.toHaveBeenCalled();
});
it("rejects an empty finalized clip and stops microphone tracks", async () => {
  class EmptyRecorder {
    state = "inactive";
    mimeType = "audio/webm";
    ondataavailable = null;
    onerror = null;
    onstop: (() => void) | null = null;
    static isTypeSupported() {
      return true;
    }
    start() {
      this.state = "recording";
    }
    stop() {
      this.state = "inactive";
      queueMicrotask(() => this.onstop?.());
    }
  }
  vi.stubGlobal("MediaRecorder", EmptyRecorder);
  const updates: CaptureUpdate[] = [];
  const capture = new Capture((update) => updates.push(update));
  await capture.start();
  capture.stop();
  await Promise.resolve();
  expect(updates.at(-1)?.error).toBe(en.microphone.empty);
  expect(tracks.stop).toHaveBeenCalled();
});
it("marks device/page interruption for review and releases hardware", async () => {
  const updates: CaptureUpdate[] = [];
  const capture = new Capture((update) => updates.push(update));
  await capture.start();
  capture.stop(true);
  await Promise.resolve();
  expect(updates.at(-1)).toMatchObject({
    status: "review",
    clip: { interrupted: true },
  });
  expect(tracks.stop).toHaveBeenCalled();
});
