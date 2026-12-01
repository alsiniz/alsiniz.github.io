const palette=['#458588','#83a598','#8ec07c','#b8bb26','#fabd2f','#d3869b','#ebdbb2'];
const glyphs=' .:-=+*#%@';
const STORAGE='alsiniz-motion-paused';
const EFFECT_STORAGE='alsiniz-ascii-study';
const modes=['torus','terrain','signal','interference'];
export function initMotion(){
 const button=document.querySelector<HTMLButtonElement>('#motion-toggle');
 const stage=document.querySelector<HTMLElement>('[data-signal]');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=false;
 try{paused=localStorage.getItem(STORAGE)==='1'}catch{}
 let refresh=()=>{};
 function sync(){if(button){button.hidden=false;button.textContent=paused?'Resume motion':media.matches?'Motion off (system)':'Pause motion';button.disabled=media.matches;button.setAttribute('aria-pressed',String(paused||media.matches))}refresh()}
 button?.addEventListener('click',()=>{paused=!paused;try{localStorage.setItem(STORAGE,paused?'1':'0')}catch{}sync()});
 media.addEventListener('change',sync);
 if(!stage){if(button)button.hidden=true;return}
 const canvas=stage.querySelector('canvas')!,still=stage.querySelector('pre')!,ctx=canvas.getContext('2d');
 const status=document.querySelector<HTMLElement>('[data-signal-status]');
 if(!ctx)return;
 const selector=document.querySelector<HTMLSelectElement>('[data-effect]');
 let effect='torus';try{const saved=localStorage.getItem(EFFECT_STORAGE);if(saved&&modes.includes(saved))effect=saved}catch{}
 if(selector){selector.value=effect;selector.closest<HTMLElement>('label')!.hidden=false;selector.addEventListener('change',()=>{if(!modes.includes(selector.value))return;effect=selector.value;try{localStorage.setItem(EFFECT_STORAGE,effect)}catch{}t=0;refresh();if(ready&&visible&&!document.hidden){resize();draw();canvas.hidden=false;still.hidden=true;}})}
 let visible=false,ready=false,frame=0,last=0,t=0,cols=0,rows=0,fps=24,slow=0,fast=0,quality=1,atlas:HTMLCanvasElement|null=null,gw=0,gh=0;
 const permitted=()=>ready&&visible&&!paused&&!media.matches&&!document.hidden;
 function resize(){
  const w=Math.round(stage!.clientWidth),h=Math.round(stage!.clientHeight);if(w<1||h<1)return;
  const dpr=Math.min(devicePixelRatio||1,1.5);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  cols=Math.min(110,Math.max(24,Math.floor(w/8*quality)));rows=Math.min(56,Math.max(12,Math.floor(h/13*quality)));
  gw=Math.ceil(canvas.width/cols);gh=Math.ceil(canvas.height/rows);
  atlas=document.createElement('canvas');atlas.width=gw*glyphs.length;atlas.height=gh*palette.length;
  const a=atlas.getContext('2d');if(!a){atlas=null;return}
  a.textAlign='center';a.textBaseline='middle';a.font=Math.max(5,Math.floor(Math.min(gw/0.60,gh)*.88))+'px Hack,monospace';
  for(let c=0;c<palette.length;c++){a.fillStyle=palette[c];for(let g=1;g<glyphs.length;g++)a.fillText(glyphs[g],(g+.5)*gw,(c+.5)*gh)}
 }
 function draw(){
  if(!atlas||!cols||!rows)return;
  const w=canvas.width,h=canvas.height,dx=w/cols,dy=h/rows,scale=Math.min(w,h)*.43;
  const ca=Math.cos(t*.55),sa=Math.sin(t*.55);
  ctx!.fillStyle='#1d2021';ctx!.fillRect(0,0,w,h);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const X=((x+.5)*dx-w/2)/scale,Y=((y+.5)*dy-h/2)/scale;
   let l=0,c=0;
   if(effect==='terrain'){
    // Perspective grid warped by a slow travelling wave; discrete depth bands.
    const yy=(y+.5)/rows,xx=((x+.5)/cols-.5)*2;
    const horizon=.23+.055*Math.sin(xx*3+t*.5);
    if(yy<horizon)continue;
    const depth=(yy-horizon)/(1-horizon),z=1/(depth+.13);
    const warp=.18*Math.sin(xx*4+z*1.8-t*1.25)+.10*Math.cos(xx*8-z+t*.6);
    const u=xx*z*2.7+warp,v=z*3.1+warp*2+t*.65;
    const line=Math.min(Math.abs(Math.sin(u*Math.PI)),Math.abs(Math.sin(v*Math.PI)));
    l=(1-line)*(.34+.66*depth);if(line>.65)continue;
    c=Math.min(6,Math.floor(depth*6.9));
   }else if(effect==='signal'){
    // Three independent ribbons, with a gap between their bright contours.
    const xx=((x+.5)/cols-.5)*2,yy=((y+.5)/rows-.5)*2;
    for(let k=0;k<3;k++){
     const phase=t*.72+k*2.094;
     const center=.35*Math.sin(xx*4.5+phase)+.19*Math.sin(xx*8.3-phase*.6)+.17*(k-1);
     const width=.14+.04*Math.cos(xx*3+phase);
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
   }else{
    const u=X*ca-Y*sa,v=(X*sa+Y*ca)*1.45;
    const r=Math.hypot(u,v),d=Math.abs(r-.68);
    if(d>.33)continue;
    const a=Math.atan2(v,u);l=(1-d/.33)*(.72+.28*Math.cos(a*5-r*10+t*2));
    c=Math.min(palette.length-1,Math.floor((.5+.5*Math.sin(a*2+t*.5))*palette.length));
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
 const ro=new ResizeObserver(()=>{if(permitted()){resize();draw()}});ro.observe(stage);
 document.addEventListener('visibilitychange',refresh);
 document.fonts.load('12px Hack').then(fonts=>{ready=fonts.length>0;refresh()}).catch(()=>{});
 sync();
}
