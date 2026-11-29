import { test, expect } from '@playwright/test';
function luminance(hex: string) {
  const c = hex.match(/\w\w/g)!.map(v => parseInt(v,16)/255).map(v => v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
  return c[0]*.2126+c[1]*.7152+c[2]*.0722;
}
test('palette contrast, keyboard focus, zoom reflow and reduced motion', async ({page}, info) => {
  for (const [fg,bg] of [['190019','FBE4D8'],['190019','DFB6B2'],['522B5B','DFB6B2'],['FBE4D8','2B124C'],['2B124C','DFB6B2'],['190019','FFF9F3'],['522B5B','FFF9F3'],['2B124C','FFF9F3']]) {
    const a=luminance(fg),b=luminance(bg); expect((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toBeGreaterThanOrEqual(4.5);
  }
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await expect(page.locator('html')).toHaveCSS('background-color','rgb(251, 228, 216)');
  await page.getByRole('button',{name:'Continue in English'}).focus();
  await expect(page.getByRole('button',{name:'Continue in English'})).toBeFocused();
  expect(await page.getByRole('button',{name:'Continue in English'}).evaluate(e=>getComputedStyle(e).outlineStyle)).not.toBe('none');
  // 1280px desktop at 400% zoom has a 320 CSS-pixel viewport.
  await page.setViewportSize({width:320,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.emulateMedia({reducedMotion:'reduce'});
  expect(await page.locator('button').first().evaluate(e=>getComputedStyle(e).transitionDuration)).toBe('0s');
  await page.screenshot({path:info.outputPath('theme-zoom.png'),fullPage:true});
});
