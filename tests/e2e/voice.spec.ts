import { expect, test } from '@playwright/test';
import { getPack } from '../../src/content/locales';

test('paused voice selector stays hidden and saved female preference uses existing recordings', async ({ page }, info) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { Object.assign(window, { lastAudio: this }); return play.call(this); };
  });
  await page.goto('/');
  await expect(page.getByRole('radio', { name: /English/ })).toBeChecked();
  await page.evaluate(() => localStorage.setItem('practice-audio-preferences', JSON.stringify({ locale: 'kn-IN', voice: 'female' })));
  await page.reload();
  const c = getPack('kn-IN').copy;
  await expect(page.getByRole('radio', { name: /Kannada/ })).toBeChecked();
  await expect(page.getByRole('combobox', { name: c.voiceLabel, exact: true })).toHaveCount(0);
  await expect(page.getByText(c.femalePending, { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('practice-audio-preferences')!))).toEqual({ locale: 'kn-IN', voice: 'current' });
  await page.getByRole('button', { name: "Hear sample" }).click();
  await expect.poll(() => page.evaluate(() => (window as any).lastAudio?.currentTime ?? 0)).toBeGreaterThan(0.1);
  expect(await page.evaluate(() => (window as any).lastAudio.src)).toContain('/audio/kn-IN/elevenlabs/preview.mp3');
  await page.getByRole('radio', { name: /English/ }).check();
  expect(await page.evaluate(() => (window as any).lastAudio.paused)).toBe(true);
  await page.reload();
  await expect(page.getByRole('radio', { name: /English/ })).toBeChecked();
  await expect(page.getByRole('combobox', { name: 'Voice', exact: true })).toHaveCount(0);
  if (info.project.name === 'narrow') await page.setViewportSize({ width: 320, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath('voice-selector-hidden.png'), fullPage: true });
});

test('language changes preserve the exercise round and scribe draft while voice work is paused', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Practice exercise', { exact: true }).selectOption('6');
  await page.getByRole('button', { name: 'Continue in English' }).click();
  await page.getByRole('button', { name: 'Record my description', exact: true }).click();
  await expect(page.getByText('0:01', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Stop recording', exact: true }).click();
  await page.getByRole('button', { name: 'Ready for my scribe' }).click();
  await page.getByRole('button', { name: 'I am the scribe' }).click();
  await page.getByLabel('Expression', { exact: true }).fill('x + (1^2)');
  const recording = await page.getByLabel('Student’s original recording').getAttribute('src');
  await page.getByRole('button', { name: 'Ask for clarification' }).click();
  await page.getByLabel('What would you like the student to clarify?').fill('Describe the whole sum.');
  await expect(page.getByRole('combobox', { name: 'Voice', exact: true })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Language', exact: true }).selectOption('ta-IN');
  const c = getPack('ta-IN').copy;
  await expect(page.getByLabel(c.expression, { exact: true })).toHaveValue('x + (1^2)');
  await expect(page.getByLabel(c.whatWouldYouLikeTheStudentToClarify)).toHaveValue('Describe the whole sum.');
  expect(await page.getByLabel(c.studentsOriginalRecording).getAttribute('src')).toBe(recording);
  await expect(page.getByRole('combobox', { name: c.voiceLabel, exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: c.reviewMyEntry }).click();
  await page.getByRole('button', { name: c.confirmAndCompare }).click();
  await expect(page.locator('.feedback-message')).toContainText('வர்க்க');
  await expect(page.locator('.role-label')).toContainText('1');
});
