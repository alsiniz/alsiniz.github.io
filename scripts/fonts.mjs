import { mkdir, copyFile } from 'node:fs/promises';
const target = new URL('../public/fonts/',import.meta.url);
await mkdir(target,{recursive:true});
for(const name of ['regular','bold','italic','bolditalic']){
 const file='hack-'+name+'.woff2';
 await copyFile(new URL('../node_modules/hack-font/build/web/fonts/'+file,import.meta.url),new URL(file,target));
}
await copyFile(new URL('../node_modules/hack-font/LICENSE.md',import.meta.url),new URL('LICENSE.md',target));
