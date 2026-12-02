import { readdir, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { join, basename, extname } from 'node:path';
import {stat} from 'node:fs/promises';
import {sha256,publishVariant} from './photo-cache.mjs';
import assert from 'node:assert/strict';
import sharp from 'sharp';

const root='assets/photography', output='public/media/photography';
const targets=[480,1440,2560], imageExt=/\.(jpe?g|png|webp|avif)$/i;
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const uncode=s=>s.replace(/^`|`$/g,'');
const cacheDir='.cache/photography';
let hits=0,misses=0;
const usedCache=new Set();
// Explicit initial editorial sequence; future collections follow alphabetically.
const preferred=['ali-f-mostafa','maryam-omaira','craveshack','dee-by-dalia','35mm','play-restaurant','say-it','the-question-of-palestine'];
const collections=[], used=new Set();
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
for(const folder of (await readdir(root,{withFileTypes:true})).filter(d=>d.isDirectory()&&d.name!=='inbox').sort((a,b)=>a.name.localeCompare(b.name))){
 const dir=join(root,folder.name), entries=await readdir(dir,{withFileTypes:true});
 if(!entries.some(e=>e.isFile()&&e.name==='collection.md')){console.log('Uncurated folder skipped: '+folder.name);continue}
 const md=await readFile(join(dir,'collection.md'),'utf8');
 const title=md.match(/^# (.+)$/m)?.[1]?.trim(), id=slug(folder.name);
 assert.ok(title&&id&&!used.has(id),'Missing title or duplicate collection slug: '+folder.name);used.add(id);
 const fields=Object.fromEntries([...md.matchAll(/^- \*\*([^:]+):\*\*\s*(.+)$/gm)].map(m=>[m[1],uncode(m[2].trim())]));
 const description=md.match(/^## Description\s*\n([\s\S]*?)(?=^## |$)/m)?.[1]?.trim()||'';
 // Parse the entire description section, including multiline paragraphs.
 const descSection=md.split(/^## Description\s*$/m)[1]?.split(/^## /m)[0]?.trim()||description;
 assert.ok(fields.Category&&fields.Cover&&descSection,'Incomplete collection: '+id);
 const table=md.split(/^## Image order\s*$/m)[1]||'';
 const rows=table.split(/\r?\n/).filter(line=>/^\|\s*\d+\s*\|/.test(line)).map(line=>{
  const cells=line.trim().slice(1,-1).split('|').map(x=>x.trim());
  assert.equal(cells.length,4,'Invalid image row: '+id);
  return {order:Number(cells[0]),filename:uncode(cells[1]),alt:cells[2],caption:cells[3]};
 }).sort((a,b)=>a.order-b.order);
 assert.ok(rows.length,'No images listed: '+id);
 const available=entries.filter(e=>e.isFile()&&imageExt.test(e.name)).map(e=>e.name);
 assert.equal(new Set(rows.map(r=>r.filename)).size,rows.length,'Duplicate filenames: '+id);
 assert.equal(rows.length,available.length,'Unlisted or missing photos: '+id);
 const images=[];
 await mkdir(join(output,id),{recursive:true});
 for(const [i,row] of rows.entries()){
  assert.equal(row.order,i+1,'Image order must be contiguous: '+id);
  assert.ok(row.alt&&available.includes(row.filename)&&basename(row.filename)===row.filename,'Missing image or alt text: '+id+'/'+row.filename);
  const bytes=await readFile(join(dir,row.filename));
  const meta=await sharp(bytes).metadata();
  const long=Math.max(meta.width||0,meta.height||0);
  assert.ok(long>0,'Invalid image: '+row.filename);
  const sourceHash=sha256(bytes);
  const stem=slug(basename(row.filename,extname(row.filename)))+'-'+sourceHash.slice(0,12);
  const variants=[];
  for(const edge of [...new Set(targets.map(t=>Math.min(t,long)))]){
   const filename=stem+'-'+edge+'.webp';
   const destination=join(output,id,filename);
   const info=await publishVariant({bytes,sourceHash,edge,destination,cacheDir});
   if(info.hit)hits++;else misses++;
   usedCache.add(info.key+'.webp');
   variants.push({url:'/media/photography/'+id+'/'+filename,width:info.width,height:info.height,bytes:(await stat(destination)).size});
  }
  images.push({...row,variants});
 }
 const coverIndex=images.findIndex(x=>x.filename===fields.Cover);assert.ok(coverIndex>=0,'Invalid cover: '+id);
 const {Cover,Category,...details}=fields;
 collections.push({slug:id,title,category:Category,description:descSection,details,coverIndex,images});
}
const rank=id=>{const i=preferred.indexOf(id);return i<0?preferred.length:i};
collections.sort((a,b)=>rank(a.slug)-rank(b.slug)||a.slug.localeCompare(b.slug));
await writeFile('src/data/photography.generated.json',JSON.stringify(collections,null,2)+'\n');
console.log('Photography: '+collections.length+' collections, '+collections.reduce((n,c)=>n+c.images.length,0)+' images, '+collections.flatMap(c=>c.images).flatMap(i=>i.variants).reduce((n,v)=>n+v.bytes,0)+' derivative bytes.');

// Keep only currently referenced cache entries; public output was rebuilt from the manifest.
await mkdir(cacheDir,{recursive:true});
for(const entry of await readdir(cacheDir,{withFileTypes:true}))if(entry.isFile()&&entry.name.endsWith('.webp')&&!usedCache.has(entry.name))await rm(join(cacheDir,entry.name));
console.log('Photography cache: '+hits+' reused, '+misses+' encoded.');
if(process.env.PHOTO_CACHE_REQUIRE_WARM==='1')assert.equal(misses,0,'Warm cache unexpectedly re-encoded photographs');
