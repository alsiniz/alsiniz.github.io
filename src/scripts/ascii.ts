import { arabicGlyphs } from './arabic-glyphs';
const palette=['#458588','#83a598','#8ec07c','#b8bb26','#fabd2f','#d3869b','#ebdbb2'];
const glyphs=' .:-=+*#%@';
const STORAGE='alsiniz-motion-paused';
const EFFECT_STORAGE='alsiniz-ascii-study';
const GLYPH_STORAGE='alsiniz-glyph-set';
const modes=['signal','interference'];
export function initMotion(){
 const button=document.querySelector<HTMLButtonElement>('#motion-toggle');
 const stage=document.querySelector<HTMLElement>('[data-signal]');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=false;
 try{paused=localStorage.getItem(STORAGE)==='1'}catch{}
 let refresh=()=>{};
 function sync(){if(button){button.hidden=false;button.textContent=media.matches?'Motion off (system)':paused?'Resume motion':'Pause motion';button.disabled=media.matches;button.setAttribute('aria-pressed',String(paused||media.matches))}refresh()}
 button?.addEventListener('click',()=>{paused=!paused;try{localStorage.setItem(STORAGE,paused?'1':'0')}catch{}sync()});
 media.addEventListener('change',sync);
 if(!stage){if(button)button.hidden=true;return}
 const canvas=stage.querySelector('canvas')!,still=stage.querySelector('pre')!,ctx=canvas.getContext('2d');
 const status=document.querySelector<HTMLElement>('[data-signal-status]');
 if(!ctx)return;
 let arabicPaths:Path2D[]|null=null;
 try{if(typeof Path2D==='function')arabicPaths=arabicGlyphs.map(d=>new Path2D(d))}catch{}
 let glyphSet='latin',latinReady=false;
 const glyphSelector=document.querySelector<HTMLSelectElement>('[data-glyph-set]');
 try{if(arabicPaths&&localStorage.getItem(GLYPH_STORAGE)==='arabic')glyphSet='arabic'}catch{}
 const selector=document.querySelector<HTMLSelectElement>('[data-effect]');
 let effect='signal';try{const saved=localStorage.getItem(EFFECT_STORAGE);if(saved&&modes.includes(saved))effect=saved}catch{}
 if(selector){selector.value=effect;selector.closest<HTMLElement>('label')!.hidden=false;selector.addEventListener('change',()=>{if(!modes.includes(selector.value))return;effect=selector.value;try{localStorage.setItem(EFFECT_STORAGE,effect)}catch{}t=0;refresh();if(ready&&visible&&!document.hidden){resize();draw();canvas.hidden=false;still.hidden=true;}})}
 let visible=false,ready=glyphSet==='arabic',frame=0,last=0,t=0,cols=0,rows=0,fps=24,slow=0,fast=0,quality=1,atlas:HTMLCanvasElement|null=null,gw=0,gh=0;
 const permitted=()=>ready&&visible&&!paused&&!media.matches&&!document.hidden;
 if(glyphSelector&&arabicPaths){
  glyphSelector.value=glyphSet;
  glyphSelector.closest<HTMLElement>('label')!.hidden=false;
  glyphSelector.addEventListener('change',()=>{
   glyphSet=glyphSelector.value==='arabic'?'arabic':'latin';
   try{localStorage.setItem(GLYPH_STORAGE,glyphSet)}catch{}
   ready=glyphSet==='arabic'||latinReady;
   if(frame)cancelAnimationFrame(frame);frame=0;last=0;
   quality=1;fps=24;slow=fast=0;
   refresh();
  });
 }
 function resize(){
  const w=Math.round(stage!.clientWidth),h=Math.round(stage!.clientHeight);if(w<1||h<1)return;
  const dpr=Math.min(devicePixelRatio||1,1.5);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  cols=Math.min(110,Math.max(24,Math.floor(w/8*quality)));rows=Math.min(56,Math.max(12,Math.floor(h/13*quality)));
  gw=Math.ceil(canvas.width/cols);gh=Math.ceil(canvas.height/rows);
  atlas=document.createElement('canvas');atlas.width=gw*glyphs.length;atlas.height=gh*palette.length;
  const a=atlas.getContext('2d');if(!a){atlas=null;return}
  a.textAlign='center';a.textBaseline='middle';a.font=Math.max(5,Math.floor(Math.min(gw/0.60,gh)*.88))+'px Hack,monospace';
  for(let c=0;c<palette.length;c++){
   a.fillStyle=palette[c];
   for(let g=1;g<glyphs.length;g++){
    if(glyphSet==='arabic'&&arabicPaths){
     const size=Math.min(gw,gh),scale=size/100;
     a.setTransform(scale,0,0,scale,g*gw+(gw-size)/2,c*gh+(gh-size)/2);
     a.fill(arabicPaths[g]);
     a.setTransform(1,0,0,1,0,0);
    }else a.fillText(glyphs[g],(g+.5)*gw,(c+.5)*gh);
   }
  }
 }
 function draw(){
  if(!atlas||!cols||!rows)return;
  const w=canvas.width,h=canvas.height,dx=w/cols,dy=h/rows,scale=Math.min(w,h)*.43;
   const centers=effect==='signal'?Array.from({length:cols},(_,x)=>{const xx=((x+.5)/cols-.5)*2;return [0,1,2].map(k=>{const phase=t*.72+k*2.094;return {center:.56*Math.sin(xx*6.2+phase)+.19*Math.sin(xx*11.5-phase*.6)+.17*(k-1),width:.16+.04*Math.cos(xx*3+phase)}})}):null;
   ctx!.fillStyle='#1d2021';ctx!.fillRect(0,0,w,h);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const X=((x+.5)*dx-w/2)/scale,Y=((y+.5)*dy-h/2)/scale;
   let l=0,c=0;
   if(effect==='signal'){
    // Three independent ribbons, with a gap between their bright contours.
    const yy=((y+.5)/rows-.5)*2;
    for(let k=0;k<3;k++){
     const {center,width}=centers![x][k];
     const d=Math.abs(yy-center);
     if(d>width)continue;
     const v=1-d/width;
     if(v>l){l=v;c=[3,5,1][k];}
    }
   }else if(effect==='interference'){
    const r1=Math.hypot(X+.63+.12*Math.sin(t*.4),Y+.13);
    const r2=Math.hypot(X-.63-.12*Math.sin(t*.4),Y-.13);
    const a=Math.sin(r1*13-t*2),b=Math.sin(r2*13-t*2);
    const v=(a+b)*.5;
    if(Math.abs(v)<.28)continue;
    l=(Math.abs(v)-.28)/.72;
    c=v>0?(l>.7?4:3):(l>.7?5:1);
   }
   if(l<.08)continue;
   const g=Math.max(1,Math.min(9,Math.floor(l*9)));
   ctx!.drawImage(atlas,g*gw,c*gh,gw,gh,x*dx,y*dy,dx,dy);
  }
 }
 function tick(ms:number){
  frame=0;if(!permitted())return;
  if(!last||ms-last>=1000/fps-1){
   const dt=last?Math.min(100,ms-last):0;last=ms;t+=dt/1000;
   const begin=performance.now();draw();const cost=performance.now()-begin;
   if(cost>7||dt>1000/fps*1.8){slow++;fast=0}else if(cost<2){fast++;slow=Math.max(0,slow-1)}else{slow=Math.max(0,slow-1);fast=0}
   if(slow>=12){slow=0;if(quality>.56){quality=Math.max(.55,quality-.15);fps=Math.max(12,fps-4);resize()}else if(fps>12){fps=12}else if(cost>15){ready=false;refresh();return}}
   if(fast>=240&&quality<1){fast=0;quality=Math.min(1,quality+.1);fps=Math.min(24,fps+2);resize()}
  }
  frame=requestAnimationFrame(tick);
 }
 refresh=()=>{
  if(permitted()){
   canvas.hidden=false;still.hidden=true;
   if(!frame){last=0;resize();draw();frame=requestAnimationFrame(tick)}
   if(status)status.textContent='LIVE';
  }else{
   if(frame)cancelAnimationFrame(frame);frame=0;last=0;
   if(ready&&visible&&!document.hidden){resize();draw();canvas.hidden=false;still.hidden=true}else{canvas.hidden=true;still.hidden=false}if(status)status.textContent='STATIC';
  }
 };
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refresh()},{threshold:0});
 observer.observe(stage);
 const ro=new ResizeObserver(()=>{if(ready&&visible&&!document.hidden){resize();draw()}});ro.observe(stage);
 document.addEventListener('visibilitychange',refresh);
 document.fonts?.load('12px Hack').then(fonts=>{latinReady=fonts.length>0;if(glyphSet==='latin'){ready=latinReady;refresh()}}).catch(()=>{});
 sync();
}
