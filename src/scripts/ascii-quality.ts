// Spatial sampling is independent of animation speed and measured frame cost.
export const FRAME_RATES=[24,20,16,12,8] as const;
export function gridFor(width:number,height:number){
 return {cols:Math.min(110,Math.max(24,Math.floor(width/8))),rows:Math.min(56,Math.max(12,Math.floor(height/13)))};
}
export function backingDpr(dpr:number){return Math.min(2,Math.max(1,dpr||1))}
export function nextRate(tier:number,direction:-1|1){return Math.max(0,Math.min(FRAME_RATES.length-1,tier+direction))}
