import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
for(const route of ['','software/','photography/','film/','about/']){
 const html=await readFile('dist/'+route+'index.html','utf8');
 assert.match(html,/noindex,nofollow/);
 assert.match(html,/alsiniz/);
 assert.match(html,/href="\/software\//);
}
for(const font of ['regular','bold','italic','bolditalic']){
 const file=await readFile('dist/fonts/hack-'+font+'.woff2');
 assert.equal(file.subarray(0,4).toString(),'wOF2');
}
assert.ok((await stat('dist/fonts/LICENSE.md')).size>0);
assert.equal((await readFile('dist/CNAME','utf8')).trim(),'alsiniz.com');
const home=await readFile('dist/index.html','utf8');
assert.ok(home.indexOf('01 / Software')<home.indexOf('02 / Photography'));
for(const effect of ['signal','interference'])assert.match(home,new RegExp('value="'+effect+'"'));
assert.match(home,/<section class="hero terminal-hero"/);
assert.match(home,/<div class="terminal-content">[\s\S]*id="hero-heading"[\s\S]*data-signal[\s\S]*class="panelbar terminal-status"/);
assert.doesNotMatch(home,/<option value="(?:torus|terrain)"/);
assert.match(home,/<span class="ink">Making things/);
assert.match(home,/<span class="ink green">Seeing things/);
const software=await readFile('dist/software/index.html','utf8');
assert.doesNotMatch(software,/class="panelbar"/);
for(const name of ['lysnav','inputetch','chromapact']){
 const path='/images/projects/'+name+'.svg';
 const svg=await readFile('dist'+path,'utf8');
 assert.match(svg,/^<svg\b/);
 assert.ok(home.includes('src="'+path+'"'));
 assert.ok(software.includes('src="'+path+'"'));
}
assert.doesNotMatch(home,/<div class="projectmark/);
assert.doesNotMatch(home,/<article class="project">\s*<div class="panelbar"/);
async function scan(dir){for(const ent of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+ent.name;if(ent.isDirectory())await scan(p);else if(/\.css$/.test(p)){const css=await readFile(p,'utf8');assert.doesNotMatch(css,/(?:linear|radial|conic)-gradient\(/i);}}}
await scan('dist');
console.log('Static routes, font headers, license, CNAME, software order and gradient policy verified.');
