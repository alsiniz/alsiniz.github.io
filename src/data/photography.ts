import data from './photography.generated.json';
export interface PhotoVariant {url:string;width:number;height:number;bytes:number}
export interface Photo {order:number;filename:string;alt:string;caption:string;variants:PhotoVariant[]}
export interface Collection {slug:string;title:string;category:string;description:string;details:Record<string,string>;coverIndex:number;images:Photo[]}
export const collections:Collection[]=data as Collection[];
export const photoCount=collections.reduce((n,c)=>n+c.images.length,0);
export const cover=(c:Collection)=>c.images[c.coverIndex];
export const collectionUrl=(c:Collection)=>'/photography/'+c.slug+'/';
export const imageCount=(n:number)=>n+' photograph'+(n===1?'':'s');
