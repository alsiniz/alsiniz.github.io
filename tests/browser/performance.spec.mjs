import {test,expect} from '@playwright/test';
test('renderer stops drawing offscreen and keeps bounded JS heap',async({page},info)=>{
 test.skip(info.project.name!=='chromium','Chromium CDP heap sampling');
 await page.addInitScript(()=>{
  const original=CanvasRenderingContext2D.prototype.fillRect,draw=CanvasRenderingContext2D.prototype.drawImage;
  window.__frames=[];
  let frame;
  CanvasRenderingContext2D.prototype.fillRect=function(...args){
   if(this.canvas.matches('[data-signal] canvas')){frame={start:performance.now(),cost:0};window.__frames.push(frame);if(window.__frames.length>512)window.__frames.shift()}
   return original.apply(this,args);
  };
  CanvasRenderingContext2D.prototype.drawImage=function(...args){
   const result=draw.apply(this,args);
   if(frame&&this.canvas.matches('[data-signal] canvas'))frame.cost=performance.now()-frame.start;
   return result;
  };
 });
 await page.goto('/');await expect(page.locator('[data-signal-status]')).toHaveText('LIVE');
 await expect.poll(()=>page.evaluate(()=>window.__frames.length)).toBeGreaterThan(8);
 const client=await page.context().newCDPSession(page);
 const heap=async()=>{await client.send('HeapProfiler.collectGarbage');return (await client.send('Runtime.getHeapUsage')).usedSize};
 const before=await heap();
 for(let i=0;i<4;i++)for(const mode of ['signal','chladni','moire','phase-lattice','interference'])await page.locator('[data-effect]').selectOption(mode);
 await page.waitForTimeout(1500);
 const samples=await page.evaluate(()=>window.__frames.map(f=>f.cost).filter(n=>n>0).sort((a,b)=>a-b));
 expect(samples.length).toBeGreaterThan(8);
 const p95=samples[Math.floor((samples.length-1)*.95)];
 expect(p95).toBeLessThan(35); // generous hosted-runner regression ceiling, not phone/GPU benchmark
 const after=await heap();expect(after-before).toBeLessThan(8*1024*1024);
 await page.locator('footer').scrollIntoViewIfNeeded();await expect(page.locator('[data-signal-status]')).toHaveText('STATIC');
 await page.waitForTimeout(300);
 const count=await page.evaluate(()=>window.__frames.length);await page.waitForTimeout(400);
 expect(await page.evaluate(()=>window.__frames.length)).toBe(count);
 await info.attach('renderer-metrics',{body:JSON.stringify({p95SubmissionMs:p95,heapGrowthBytes:after-before,samples:samples.length}),contentType:'application/json'});
});
test('paused hero is visually stable',async({page},info)=>{
 test.skip(info.project.name!=='chromium','Representative screenshot');
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.evaluate(()=>document.fonts.ready);
 await expect(page.locator('[data-signal-status]')).toHaveText('STATIC');
 const hero=page.locator('.terminal-hero');await expect(hero.locator('canvas')).toBeVisible();
 const first=await hero.screenshot();await page.waitForTimeout(300);const second=await hero.screenshot();
 expect(second.equals(first)).toBe(true);
 await info.attach('paused-hero',{body:first,contentType:'image/png'});
});
