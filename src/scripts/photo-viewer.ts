export function initPhotoViewer(){
 const dialog=document.querySelector<HTMLDialogElement>('[data-photo-viewer]');
 if(!dialog||typeof dialog.showModal!=='function')return;
 const links=Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-photo-open]'));
 if(!links.length)return;
 const img=dialog.querySelector<HTMLImageElement>('[data-viewer-image]')!;
 const count=dialog.querySelector<HTMLElement>('[data-viewer-count]')!;
 const caption=dialog.querySelector<HTMLElement>('[data-viewer-caption]')!;
 const prev=dialog.querySelector<HTMLButtonElement>('[data-viewer-prev]')!;
 const next=dialog.querySelector<HTMLButtonElement>('[data-viewer-next]')!;
 const close=dialog.querySelector<HTMLButtonElement>('[data-viewer-close]')!;
 let index=0,trigger:HTMLAnchorElement|null=null,startX=0,startY=0;
 function show(i:number){
  index=Math.max(0,Math.min(links.length-1,i));
  const link=links[index];img.alt=link.dataset.alt||'';img.src=link.href;
  count.textContent=String(index+1).padStart(2,'0')+' / '+String(links.length).padStart(2,'0');
  caption.textContent=link.dataset.caption||'';
  prev.disabled=index===0;next.disabled=index===links.length-1;
 }
 links.forEach((link,i)=>link.addEventListener('click',e=>{
  if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();trigger=link;show(i);dialog.showModal();close.focus();
 }));
 close.addEventListener('click',()=>dialog.close());
 prev.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));
 dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'){e.preventDefault();show(index-1)}
  if(e.key==='ArrowRight'){e.preventDefault();show(index+1)}
 });
 dialog.addEventListener('close',()=>{img.removeAttribute('src');trigger?.focus({preventScroll:true});trigger=null});
 img.addEventListener('touchstart',e=>{if(e.touches.length===1){startX=e.touches[0].clientX;startY=e.touches[0].clientY}},{passive:true});
 img.addEventListener('touchend',e=>{if(e.changedTouches.length!==1)return;const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)show(index+(dx<0?1:-1))},{passive:true});
}
