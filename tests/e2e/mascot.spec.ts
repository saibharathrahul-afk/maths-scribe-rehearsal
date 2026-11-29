import {test,expect,type Page,type Locator} from '@playwright/test';
async function clearOf(page:Page,control:Locator){
  await control.scrollIntoViewIfNeeded();
  const a=(await control.boundingBox())!,b=(await page.getByRole('button',{name:'Ask Saathi',exact:true}).boundingBox())!;
  expect(a.x+a.width<=b.x || b.x+b.width<=a.x || a.y+a.height<=b.y || b.y+b.height<=a.y).toBe(true);
}
test('mascot clears practice controls and sheet retains keyboard access',async({page},info)=>{
  await page.addInitScript(()=>{speechSynthesis.speak=()=>{Object.assign(window,{unsolicited:true});};});
  for(const width of (info.project.name==='narrow'?[320,390,430]:[1024,1440])){
    await page.setViewportSize({width,height:844});await page.goto('/');
    const launcher=page.getByRole('button',{name:'Ask Saathi',exact:true});
    await clearOf(page,page.getByRole('button',{name:'Continue in English'}));
    await page.screenshot({path:info.outputPath(`launcher-${width}.png`),fullPage:true});
    await launcher.focus();await page.keyboard.press('Enter');
    await expect(launcher).toBeHidden();await expect(page.getByLabel('Ask about using the app')).toBeFocused();
    expect(await page.evaluate(()=>(window as any).unsolicited)).not.toBe(true);
    if(width<=430) await page.setViewportSize({width,height:420});
    const close=page.getByRole('button',{name:'Close'}), input=page.getByLabel('Ask about using the app');
    await input.fill('How do I start?');
    for(const control of [close,input]){
      await expect.poll(async()=>{const r=(await control.boundingBox())!;return r.y+r.height;}).toBeLessThanOrEqual(width<=430?421:845);
      expect((await control.boundingBox())!.y).toBeGreaterThanOrEqual(0);
    }
    await page.screenshot({path:info.outputPath(`panel-${width}.png`),fullPage:true});
    await page.keyboard.press('Escape');await expect(launcher).toBeFocused();
  }
  await page.setViewportSize({width:info.project.name==='narrow'?320:1024,height:844});
  await page.goto('/');await page.getByRole('button',{name:'Continue in English'}).click();
  await clearOf(page,page.getByRole('button',{name:'Record my description',exact:true}));
  await page.getByRole('button',{name:'Record my description',exact:true}).click();
  await expect(page.getByText('0:01',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Stop recording',exact:true}).click();
  await page.getByRole('button',{name:'Ready for my scribe'}).click();await page.getByRole('button',{name:'I am the scribe',exact:true}).click();
  await page.getByLabel('Expression',{exact:true}).fill('x + (1 / 2)');await page.getByRole('button',{name:'Review my entry'}).click();await page.getByRole('button',{name:'Confirm and compare'}).click();
  await clearOf(page,page.getByRole('button',{name:'Try the same expression again'}));
});
