import { arabicGlyphs } from './arabic-glyphs';
import { FRAME_RATES,gridFor,backingDpr,nextRate } from './ascii-quality';
import { extraStudies,isExtraStudy,createStudyField } from './ascii-studies';
const palette=['#458588','#83a598','#8ec07c','#b8bb26','#fabd2f','#d3869b','#ebdbb2'];
const glyphs=' .:-=+*#%@';
const STORAGE='alsiniz-motion-paused';
const EFFECT_STORAGE='alsiniz-ascii-study';
const GLYPH_STORAGE='alsiniz-glyph-set';
const modes=['interference','signal',...extraStudies];
const ribbonColours=[3,5,1];
export function initMotion(){
 const button=document.querySelector<HTMLButtonElement>('#motion-toggle');
 const stage=document.querySelector<HTMLElement>('[data-signal]');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=false;
 try{paused=localStorage.getItem(STORAGE)==='1'}catch{}
 let refresh=()=>{};
 function sync(){if(button){button.hidden=media.matches?false:!stage;button.textContent=media.matches?'Motion off (system)':paused?'Resume motion':'Pause motion';button.disabled=media.matches;button.setAttribute('aria-pressed',String(paused||media.matches))}refresh()}
 if(!stage){if(button)button.hidden=true;return}
 button?.addEventListener('click',()=>{paused=!paused;try{localStorage.setItem(STORAGE,paused?'1':'0')}catch{}sync()});
 media.addEventListener('change',sync);
 const canvas=stage.querySelector('canvas')!,still=stage.querySelector('pre')!,ctx=canvas.getContext('2d',{alpha:false});
 const status=document.querySelector<HTMLElement>('[data-signal-status]');
 if(!ctx)return;
 let arabicPaths:Path2D[]|null=null;
 try{if(typeof Path2D==='function')arabicPaths=arabicGlyphs.map(d=>new Path2D(d))}catch{}
 let glyphSet='latin',latinReady=false;
 const glyphSelector=document.querySelector<HTMLSelectElement>('[data-glyph-set]');
 try{if(arabicPaths&&localStorage.getItem(GLYPH_STORAGE)==='arabic')glyphSet='arabic'}catch{}
 const selector=document.querySelector<HTMLSelectElement>('[data-effect]');
 let effect='interference';try{const saved=localStorage.getItem(EFFECT_STORAGE);if(saved&&modes.includes(saved))effect=saved}catch{}
 let visible=false,ready=glyphSet==='arabic',frame=0,timer=0,last=0,t=0,cols=0,rows=0,tier=0,slow=0,fast=0;
 let atlas:HTMLCanvasElement|null=null,gw=0,gh=0,atlasSet='',layoutDpr=0,layoutWidth=0,layoutHeight=0;
 let xs=new Float32Array(0),ys=new Float32Array(0),y1sq=new Float32Array(0),y2sq=new Float32Array(0),x1sq=new Float32Array(0),x2sq=new Float32Array(0);
 let centers=new Float32Array(0),widths=new Float32Array(0),signalY=new Float32Array(0);
 let studyField:ReturnType<typeof createStudyField>|null=null;
 const permitted=()=>ready&&visible&&!paused&&!media.matches&&!document.hidden;
 function stop(){if(frame)cancelAnimationFrame(frame);if(timer)clearTimeout(timer);frame=timer=last=0}
 function resetRate(){tier=slow=fast=0;last=0}
 if(selector){
  selector.value=effect;selector.closest<HTMLElement>('label')!.hidden=false;
  selector.addEventListener('change',()=>{if(!modes.includes(selector.value))return;effect=selector.value;try{localStorage.setItem(EFFECT_STORAGE,effect)}catch{}t=0;stop();resetRate();refresh()});
 }
 if(glyphSelector&&arabicPaths){
  glyphSelector.value=glyphSet;glyphSelector.closest<HTMLElement>('label')!.hidden=false;
  glyphSelector.addEventListener('change',()=>{
   glyphSet=glyphSelector.value==='arabic'?'arabic':'latin';
   try{localStorage.setItem(GLYPH_STORAGE,glyphSet)}catch{}
   ready=glyphSet==='arabic'||latinReady;
   stop();resetRate();refresh();
  });
 }
 function resize(){
  const w=Math.round(stage!.clientWidth),h=Math.round(stage!.clientHeight);if(w<1||h<1)return false;
  const dpr=backingDpr(devicePixelRatio);
  const layoutChanged=w!==layoutWidth||h!==layoutHeight||dpr!==layoutDpr;
  if(!layoutChanged&&atlas&&atlasSet===glyphSet)return true;
  if(layoutChanged){
   layoutWidth=w;layoutHeight=h;layoutDpr=dpr;
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   ({cols,rows}=gridFor(w,h));
   const scale=Math.min(w,h)*.43;
   xs=Float32Array.from({length:cols},(_,x)=>((x+.5)*w/cols-w/2)/scale);
   ys=Float32Array.from({length:rows},(_,y)=>((y+.5)*h/rows-h/2)/scale);
   studyField=createStudyField(xs,ys);
   y1sq=Float32Array.from(ys,y=>(y+.13)**2);
   y2sq=Float32Array.from(ys,y=>(y-.13)**2);
   x1sq=new Float32Array(cols);x2sq=new Float32Array(cols);
   centers=new Float32Array(cols*3);widths=new Float32Array(cols*3);
   signalY=Float32Array.from({length:rows},(_,y)=>((y+.5)/rows-.5)*2);
  }
  gw=Math.ceil(canvas.width/cols);gh=Math.ceil(canvas.height/rows);
  atlas=document.createElement('canvas');atlas.width=gw*glyphs.length;atlas.height=gh*palette.length;
  const a=atlas.getContext('2d');if(!a){atlas=null;return false}
  a.textAlign='center';a.textBaseline='middle';a.font=Math.max(5,Math.floor(Math.min(gw/.60,gh)*.88))+'px Hack,monospace';
  for(let c=0;c<palette.length;c++){
   a.fillStyle=palette[c];
   for(let g=1;g<glyphs.length;g++){
    if(glyphSet==='arabic'&&arabicPaths){
     // True Bold outlines, fitted slightly larger within the existing cell.
     const size=Math.min(gw,gh)*1.08,scale=size/100;
     a.setTransform(scale,0,0,scale,g*gw+(gw-size)/2,c*gh+(gh-size)/2);
     a.fill(arabicPaths[g]);a.setTransform(1,0,0,1,0,0);
    }else a.fillText(glyphs[g],(g+.5)*gw,(c+.5)*gh);
   }
  }
  atlasSet=glyphSet;return true;
 }
 function draw(){
  if(!atlas||!cols||!rows)return;
  const w=canvas.width,h=canvas.height,dx=w/cols,dy=h/rows;
  const signal=effect==='signal',phase=t*2;
  const extra=isExtraStudy(effect)?effect:null;
  if(signal){
   for(let x=0;x<cols;x++){
    const xx=((x+.5)/cols-.5)*2;
    for(let k=0;k<3;k++){
     const p=t*.72+k*2.094,j=x*3+k;
     centers[j]=.56*Math.sin(xx*6.2+p)+.19*Math.sin(xx*11.5-p*.6)+.17*(k-1);
     widths[j]=.16+.04*Math.cos(xx*3+p);
    }
   }
  }else if(extra){
   studyField!.prepare(extra,t);
  }else{
   const shift=.63+.12*Math.sin(t*.4);
   for(let x=0;x<cols;x++){x1sq[x]=(xs[x]+shift)**2;x2sq[x]=(xs[x]-shift)**2}
  }
  ctx!.fillStyle='#1d2021';ctx!.fillRect(0,0,w,h);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   let l=0,c=0;
   if(signal){
    for(let k=0;k<3;k++){
     const j=x*3+k,d=Math.abs(signalY[y]-centers[j]),width=widths[j];
     if(d>width)continue;
     const v=1-d/width;
     if(v>l){l=v;c=ribbonColours[k]}
    }
   }else if(extra){
    const v=studyField!.sample(x,y);
    if(extra==='chladni'){
     l=1-Math.abs(v)*3.5;c=l>.8?6:l>.5?3:1;
    }else if(extra==='moire'){
     l=(Math.abs(v)-.26)/.74;c=v>0?(l>.7?1:0):(l>.7?5:2);
    }else{
     l=(Math.abs(v)-.24)/.76;c=v>0?(l>.7?4:3):(l>.7?5:1);
    }
   }else{
    const r1=Math.sqrt(x1sq[x]+y1sq[y]),r2=Math.sqrt(x2sq[x]+y2sq[y]);
    const v=(Math.sin(r1*13-phase)+Math.sin(r2*13-phase))*.5;
    if(Math.abs(v)<.28)continue;
    l=(Math.abs(v)-.28)/.72;
    c=v>0?(l>.7?4:3):(l>.7?5:1);
   }
   if(l<.08)continue;
   const g=Math.max(1,Math.min(9,Math.floor(l*9)));
   ctx!.drawImage(atlas,g*gw,c*gh,gw,gh,x*dx,y*dy,dx,dy);
  }
 }
 function schedule(){
  if(!permitted()||timer||frame)return;
  // Sleep between frames instead of waking at the display's refresh rate.
  const delay=Math.max(0,1000/FRAME_RATES[tier]-(performance.now()-last)-4);
  timer=window.setTimeout(()=>{timer=0;if(permitted())frame=requestAnimationFrame(tick)},delay);
 }
 function tick(ms:number){
  frame=0;if(!permitted())return;
  const elapsed=last?ms-last:0;
  last=ms;t+=Math.min(250,elapsed)/1000;
  const begin=performance.now();draw();const cost=performance.now()-begin;
  // Only temporal quality adapts. Never drop cells in response to a slow frame.
  if(cost>9||elapsed>1000/FRAME_RATES[tier]*1.9){slow++;fast=0}
  else if(cost<4){fast++;slow=Math.max(0,slow-1)}
  else{slow=Math.max(0,slow-1);fast=0}
  if(slow>=12){tier=nextRate(tier,1);slow=fast=0}
  if(fast>=180){tier=nextRate(tier,-1);slow=fast=0}
  schedule();
 }
 refresh=()=>{
  if(!ready||!visible||document.hidden){
   stop();canvas.hidden=true;still.hidden=false;if(status)status.textContent='STATIC';return
  }
  if(!resize()){stop();canvas.hidden=true;still.hidden=false;if(status)status.textContent='STATIC';return}
  canvas.hidden=false;still.hidden=true;
  if(permitted()){
   if(!frame&&!timer){draw();last=performance.now();schedule()}
   if(status)status.textContent='LIVE';
  }else{
   stop();draw();if(status)status.textContent='STATIC';
  }
 };
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refresh()},{threshold:0});observer.observe(stage);
 const ro=new ResizeObserver(()=>{if(ready&&visible&&!document.hidden){if(resize())draw()}});ro.observe(stage);
 document.addEventListener('visibilitychange',refresh);
 document.fonts?.load('12px Hack').then(fonts=>{latinReady=fonts.length>0;if(glyphSet==='latin'){ready=latinReady;refresh()}}).catch(()=>{});
 sync();
}
