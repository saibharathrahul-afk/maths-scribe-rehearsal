import { test, expect } from '@playwright/test';

test('written and spoken guide shares playback ownership and exposes local status', async ({ page }, info) => {
  await page.goto('/');
  const summary = page.locator('.practice-help summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  const guide = page.locator('.practice-help');
  await expect(guide.locator('li')).toHaveCount(3);
  const first = guide.locator('.listen-control').first();
  await first.getByRole('button', { name: 'Play 1', exact: true }).click();
  await expect(first.locator('[aria-live=polite]')).not.toBeEmpty();
  await first.getByRole('button', { name: /Stop audio/ }).click();
  await expect(first.locator('[aria-live=polite]')).toHaveText('Stopped.');
  await summary.click();
  await page.route('**/audio/en-IN/preview.wav', route => route.fulfill({ status: 404, body: 'missing' }));
  const preview = page.locator('.language-picker');
  await preview.getByRole('button', { name: 'Hear sample' }).click();
  await expect(page.getByRole('status').filter({hasText:/could not play/i})).toBeVisible();
  if (info.project.name === 'narrow') await page.setViewportSize({ width: 320, height: 844 });
  await summary.click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath('practice-guide.png'), fullPage: true });
});
