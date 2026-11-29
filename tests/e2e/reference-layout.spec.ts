import {test,expect} from '@playwright/test';
test('responsive interface and independent language samples',async({page},info)=>{
  await page.addInitScript(()=>{const original=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){Object.assign(window,{sampleAudio:this});return original.call(this);};});
  for(const width of (info.project.name==='desktop'?[1440,768]:[320])){
    await page.setViewportSize({width,height:900});await page.goto('/');
    await expect(page.locator('.progress li')).toHaveCount(4);
    await expect(page.locator('.progress [aria-current]')).toHaveCount(0);
    await expect(page.locator('.role-illustrations img')).toHaveCount(2);
    await expect(page.getByRole('radio',{name:/English/})).toBeChecked();
    await page.getByRole('button',{name:'Hear Tamil sample',exact:true}).click();
    await expect.poll(()=>page.evaluate(()=>(window as any).sampleAudio?.currentTime||0)).toBeGreaterThan(0);
    expect(await page.evaluate(()=>(window as any).sampleAudio.src)).toContain('/audio/ta-IN/');
    await expect(page.getByRole('radio',{name:/English/})).toBeChecked();
    await page.getByRole('button',{name:'Stop audio',exact:true}).click();
    expect(await page.evaluate(()=>(window as any).sampleAudio.paused)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    expect(await page.locator('#root').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
    for(const button of await page.locator('.sample-button').all()){const r=(await button.boundingBox())!;expect(r.width).toBeGreaterThanOrEqual(44);expect(r.height).toBeGreaterThanOrEqual(44);}
    await page.screenshot({path:info.outputPath(`welcome-${width}.png`),fullPage:true});
    await page.getByRole('button',{name:'Continue in English'}).scrollIntoViewIfNeeded();
    await page.screenshot({path:info.outputPath(`picker-${width}.png`),fullPage:true});
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    expect(await page.locator('#root').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
    const mascot=(await page.getByRole('button',{name:'Ask Saathi',exact:true}).boundingBox())!;
    expect(mascot.x).toBeGreaterThanOrEqual(0);expect(mascot.x+mascot.width).toBeLessThanOrEqual(width);
    await page.screenshot({path:info.outputPath(`text-200-${width}.png`),fullPage:true});
  }
});
