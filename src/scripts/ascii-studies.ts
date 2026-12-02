// Separable wave fields: evaluate trigonometry per axis, not per cell.
export const extraStudies=['chladni','moire','phase-lattice'] as const;
export type ExtraStudy=typeof extraStudies[number];
export function isExtraStudy(value:string):value is ExtraStudy{return extraStudies.some(s=>s===value)}
export function createStudyField(xs:Float32Array,ys:Float32Array){
 const ax=Array.from({length:6},()=>new Float32Array(xs.length));
 const ay=Array.from({length:6},()=>new Float32Array(ys.length));
 let mode:ExtraStudy='chladni';
 function plane(i:number,kx:number,ky:number,phase:number){
  const j=i*2;
  for(let x=0;x<xs.length;x++){const p=kx*xs[x]+phase;ax[j][x]=Math.cos(p);ax[j+1][x]=Math.sin(p)}
  for(let y=0;y<ys.length;y++){const p=ky*ys[y];ay[j][y]=Math.cos(p);ay[j+1][y]=Math.sin(p)}
 }
 function wave(i:number,x:number,y:number){
  const j=i*2;return ax[j][x]*ay[j][y]-ax[j+1][x]*ay[j+1][y]
 }
 function prepare(study:ExtraStudy,t:number){
  mode=study;
  if(study==='chladni'){
   // Inspired by square-plate nodal modes; slowly vary the two frequencies.
   const m=4.5+.65*Math.sin(t*.23),n=7+1.05*Math.sin(t*.19+.6);
   for(let x=0;x<xs.length;x++){ax[0][x]=Math.cos(m*xs[x]);ax[1][x]=Math.cos(n*xs[x])}
   for(let y=0;y<ys.length;y++){ay[0][y]=Math.cos(m*ys[y]);ay[1][y]=Math.cos(n*ys[y])}
  }else if(study==='moire'){
   const tilt=2.7+.65*Math.sin(t*.25);
   plane(0,11.5,tilt,t*.9);plane(1,10.7,-tilt,t*-.72);
  }else{
   const k=7+.45*Math.sin(t*.26),angle=t*.065;
   for(let i=0;i<3;i++){const a=angle+i*Math.PI/3;plane(i,k*Math.cos(a),k*Math.sin(a),t*.55*Math.cos(i*2.094))}
  }
 }
 function sample(x:number,y:number){
  if(mode==='chladni')return ax[0][x]*ay[1][y]-ax[1][x]*ay[0][y];
  if(mode==='moire')return (wave(0,x,y)+wave(1,x,y))*.5;
  return (wave(0,x,y)+wave(1,x,y)+wave(2,x,y))/3;
 }
 return {prepare,sample};
}
