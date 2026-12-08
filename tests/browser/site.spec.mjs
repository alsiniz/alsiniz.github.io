import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const routes=['/','/software/','/software/lysnav/','/software/lysnav/plasma/','/software/lysnav/windows/','/software/input-etch/','/software/chromapact/','/software/chromapact/privacy/','/photography/','/photography/35mm/','/film/','/about/'];
test('core pages render without horizontal overflow or runtime errors',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const failed=[];page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:4321/')&&r.status()>=400)failed.push(r.url())});
 for(const route of routes){
  const response=await page.goto(route);expect(response.status()).toBe(200);
  await expect(page.locator('main')).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
 expect(errors).toEqual([]);expect(failed).toEqual([]);
});
test('viewer opens, changes photographs, closes and restores focus',async({page})=>{
 await page.goto('/photography/35mm/');
 const trigger=page.locator('button[data-photo-open]').first(),dialog=page.getByRole('dialog');
 await trigger.click();await expect(dialog).toBeVisible();
 await expect(page.locator('[data-viewer-count]')).toHaveText('01 / 02');
 await expect.poll(()=>page.locator('[data-viewer-image]').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
 const next=page.getByRole('button',{name:'Next photograph'}),prev=page.getByRole('button',{name:'Previous photograph'});
 await next.focus();await next.click();
 await expect(page.locator('[data-viewer-count]')).toHaveText('02 / 02');
 await expect(next).toBeDisabled();await expect(prev).toBeFocused();
 await page.keyboard.press('ArrowLeft');await expect(page.locator('[data-viewer-count]')).toHaveText('01 / 02');
 await expect(prev).toBeDisabled();await expect(next).toBeFocused();
 await page.keyboard.press('ArrowRight');await expect(page.locator('[data-viewer-count]')).toHaveText('02 / 02');
 await page.getByRole('button',{name:'Close photograph viewer'}).click();
 await expect(dialog).not.toBeVisible();await expect(trigger).toBeFocused();
 await trigger.click();await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();
});
test('all five effects and both glyph sets persist; reduced motion and pause work',async({page})=>{
 await page.goto('/');
 const mode=page.locator('[data-effect]'),glyph=page.locator('[data-glyph-set]'),status=page.locator('[data-signal-status]');
 await expect(mode).toHaveValue('interference');await expect(status).toHaveText('LIVE');
 for(const value of ['signal','chladni','moire','phase-lattice','interference']){
  await mode.selectOption(value);await expect(status).toHaveText('LIVE');
 }
 await glyph.selectOption('arabic');await mode.selectOption('moire');
 await page.reload();await expect(mode).toHaveValue('moire');await expect(glyph).toHaveValue('arabic');
 await page.locator('#motion-toggle').click();await expect(status).toHaveText('STATIC');
 await page.reload();await expect(page.locator('#motion-toggle')).toHaveText('Resume motion');
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('#motion-toggle')).toBeDisabled();
 await expect(status).toHaveText('STATIC');
});
test('keyboard-accessible navigation and WCAG A/AA automated audit',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='chromium','Single representative engine for axe');
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const route of ['/','/software/','/photography/35mm/','/software/chromapact/','/software/chromapact/privacy/','/software/lysnav/','/software/lysnav/plasma/','/software/lysnav/windows/','/software/input-etch/']){
  await page.goto(route);await page.evaluate(()=>document.fonts.ready);
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 }
});
test('old collection address redirects',async({page})=>{
 await page.goto('/photography/maryam-analogue-study/');
 await expect(page).toHaveURL(/\/photography\/35mm\/$/);
});
test('no-JS gallery remains readable',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});
 try{const page=await context.newPage();await page.goto('http://127.0.0.1:4321/photography/35mm/');await expect(page.locator('h1')).toHaveText('~/photography/35mm/');await expect(page.locator('button[data-photo-open]').first()).toBeDisabled();await expect(page.locator('.exhibit-photo img').first()).toBeVisible()}finally{await context.close()}
});

test('Chromapact product and privacy navigation works without JavaScript',async({browser},info)=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:info.project.name==='mobile'?{width:320,height:700}:{width:1280,height:800}});
 try{
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4321/');
  await page.getByRole('link',{name:'View Chromapact →'}).click();
  await expect(page).toHaveURL(/\/software\/chromapact\/$/);
  await expect(page.getByRole('heading',{name:'Chromapact',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Privacy Policy',exact:true}).click();
  await expect(page).toHaveURL(/\/software\/chromapact\/privacy\/$/);
  await expect(page.getByRole('heading',{name:'Chromapact Privacy Policy',exact:true})).toBeVisible();
  await expect(page.locator('.policy-copy h2')).toHaveCount(6);
  await expect(page.locator('.policy-copy a[href="mailto:support@alsiniz.com"]')).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://www.alsiniz.com/software/chromapact/privacy/');
  // No-JS contexts must not await browser-side promises. Check actual layout through Playwright.
  const bounds=await page.locator('.policy-copy').boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x+bounds.width).toBeLessThanOrEqual(page.viewportSize().width+1);
 }finally{await context.close()}
});

 test('approved Chromapact branding loads and stays aligned at desktop and mobile widths',async({page},info)=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const logo='/images/projects/chromapact-website.svg';
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:800});
   for(const route of ['/','/software/','/software/chromapact/','/software/chromapact/privacy/']){
    await page.goto(route);await page.evaluate(()=>document.fonts.ready);
    const mark=page.locator('img[src="'+logo+'"]');await expect(mark).toHaveCount(1);
    await expect.poll(()=>mark.evaluate(img=>img.complete&&img.naturalWidth===64&&img.naturalHeight===64)).toBe(true);
    const bounds=await mark.boundingBox();expect(bounds).not.toBeNull();expect(Math.abs(bounds.width-(route==='/'||route==='/software/'||width<=620?72:96))).toBeLessThanOrEqual(0.01);expect(Math.abs(bounds.height-bounds.width)).toBeLessThanOrEqual(0.01);
    if(route==='/'||route==='/software/'){
     const tile=mark.locator('xpath=ancestor::article');const tileBounds=await tile.boundingBox();expect(Math.abs(bounds.x+bounds.width/2-(tileBounds.x+tileBounds.width/2))).toBeLessThanOrEqual(1);
     for(const other of await page.locator('.projectmark').all()){const b=await other.boundingBox();expect(Math.abs(b.width-bounds.width)).toBeLessThanOrEqual(0.01);expect(Math.abs(b.height-bounds.height)).toBeLessThanOrEqual(0.01)}
    }else{
     await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content','https://www.alsiniz.com/images/projects/chromapact-original-image-256.png');
     await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content','https://www.alsiniz.com/images/projects/chromapact-original-image-256.png');
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    if(info.project.name==='chromium')await info.attach('chromapact-'+(route.replace(/[^a-z]+/g,'-')||'home')+'-'+width,{body:await mark.screenshot(),contentType:'image/png'});
   }
  }
  const response=await page.request.get('/images/projects/chromapact-original-image-256.png');expect(response.ok()).toBe(true);expect(response.headers()['content-type']).toContain('image/png');
 });

 test('footer centres GitHub and revision independently of side labels and motion state',async({page})=>{
  const check=async()=>{
   const footer=await page.locator('footer').boundingBox();
   const centre=footer.x+footer.width/2;
   for(const selector of ['.footer-github','.build-revision']){
    const box=await page.locator(selector).boundingBox();
    expect(Math.abs(box.x+box.width/2-centre)).toBeLessThanOrEqual(1);
   }
   const left=await page.locator('.footer-copyright').boundingBox();
   const middle=await page.locator('.footer-github').boundingBox();
   const right=await page.locator('.footer-eof').boundingBox();
   expect(left.x+left.width).toBeLessThanOrEqual(middle.x);
   expect(middle.x+middle.width).toBeLessThanOrEqual(right.x);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  };
  await page.goto('/');await page.evaluate(()=>document.fonts.ready);
  for(const width of [320,540,768,1280]){
   await page.setViewportSize({width,height:800});await check();
  }
  await page.locator('#motion-toggle').click();await check();
  await page.setViewportSize({width:320,height:700});await check();
  await page.goto('/software/chromapact/privacy/');await page.evaluate(()=>document.fonts.ready);await check();
 });

test('software edition navigation and README content work without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:800}});
 try{
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4321/');
  await page.getByRole('link',{name:'View Lysnav →'}).click();
  await expect(page.getByRole('heading',{name:'Lysnav',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Documentation',exact:true}).first().click();
  await expect(page.getByRole('heading',{name:'Lysnav for KDE Plasma',exact:true})).toBeVisible();
  await expect(page.locator('.readme-copy')).toBeVisible();
  await expect(page.getByRole('heading',{name:'Requirements',exact:true})).toBeVisible();
  await expect(page.locator('.edition-switch a[aria-current="page"]')).toHaveText('KDE Plasma');
  await page.locator('.edition-switch').getByRole('link',{name:'Windows'}).click();
  await expect(page.getByRole('heading',{name:'Lysnav for Windows',exact:true})).toBeVisible();
  await expect(page.locator('.edition-switch a[aria-current="page"]')).toHaveText('Windows');
  await expect(page.locator('.readme-copy')).toBeVisible();
  await page.goto('http://127.0.0.1:4321/software/');
  await page.getByRole('link',{name:'View Input Etch →'}).click();
  await expect(page.getByRole('heading',{name:'Input Etch',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Try Input Etch',exact:true})).toBeVisible();
  await expect(page.locator('.readme-source')).toContainText('alsiniz/Input-Etch/README.md');
  const bounds=await page.locator('.readme-copy').boundingBox();expect(bounds.x+bounds.width).toBeLessThanOrEqual(321);
 }finally{await context.close()}
});
test('README screenshots and layout fit on desktop and narrow mobile',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [320,1280]){
  await page.setViewportSize({width,height:800});
  for(const route of ['/software/lysnav/','/software/lysnav/plasma/','/software/lysnav/windows/','/software/input-etch/','/software/chromapact/']){
   await page.goto(route);await page.evaluate(()=>document.fonts.ready);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
   const image=page.locator('.readme-copy img').first();
   if(await image.count()){await image.scrollIntoViewIfNeeded();await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true)}
  }
 }
});
