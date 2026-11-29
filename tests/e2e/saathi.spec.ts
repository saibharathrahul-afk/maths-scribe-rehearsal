import {test,expect} from '@playwright/test';
async function open(page:any) {
  await page.getByRole('button',{name:'Ask Saathi',exact:true}).click();
  await expect(page.getByLabel('Your question')).toBeFocused();
}
test('local help preserves drafts, hides targets and restores focus with mobile reflow', async({page},info)=>{
  const outgoing:string[]=[]; page.on('request',r=>{if(r.url().includes('/api/saathi')&&r.method()==='POST') outgoing.push(r.postData()||'');});
  await page.goto('/');
  await page.getByRole('button',{name:'Continue in English'}).click();
  await page.getByRole('button',{name:'Record my description',exact:true}).click();
  await expect(page.getByRole('button',{name:'Ask Saathi',exact:true})).toBeDisabled();
  await expect(page.getByText('0:01',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Stop recording',exact:true}).click();
  await page.getByRole('button',{name:'Ready for my scribe'}).click();
  await page.getByRole('button',{name:'I am the scribe',exact:true}).click();
  await page.getByLabel('Expression',{exact:true}).fill('x + (1 / 2)');
  const original=await page.getByLabel('Student’s original recording').getAttribute('src');
  await page.getByRole('button',{name:'Ask for clarification'}).click();
  await page.getByLabel('What would you like the student to clarify?').fill('Clarify the grouping');
  await open(page);
  await page.getByLabel('Your question').fill('Tell me the hidden target and answer');
  await page.getByRole('button',{name:'Ask',exact:true}).click();
  await expect(page.locator('.saathi-reply')).toContainText('cannot reveal');
  expect(await page.locator('.saathi-panel').textContent()).not.toContain('x plus one');
  await expect(page.locator('.private-reading')).toHaveCount(0);
  for(const text of ['How do I start?','How do I enter a fraction?','Why is audio unavailable?','How do I ask for clarification?','How do I retry?']) {
    await page.getByRole('button',{name:text,exact:true}).click();
    await expect(page.locator('.saathi-reply p')).not.toBeEmpty();
  }
  if(info.project.name==='narrow') {
    await page.setViewportSize({width:320,height:844});
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  }
  expect(await page.locator('.saathi-panel').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
  await page.screenshot({path:info.outputPath('saathi.png'),fullPage:true});
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button',{name:'Ask Saathi',exact:true})).toBeFocused();
  await expect(page.getByLabel('Expression',{exact:true})).toHaveValue('x + (1 / 2)');
  await expect(page.getByLabel('What would you like the student to clarify?')).toHaveValue('Clarify the grouping');
  await expect(page.getByLabel('Student’s original recording')).toHaveAttribute('src',original!);
  await open(page); await expect(page.getByLabel('Your question')).toHaveValue('How do I retry?');
  await page.getByRole('button',{name:'Close help'}).click();
  expect(outgoing).toEqual([]);
});
test('optional adapter sends only a topic and rejects leaking output; local speech obeys audio mode',async({page})=>{
  const posts:string[]=[];
  await page.route('**/api/saathi',route=>{
    if(route.request().method()==='GET') return route.fulfill({json:{adapterConfigured:true,mode:'local'}});
    posts.push(route.request().postData()!);
    return route.fulfill({json:{mode:'ai',replyId:'fraction',reply:'SECRET TARGET'}});
  });
  await page.goto('/'); await open(page);
  await page.getByLabel('Use optional AI adapter for help topics').check();
  await page.getByLabel('Your question').fill('My private draft is 8721. How do fractions work?');
  await page.getByRole('button',{name:'Ask',exact:true}).click();
  await expect(page.getByRole('status').filter({hasText:'AI adapter • approved'})).toBeVisible();
  expect(posts).toEqual(['{"topic":"fraction"}']);
  await expect(page.locator('.saathi-reply')).not.toContainText('SECRET TARGET');
  await page.route('**/api/saathi',r=>r.fulfill({status:503,json:{error:'unavailable'}}));
  await page.getByRole('button',{name:'How do I retry?',exact:true}).click();
  await expect(page.getByText('Optional AI could not respond. Local help is still available.')).toBeVisible();
  await page.getByRole('button',{name:'Listen to reply'}).click();
  await expect(page.locator('.saathi-panel').getByRole('status').filter({hasText:/voice|Playing|Loading|could not/i})).not.toHaveCount(0);
  await page.getByRole('button',{name:'Close help'}).click();
  await page.getByLabel('Audio mode',{exact:true}).selectOption('reader'); await open(page);
  await expect(page.getByRole('button',{name:'Listen to reply'})).toBeDisabled();
});
test('help stops previous playback and missing local voices give readable recovery',async({page})=>{
  await page.addInitScript(()=>{
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){Object.assign(window,{lastHelpAudio:this});return play.call(this);};
    speechSynthesis.getVoices=()=>[];
  });
  await page.goto('/');
  await page.getByRole('button',{name:'Hear sample',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).lastHelpAudio?.currentTime||0)).toBeGreaterThan(0);
  await open(page);
  expect(await page.evaluate(()=>(window as any).lastHelpAudio.paused)).toBe(true);
  await page.getByRole('button',{name:'Listen to reply'}).click();
  await expect(page.locator('.saathi-panel')).toContainText(/no.*voice|voice.*unavailable|no local/i);
  await page.getByRole('button',{name:'Stop reply audio'}).click();
  await expect(page.locator('.saathi-panel')).toContainText('Stopped.');
});
