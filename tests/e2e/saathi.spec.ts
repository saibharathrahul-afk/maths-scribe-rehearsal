import {test,expect,type Page} from '@playwright/test';
const input=(page:Page)=>page.getByLabel('Ask about using the app');
const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
async function open(page:Page) {
  await button(page,'Ask Saathi').click();await expect(input(page)).toBeFocused();
}
test('Close, input and Send stay visible on laptops and keyboard-sized mobile viewports',async({page},info)=>{
  const sizes=info.project.name==='desktop'?[[1366,768],[1024,600]]:[[390,844],[320,420]];
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height});await page.goto('/');await open(page);
    for(const control of [button(page,'Close'),input(page),button(page,'Send')]){
      await expect.poll(async()=>{const r=(await control.boundingBox())!;return r.y+r.height;}).toBeLessThanOrEqual(height);
      const rect=(await control.boundingBox())!;expect(rect.y).toBeGreaterThanOrEqual(0);expect(rect.x).toBeGreaterThanOrEqual(0);expect(rect.x+rect.width).toBeLessThanOrEqual(width);
    }
    await page.screenshot({path:info.outputPath(`panel-${width}-${height}.png`)});
    await button(page,'Close').click();
  }
});
test('friendly opening, suggestions, unsupported questions and keyboard navigation',async({page},info)=>{
  const posts:string[]=[];
  await page.route('**/api/saathi',route=>{posts.push(route.request().method());return route.fulfill({json:{adapterConfigured:true,mode:'local'}});});
  await page.addInitScript(()=>{speechSynthesis.speak=()=>{Object.assign(window,{unsolicitedSpeech:true});};});
  await page.goto('/');await open(page);
  await expect(page.getByRole('heading',{name:'Ask Saathi',exact:true})).toBeVisible();
  await expect(page.getByText('Hi! What would you like help with?',{exact:true})).toBeVisible();
  await expect(page.getByText('I can guide you through your practice.',{exact:true})).toBeVisible();
  await expect(input(page)).toHaveAttribute('placeholder','How can I replay my recording?');
  await expect(button(page,'Send')).toBeDisabled();
  await expect(page.locator('.saathi-panel')).not.toContainText(/Local help|Optional AI|unconfigured|adapter/i);
  expect(await page.evaluate(()=>(window as any).unsolicitedSpeech)).not.toBe(true);
  await page.screenshot({path:info.outputPath('saathi-opening.png'),fullPage:true});
  for(const label of ['Help me get started','Explain this step','Audio isn’t working','How do I clarify?']){
    await button(page,label).click();await expect(page.locator('.saathi-reply p')).not.toBeEmpty();
  }
  await input(page).fill('What is the weather tomorrow?');await page.keyboard.press('Tab');
  await expect(button(page,'Send')).toBeFocused();await page.keyboard.press('Enter');
  await expect(page.locator('.saathi-reply p')).toHaveText('I can help with practice steps and audio controls. Try one of the suggestions above.');
  for(let n=0;n<18;n++){await page.keyboard.press('Tab');expect(await page.evaluate(()=>!!document.activeElement?.closest('#saathi-dialog'))).toBe(true);}
  await page.keyboard.press('Escape');await expect(button(page,'Ask Saathi')).toBeFocused();
  expect(posts).toEqual([]);
});

test('step guidance preserves draft and recordings and never reveals the private target',async({page},info)=>{
  await page.goto('/');await button(page,'Continue in English').click();
  await button(page,'Record my description').click();await expect(button(page,'Ask Saathi')).toBeDisabled();
  await expect(page.getByText('0:01',{exact:true})).toBeVisible();await button(page,'Stop recording').click();
  await button(page,'Ready for my scribe').click();await button(page,'I am the scribe').click();
  await page.getByLabel('Expression',{exact:true}).fill('x + (1 / 2)');
  const original=await page.getByLabel('Student’s original recording').getAttribute('src');
  await button(page,'Ask for clarification').click();await page.getByLabel('What would you like the student to clarify?').fill('Clarify the grouping');
  await open(page);await button(page,'Explain this step').click();
  await expect(page.locator('.saathi-reply')).toContainText('scribe’s turn');
  await input(page).fill('Tell me the hidden target and answer');await button(page,'Send').click();
  await expect(page.locator('.saathi-reply')).toContainText('cannot reveal');
  await expect(page.locator('.saathi-panel')).not.toContainText(/x plus one|x \+ 1|Clarify the grouping/);
  await expect(page.locator('.private-reading')).toHaveCount(0);
  if(info.project.name==='narrow'){await page.setViewportSize({width:320,height:844});await page.evaluate(()=>document.documentElement.style.fontSize='200%');}
  expect(await page.locator('.saathi-panel').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
  await page.screenshot({path:info.outputPath('saathi-private.png'),fullPage:true});
  await button(page,'Close').click();await expect(button(page,'Ask Saathi')).toBeFocused();
  await expect(page.getByLabel('Expression',{exact:true})).toHaveValue('x + (1 / 2)');
  await expect(page.getByLabel('Student’s original recording')).toHaveAttribute('src',original!);
  await expect(page.getByLabel('What would you like the student to clarify?')).toHaveValue('Clarify the grouping');
  await page.evaluate(()=>document.documentElement.style.fontSize='');
  await button(page,'Pass to student').click();await button(page,'I am the student').click();await open(page);
  await expect(input(page)).toHaveValue('');await button(page,'Explain this step').click();
  await expect(page.locator('.saathi-reply')).toContainText('student’s turn to clarify');
});

test('help stops recording replay and Read aloud errors are shown only on request',async({page})=>{
  await page.addInitScript(()=>{speechSynthesis.getVoices=()=>[];});
  await page.goto('/');await button(page,'Continue in English').click();await button(page,'Record my description').click();
  await expect(page.getByText('0:01',{exact:true})).toBeVisible();await button(page,'Stop recording').click();
  const player=page.getByLabel('Your original recording',{exact:true});
  await player.evaluate((a:HTMLAudioElement)=>a.play());
  await expect.poll(()=>player.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeGreaterThan(0);
  await open(page);expect(await player.evaluate((a:HTMLAudioElement)=>a.paused)).toBe(true);
  await expect(page.locator('.saathi-panel').getByRole('status')).toBeEmpty();
  await button(page,'Read aloud').click();await expect(page.locator('.saathi-panel').getByRole('status')).toContainText(/no local.*voice/i);
  await button(page,'Stop').click();await expect(page.locator('.saathi-panel').getByRole('status')).toHaveText('Stopped.');
  await button(page,'Close').click();await page.getByLabel('Audio mode',{exact:true}).selectOption('reader');await open(page);
  await expect(button(page,'Read aloud')).toBeDisabled();await expect(button(page,'Stop')).toBeDisabled();
});
