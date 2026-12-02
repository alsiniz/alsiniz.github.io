export function initPhotoViewer(){
 const dialog=document.querySelector<HTMLDialogElement>('[data-photo-viewer]');
 if(!dialog||typeof dialog.showModal!=='function')return;
 const photos=Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-photo-open]'));
 if(!photos.length)return;
 const img=dialog.querySelector<HTMLImageElement>('[data-viewer-image]')!;
 const frame=dialog.querySelector<HTMLElement>('[data-viewer-frame]')!;
 const count=dialog.querySelector<HTMLElement>('[data-viewer-count]')!;
 const caption=dialog.querySelector<HTMLElement>('[data-viewer-caption]')!;
 const prev=dialog.querySelector<HTMLButtonElement>('[data-viewer-prev]')!;
 const next=dialog.querySelector<HTMLButtonElement>('[data-viewer-next]')!;
 const close=dialog.querySelector<HTMLButtonElement>('[data-viewer-close]')!;
 let index=0,trigger:HTMLButtonElement|null=null,start: {x:number;y:number}|null=null;
 function show(i:number){
  index=Math.max(0,Math.min(photos.length-1,i));
  const photo=photos[index];
  img.alt=photo.dataset.alt||'';img.src=photo.dataset.photoSrc!;
  count.textContent=String(index+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
  caption.textContent=photo.dataset.caption||'';
  const focused=document.activeElement,atStart=index===0,atEnd=index===photos.length-1;
  // Transfer focus before disabling the active control at either boundary.
  if(focused===prev&&atStart){next.disabled=atEnd;(atEnd?close:next).focus({preventScroll:true})}
  if(focused===next&&atEnd){prev.disabled=atStart;(atStart?close:prev).focus({preventScroll:true})}
  prev.disabled=atStart;next.disabled=atEnd;
 }
 const deter=(e:Event)=>e.preventDefault();
 photos.forEach((photo,i)=>{
  photo.addEventListener('contextmenu',deter);
  photo.addEventListener('dragstart',deter);
  photo.addEventListener('click',()=>{
   trigger=photo;show(i);dialog.showModal();close.focus();
  });
  photo.disabled=false;
 });
 frame.addEventListener('contextmenu',deter);
 frame.addEventListener('dragstart',deter);
 close.addEventListener('click',()=>dialog.close());
 prev.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));
 document.addEventListener('keydown',e=>{
  if(!dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.key==='ArrowLeft'){e.preventDefault();show(index-1)}
  if(e.key==='ArrowRight'){e.preventDefault();show(index+1)}
 });
 dialog.addEventListener('close',()=>{img.removeAttribute('src');start=null;trigger?.focus({preventScroll:true});trigger=null});
 frame.addEventListener('touchstart',e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
 frame.addEventListener('touchcancel',()=>{start=null},{passive:true});
 frame.addEventListener('touchend',e=>{
  const origin=start;start=null;if(!origin||e.changedTouches.length!==1||e.touches.length)return;
  const dx=e.changedTouches[0].clientX-origin.x,dy=e.changedTouches[0].clientY-origin.y;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)show(index+(dx<0?1:-1));
 },{passive:true});
}
