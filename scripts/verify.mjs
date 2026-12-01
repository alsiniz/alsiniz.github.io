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
 for(const html of [home,software]){
  const images=[...html.matchAll(/<img\b[^>]*>/g)].map(m=>m[0]);
  const url=path+(name==='chromapact'?'?v=3':'?v=2');
  assert.ok(images.some(img=>img.includes('class="projectmark"')&&img.includes('src="'+url+'"')), 'Missing project logo '+url);
 }
}
for(const html of [home,software]){
 assert.match(html,/<div class="projects">/);
 assert.match(html,/>Input Etch</);
 assert.doesNotMatch(html,/>InputEtch</);
 assert.doesNotMatch(html,/software-surface/);
 assert.doesNotMatch(html,/<div class="projectmark/);
 assert.match(html,/class="build-revision">rev: /);
}
assert.match(home,/data-glyph-set/);
assert.match(home,/<option value="arabic">Arabic/);
assert.doesNotMatch(home,/<article class="project">\s*<div class="panelbar"/);
async function scan(dir){for(const ent of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+ent.name;if(ent.isDirectory())await scan(p);else if(/\.css$/.test(p)){const css=await readFile(p,'utf8');assert.doesNotMatch(css,/(?:linear|radial|conic)-gradient\(/i);assert.doesNotMatch(css,/software-surface/);}}}
await scan('dist');
console.log('Static routes, font headers, license, CNAME, software order and gradient policy verified.');

// Chromapact's website variant must share the other icons' exact background geometry.
for(const name of ['lysnav','inputetch','chromapact']){
 const svg=await readFile('dist/images/projects/'+name+'.svg','utf8');
 assert.match(svg,/viewBox="0 0 64 64"/);
 assert.match(svg,/<rect x="1" y="1" width="62" height="62" rx="15"/);
}
const chromapact=await readFile('dist/images/projects/chromapact.svg','utf8');
for(const name of ['lysnav','chromapact']){
 const svg=await readFile('dist/images/projects/'+name+'.svg','utf8');
 assert.match(svg,/<rect x="1" y="1" width="62" height="62" rx="15" fill="#282828" stroke="#ebdbb2" stroke-width="1" vector-effect="non-scaling-stroke"\/>/);
}
const inputEtch=await readFile('dist/images/projects/inputetch.svg','utf8');
assert.match(inputEtch,/<rect x="1" y="1" width="62" height="62" rx="15" fill="#b16286" stroke="#ebdbb2" stroke-width="1" vector-effect="non-scaling-stroke"\/>/);
for(const colour of ['#d3869b','#8ec07c','#83a598','#b8bb26'])assert.ok(chromapact.includes('fill="'+colour+'"'));
