import { test, expect } from '@playwright/test';
test.skip(process.env.SARVAM_REVIEW_TEST !== '1', 'Opt-in development review server on port 8082');
test('sample review shows original samples, Kannada full set and scoped approval without credential entry', async ({ page }, info) => {
  await page.goto('http://localhost:8082/');
  await expect(page.locator('article')).toHaveCount(82);
  await expect(page.getByRole('status')).toContainText('of 82');
  await expect(page.getByRole('status')).toContainText('voice-quality approval');
  await expect(page.getByRole('button', { name: /^Play / })).toHaveCount(82);
  await expect(page.getByRole('heading', { name: /^ElevenLabs/ })).toHaveCount(70);
  const female = page.locator('article').filter({ has: page.getByRole('heading', { name: / · female · / }) });
  await expect(female).toHaveCount(15);
  for (const card of await female.all()) await expect(card.getByRole('button')).toBeDisabled();
  const originalElevenLabs = page.locator('article').filter({ has: page.getByRole('heading', { name: /^ElevenLabs · Kannada · (instruction|question|mismatch)$/ }) });
  await expect(originalElevenLabs).toHaveCount(3);
  for (const card of await originalElevenLabs.all()) await expect(card.getByRole('button')).toBeEnabled();
  await expect(page.locator('input[type=password]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path:info.outputPath('sample-review.png'),fullPage:true});
});
