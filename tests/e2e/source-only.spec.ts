import { test, expect } from '@playwright/test';
test.skip(process.env.SOURCE_ONLY_TEST !== '1', 'Run against a clean Git source build with no bundled media');
test('omitted audio is disclosed in every language without missing-media requests or false Playing', async ({ page }) => {
  const missing: string[] = [], errors: string[] = [];
  page.on('request', r => { if (/\.(wav|mp3)(?:\?|$)/.test(r.url())) missing.push(r.url()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', {configurable:true,value:{getVoices:()=>[],cancel(){},addEventListener(){},removeEventListener(){}}}));
  await page.goto('/');
  for (const language of ['English','Kannada','Tamil','Telugu','Malayalam']) {
    await page.getByRole('radio', {name:new RegExp(language)}).check();
    await expect(page.getByRole('status').filter({hasText:'This build includes 0 practice audio files'})).toBeVisible();
    await page.getByRole('button', {name:'Hear sample',exact:true}).click();
    await expect(page.getByRole('status').filter({hasText:'This build includes 0 practice audio files'})).toBeVisible();
    await expect(page.locator('.audio-status')).not.toContainText(/Playing|Loading/i);
  }
  expect(missing).toEqual([]); expect(errors).toEqual([]);
});

test('source-only recording, replay, private handoff, clarification, mismatch, retry and success', async ({page}) => {
  const errors: string[]=[];page.on('pageerror', e=>errors.push(e.message));
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', {configurable:true,value:{getVoices:()=>[],cancel(){},addEventListener(){},removeEventListener(){}}}));
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const record=async(reply=false)=>{
    await button(reply?'Record my reply':'Record my description').click();
    await expect(page.getByText('0:01',{exact:true})).toBeVisible();
    await button('Stop recording').click();
    await button(reply?'Send reply back to scribe':'Ready for my scribe').waitFor();
  };
  await page.goto('/');await button('Continue in English').click();await button('I’m ready for private listening').click();
  await button('Play whole expression').click();
  await expect(page.getByRole('status').filter({hasText:/No local English voice/})).toBeVisible();
  await record();
  await page.getByLabel('Your original recording',{exact:true}).evaluate((a:HTMLAudioElement)=>a.play());
  await expect.poll(()=>page.locator('audio').evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeGreaterThan(0);
  await button('Ready for my scribe').click();await button('I am the scribe').click();
  expect(await page.locator('.private-reading').count()).toBe(0);
  const clip=await page.getByLabel('Student’s original recording').getAttribute('src');
  await page.getByLabel('Expression',{exact:true}).fill('x + (1 / 2)');
  await button('Ask for clarification').click();
  await page.getByLabel('What would you like the student to clarify?').fill('Does two divide the whole sum?');
  await button('Pass to student').click();await button('I am the student').click();await record(true);
  await button('Send reply back to scribe').click();await button('I am the scribe').click();
  await expect(page.getByLabel('Expression',{exact:true})).toHaveValue('x + (1 / 2)');
  await expect(page.getByLabel('Student’s original recording')).toHaveAttribute('src',clip!);
  await expect(page.getByLabel('Clarification reply 1')).toBeVisible();
  await button('Review my entry').click();await button('Confirm and compare').click();
  await expect(page.getByText('The target divides the whole sum by two. Your entry divides only the one by two.',{exact:true})).toBeVisible();
  await button('Listen to feedback').click();
  await expect(page.getByRole('status').filter({hasText:/No local English voice/})).toBeVisible();
  await button('Try the same expression again').click();await button('I’m ready to explore privately').click();
  await record();await button('Ready for my scribe').click();await button('I am the scribe').click();
  await expect(page.getByLabel('Expression',{exact:true})).toHaveValue('');
  await page.getByLabel('Expression',{exact:true}).fill('(x + 1) / 2');
  await button('Review my entry').click();await button('Confirm and compare').click();
  await expect(page.getByText('Your entry matches the target.',{exact:true})).toBeVisible();
  expect(errors).toEqual([]);
});

test('source-only narration uses a matching local voice when available (simulated synthesis)', async ({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class { text:string; constructor(text:string){this.text=text;} }});
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{localService:true,lang:'en-US'}],cancel(){},addEventListener(){},removeEventListener(){},speak(u:any){Object.assign(window,{spokenText:u.text});u.onstart?.();}}});
  });
  await page.goto('/');await page.getByRole('button',{name:'Hear sample',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).spokenText)).toBe('Explore privately, describe your expression, then pass the device to your human scribe.');
  await expect(page.getByRole('status').filter({hasText:/Playing English/})).toBeVisible();
  await page.getByRole('button',{name:'Stop audio',exact:true}).click();
});
