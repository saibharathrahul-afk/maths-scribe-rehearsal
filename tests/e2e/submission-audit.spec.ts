import { test, expect } from '@playwright/test';
import { getPack } from '../../src/content/locales';

test('simulated nonempty silence is preserved for review and is not mistaken for an empty file', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const context = new AudioContext();
    const destination = context.createMediaStreamDestination();
    // An active source with zero gain produces encoded silence through MediaRecorder.
    const source = context.createOscillator();
    const gain = context.createGain();
    gain.gain.value = 0;
    source.connect(gain).connect(destination);
    source.start();
    Object.assign(window, { silentContext: context });
    navigator.mediaDevices.getUserMedia = async () => destination.stream;
  });
  await page.getByRole('button', { name: 'Continue in English' }).click();
  await page.getByRole('button', { name: 'Record my description', exact: true }).click();
  await expect(page.getByText('0:01', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Stop recording', exact: true }).click();
  const player = page.getByLabel('Your original recording', { exact: true });
  const energy = await player.evaluate(async (audio: HTMLAudioElement) => {
    const blob = await (await fetch(audio.src)).arrayBuffer();
    const bytes = blob.byteLength;
    const context = new AudioContext();
    try {
      const decoded = await context.decodeAudioData(blob);
      const samples = decoded.getChannelData(0);
      return { bytes, rms: Math.sqrt(samples.reduce((sum, n) => sum + n * n, 0) / samples.length) };
    } finally { await context.close(); }
  });
  expect(energy.bytes).toBeGreaterThan(0);
  expect(energy.rms).toBeLessThan(0.0001);
  await expect(page.getByRole('button', { name: 'Ready for my scribe' })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.evaluate(() => (window as any).silentContext.close());
});

for (const name of ['NotAllowedError', 'NotFoundError', 'NotReadableError']) {
  test(`changed language reports ${name} and recovers without empty handoff`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Continue in English' }).click();
    await page.getByRole('combobox', { name: 'Language', exact: true }).selectOption('ta-IN');
    await page.evaluate(errorName => {
      const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = async constraints => {
        navigator.mediaDevices.getUserMedia = original;
        throw new DOMException('Simulated device failure', errorName);
      };
    }, name);
    const { copy, en } = getPack('ta-IN');
    await page.getByRole('button', { name: copy.record2 + copy.myDescription, exact: true }).click();
    await expect(page.getByRole('alert')).toHaveText(en.microphone[name as keyof typeof en.microphone]);
    await expect(page.getByRole('alert')).toBeFocused();
    await expect(page.getByRole('button', { name: copy.readyForMyScribe })).toHaveCount(0);
    await page.getByRole('button', { name: copy.tryMicrophoneAgain }).click();
    await expect(page.getByRole('button', { name: copy.stopRecording, exact: true })).toBeVisible();
    await expect(page.getByText('0:01', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: copy.stopRecording, exact: true }).click();
    await expect(page.getByRole('button', { name: copy.readyForMyScribe })).toBeVisible();
  });
}
