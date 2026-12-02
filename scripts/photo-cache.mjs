import {createHash} from 'node:crypto';
import {mkdir,copyFile,rename,rm} from 'node:fs/promises';
import {join} from 'node:path';
import sharp from 'sharp';
export const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const policy={version:1,orientation:'exif',fit:'inside',withoutEnlargement:true,colourspace:'srgb',format:'webp',effort:4};
export function variantKey(sourceHash,edge){
 return sha256(JSON.stringify({sourceHash,edge,quality:edge<=480?82:88,policy,encoder:sharp.versions}));
}
export async function publishVariant({bytes,sourceHash,edge,destination,cacheDir}){
 const key=variantKey(sourceHash,edge),cached=join(cacheDir,key+'.webp');
 await mkdir(cacheDir,{recursive:true});
 let info,hit=false;
 try{
  info=await sharp(cached).metadata();
  if(info.format!=='webp'||!info.width||!info.height||Math.max(info.width,info.height)>edge||info.exif||info.iptc||info.xmp)throw Error('Invalid cache entry');
  await copyFile(cached,destination);hit=true;
 }catch(error){
  if(error.code==='ENOSPC'||error.code==='EACCES')throw error;
  const tmp=cached+'.'+process.pid+'.tmp';
  try{
   const result=await sharp(bytes).rotate().resize({width:edge,height:edge,fit:policy.fit,withoutEnlargement:policy.withoutEnlargement}).toColourspace(policy.colourspace).webp({quality:edge<=480?82:88,effort:policy.effort}).toFile(tmp);
   await rename(tmp,cached);
   await copyFile(cached,destination);
   info={width:result.width,height:result.height,size:result.size};
  }finally{await rm(tmp,{force:true})}
 }
 return {width:info.width,height:info.height,bytes:info.size,hit,key};
}
