import {test,expect} from '@playwright/test';
test('welcome columns, saved motion control and reduced motion',async({page},info)=>{
  await page.goto('/');
  await expect(page.getByRole('combobox',{name:'Language',exact:true})).toHaveCount(0);
  await expect(page.locator('.welcome-introduction .practice-help')).toHaveCount(1);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
  expect(await page.locator('.saathi-launcher .saathi-eyes').evaluate(e=>getComputedStyle(e).animationPlayState)).toBe('paused');
  await page.evaluate(()=>{delete (document as any).hidden;document.dispatchEvent(new Event('visibilitychange'));});
  if(info.project.name==='desktop'){
    const left=(await page.locator('.welcome-introduction').boundingBox())!,right=(await page.locator('.language-picker').boundingBox())!;
    expect(left.x+left.width).toBeLessThan(right.x);
  }
  await page.screenshot({path:info.outputPath('welcome.png'),fullPage:true});
  await page.getByRole('button',{name:'Ask Saathi',exact:true}).click();
  await expect(page.locator('.is-speaking')).toHaveCount(0);
  await page.getByLabel('Animate Saathi').uncheck();await page.reload();
  await page.getByRole('button',{name:'Ask Saathi',exact:true}).click();
  await expect(page.getByLabel('Animate Saathi')).not.toBeChecked();
  expect(await page.locator('.saathi-panel .saathi-eyes').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');
  await page.getByLabel('Animate Saathi').check();await page.emulateMedia({reducedMotion:'reduce'});
  expect(await page.locator('.saathi-panel .saathi-eyes').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');
  await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Ask Saathi',exact:true})).toBeFocused();
  await page.getByRole('button',{name:'Continue in English'}).click();
  await expect(page.getByRole('combobox',{name:'Language',exact:true})).toBeVisible();
  await expect(page.locator('.welcome-introduction')).toHaveCount(0);
});
test('speaking animation follows actual speech start and Stop',async({page})=>{
  await page.addInitScript(()=>{
    (window as any).SpeechSynthesisUtterance=class { text=''; };
    let active=false;
    Object.defineProperty(speechSynthesis,'speaking',{get:()=>active});
    Object.defineProperty(speechSynthesis,'paused',{get:()=>false});
    speechSynthesis.getVoices=()=>[{lang:'en-US',localService:true,name:'Test'} as SpeechSynthesisVoice];
    speechSynthesis.speak=(u)=>{active=true;Object.assign(window,{testUtterance:u});};
    speechSynthesis.cancel=()=>{active=false;};
  });
  await page.goto('/');await page.getByRole('button',{name:'Ask Saathi',exact:true}).click();
  await expect(page.locator('.is-speaking')).toHaveCount(0);
  await page.getByRole('button',{name:'Listen to reply'}).click();
  await page.evaluate(()=>(window as any).testUtterance.onstart({}));
  await expect(page.locator('.is-speaking')).toHaveCount(1);
  await page.getByRole('button',{name:'Stop reply audio'}).click();await expect(page.locator('.is-speaking')).toHaveCount(0);
});
