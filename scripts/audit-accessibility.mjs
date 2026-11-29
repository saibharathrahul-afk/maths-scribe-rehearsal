import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const out = 'evidence/submission-audit-2026-11-29';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const axe = await readFile('test-results/audit-tools/node_modules/axe-core/axe.min.js', 'utf8');
const report = [];
for (const width of [1440, 390, 320]) {
  const context = await browser.newContext({ viewport: { width, height: 1000 }, permissions: ['microphone'] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  async function check(stage) {
    await page.evaluate(async () => {
      await Promise.all(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {})));
    });
    await page.evaluate(axe);
    const result = await page.evaluate(async () => {
      const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } });
      return { violations: r.violations, incomplete: r.incomplete.map(v => ({ id: v.id, nodes: v.nodes.length })), passes: r.passes.length };
    });
    const layout = await page.evaluate(() => ({ pageOverflow: document.documentElement.scrollWidth > innerWidth, appOverflow: document.querySelector('#root').scrollWidth > document.querySelector('#root').clientWidth }));
    await page.screenshot({ path: `${out}/${width}-${stage}.png`, fullPage: true });
    report.push({ width, stage, ...layout, ...result });
    await writeFile(`${out}/axe.json`, JSON.stringify({ simulatedRecording: true, errors, report }, null, 2));
  }
  const button = name => page.getByRole('button', { name, exact: true });
  async function record(reply = false) {
    await button(reply ? 'Record my reply' : 'Record my description').click();
    await page.getByText('0:01', { exact: true }).waitFor();
    await button('Stop recording').click();
    await button(reply ? 'Send reply back to scribe' : 'Ready for my scribe').waitFor();
  }
  await page.goto(process.env.PRACTICE_URL || 'http://localhost:8080');
  await check('welcome');
  await button('Ask Saathi').click(); await check('help'); await button('Close help').click();
  await button('Continue in English').click();
  await button('I’m ready for private listening').click();
  await button('Play whole expression').click();
  await page.waitForFunction(() => document.querySelector('[role=status]')?.textContent?.includes('Playing'));
  await button('Stop audio').click(); await check('student');
  await record(); await check('recording-review');
  const original = page.getByLabel('Your original recording', { exact: true });
  await original.evaluate(a => a.play());
  await page.waitForFunction(() => { const a = document.querySelector('audio'); return a && a.currentTime > 0; });
  await button('Ready for my scribe').click(); await check('handoff');
  await button('I am the scribe').click();
  if (await page.locator('.private-reading').count()) throw new Error('Private target leaked');
  await page.getByLabel('Expression', { exact: true }).fill('x + (1 / 2)');
  const clip = await page.getByLabel('Student’s original recording').getAttribute('src');
  await button('Ask for clarification').click();
  await page.getByLabel('What would you like the student to clarify?').fill('Does two divide the whole sum?');
  await check('scribe'); await button('Pass to student').click(); await button('I am the student').click();
  await record(true); await button('Send reply back to scribe').click(); await button('I am the scribe').click();
  if (await page.getByLabel('Expression', { exact: true }).inputValue() !== 'x + (1 / 2)' || await page.getByLabel('Student’s original recording').getAttribute('src') !== clip) throw new Error('Draft or clip lost');
  await check('clarification-return'); await button('Review my entry').click(); await check('confirmation');
  await button('Confirm and compare').click(); await button('Try the same expression again').waitFor(); await check('mismatch');
  await button('Try the same expression again').click(); await button('I’m ready to explore privately').click();
  await record(); await button('Ready for my scribe').click(); await button('I am the scribe').click();
  if (await page.getByLabel('Expression', { exact: true }).inputValue()) throw new Error('Retry draft not cleared');
  await page.getByLabel('Expression', { exact: true }).fill('(x + 1) / 2');
  await button('Review my entry').click(); await button('Confirm and compare').click();
  await page.getByText('Your entry matches the target.', { exact: true }).waitFor(); await check('success');
  await page.evaluate(() => document.documentElement.style.fontSize = '200%'); await check('success-text200');
  if (errors.length) throw new Error(JSON.stringify(errors));
  await context.close();
}
await browser.close();
console.log(JSON.stringify(report.map(({ width, stage, violations, pageOverflow, appOverflow }) => ({ width, stage, violations: violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })), pageOverflow, appOverflow })), null, 2));
if (report.some(r => r.violations.length || r.pageOverflow || r.appOverflow)) process.exitCode = 1;
