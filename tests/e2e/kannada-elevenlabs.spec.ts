import { expect, test } from '@playwright/test';
import { getPack } from '../../src/content/locales';

test('all Kannada replacements are served and decode without external requests', async ({ page, baseURL }) => {
  test.setTimeout(90_000);
  const external: string[] = [];
  page.on('request', request => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(baseURL!).origin) external.push(request.url());
  });
  await page.goto('/');
  const decoded = await page.evaluate(async () => {
    const response = await fetch('/audio/kn-IN/elevenlabs-manifest.json');
    if (response.status !== 200) throw new Error('Manifest unavailable');
    const rows = await response.json();
    const result: {id: string; seconds: number}[] = [];
    for (const row of rows) {
      const audio = await fetch(`/audio/kn-IN/${row.file}`);
      if (audio.status !== 200) throw new Error(`Unavailable: ${row.id}`);
      const context = new OfflineAudioContext(1, 1, 44100);
      const decoded = await context.decodeAudioData(await audio.arrayBuffer());
      result.push({ id: row.id, seconds: decoded.duration });
    }
    return result;
  });
  expect(decoded).toHaveLength(43);
  expect(decoded.every(row => row.seconds > 0.15)).toBe(true);
  expect(external).toEqual([]);
});

test('Kannada preview plays completely; Stop and dynamic clarification stay local', async ({ page }) => {
  const c = getPack('kn-IN').copy;
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { Object.assign(window, { lastAudio: this }); return play.call(this); };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [], cancel() {}, addEventListener() {}, removeEventListener() {} } });
  });
  await page.goto('/');
  await page.getByRole('radio', { name: /Kannada/ }).check();
  await page.getByRole('button', { name: "Hear sample" }).click();
  await expect.poll(() => page.evaluate(() => {
    const audio = (window as any).lastAudio as HTMLMediaElement;
    return audio?.ended && audio.currentTime > 0 && !audio.error;
  }), { timeout: 25_000 }).toBe(true);
  expect(await page.evaluate(() => (window as any).lastAudio.src)).toContain('/audio/kn-IN/elevenlabs/preview.mp3');
  await page.getByRole('button', { name: "Hear sample" }).click();
  await page.getByRole('button', { name: c.stopAudio, exact: true }).click();
  expect(await page.evaluate(() => (window as any).lastAudio.paused)).toBe(true);
  await page.getByRole('checkbox', { name: c.reviewAcknowledgement }).check();
  await page.getByRole('button', { name: /^Continue in/ }).click();
  await page.getByRole('button', { name: `${c.record2}${c.myDescription}`.trim(), exact: true }).click();
  await expect(page.getByText('0:01', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: c.stopRecording }).click();
  await page.getByRole('button', { name: c.readyForMyScribe }).click();
  await page.getByRole('button', { name: c.iAmTheScribe }).click();
  await page.getByRole('button', { name: c.askForClarification }).click();
  await page.getByLabel(c.whatWouldYouLikeTheStudentToClarify).fill('ಹೊಸ ಸ್ಪಷ್ಟೀಕರಣದ ಪ್ರಶ್ನೆ');
  await page.getByRole('button', { name: c.passToStudent }).click();
  await page.getByRole('button', { name: c.iAmTheStudent }).click();
  await page.getByRole('button', { name: `${c.play} — ${c.listenToTheQuestion}` }).click();
  await expect(page.getByRole('status')).toContainText(c.noLocalEnglishVoiceIsAvailableYetYouCan);
});
