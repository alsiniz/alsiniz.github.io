// Spatial sampling is independent of animation speed and measured frame cost.
export const FRAME_RATES=[24,20,16,12,8] as const;
export function gridFor(width:number,height:number){
 return {cols:Math.min(160,Math.max(32,Math.round(width/7))),rows:Math.min(72,Math.max(24,Math.round(height/10.5)))};
}
export function backingDpr(dpr:number){return Math.min(2,Math.max(1,dpr||1))}
export function nextRate(tier:number,direction:-1|1){return Math.max(0,Math.min(FRAME_RATES.length-1,tier+direction))}
