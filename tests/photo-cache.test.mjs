import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import sharp from 'sharp';
import {publishVariant,sha256,variantKey} from '../scripts/photo-cache.mjs';
test('reuse by source bytes and encoding, recover corrupt entries, invalidate changed images',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'photo-cache-'));
 try{
  const cacheDir=join(dir,'cache'),destination=join(dir,'out.webp');
  const make=background=>sharp({create:{width:64,height:32,channels:3,background}}).png().toBuffer();
  const bytes=await make('#83a598'),sourceHash=sha256(bytes),edge=48;
  const args={bytes,sourceHash,edge,cacheDir,destination};
  const cold=await publishVariant(args);assert.equal(cold.hit,false);assert.equal(cold.width,48);assert.equal(cold.height,24);
  const original=await readFile(destination);
  assert.equal((await publishVariant(args)).hit,true);
  assert.deepEqual(await readFile(destination),original);
  const changed=await make('#b8bb26');assert.notEqual(variantKey(sha256(changed),edge),cold.key);
  assert.equal((await publishVariant({...args,bytes:changed,sourceHash:sha256(changed)})).hit,false);
  assert.equal((await publishVariant({...args,edge:32})).hit,false);
  await writeFile(join(cacheDir,cold.key+'.webp'),'bad');
  assert.equal((await publishVariant(args)).hit,false);
  assert.deepEqual(await readFile(destination),original);
 }finally{await rm(dir,{recursive:true,force:true})}
});
