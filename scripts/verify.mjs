import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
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
 const path=name==='chromapact'?'/images/projects/chromapact-website.svg':'/images/projects/'+name+'.svg';
 const svg=await readFile('dist'+path,'utf8');
 assert.match(svg,/^<svg\b/);
 for(const html of [home,software]){
  const images=[...html.matchAll(/<img\b[^>]*>/g)].map(m=>m[0]);
  const url=path+(name==='chromapact'?'':'?v=2');
  assert.ok(images.some(img=>img.includes('class="projectmark"')&&img.includes('src="'+url+'"')), 'Missing project logo '+url);
 }
}
for(const html of [home,software]){
 assert.match(html,/<div class="projects">/);
 assert.equal([...html.matchAll(/<p class="meta project-platform">/g)].length,3);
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

// Keep identical website backplate geometry for all three app icons; preserve approved source files.
for(const name of ['lysnav','inputetch','chromapact-website']){
 const svg=await readFile('dist/images/projects/'+name+'.svg','utf8');
 assert.match(svg,/viewBox="0 0 64 64"/);
 assert.match(svg,/<rect x="1" y="1" width="62" height="62" rx="15"/);
 const fill=name==='inputetch'?'#b16286':'#282828';
 assert.ok(svg.includes('<rect x="1" y="1" width="62" height="62" rx="15" fill="'+fill+'" stroke="#ebdbb2" stroke-width="1" vector-effect="non-scaling-stroke"/>'));
}
const originalAssets=[
 ['assets/software/chromapact/chromapact-master.svg','e22d05fe33a1586deeeb5c18a07e9e5bdb8b295cedbed1cca49821a14be14e4f'],
 ['dist/images/projects/chromapact-original-image.svg','da1d1b8a54569fcd2f4a64067f63663358ce63385f0993c6ca29219e250dd36b'],
 ['dist/images/projects/chromapact-original-image-256.png','71f81768255a59afd9b8a3609b3bdf99287a3e57dd3ac0b4d8f13c3ebc794a28']
];
for(const [path,expected] of originalAssets)assert.equal(createHash('sha256').update(await readFile(path)).digest('hex'),expected,'Approved asset bytes changed: '+path);
const originalPreview=await readFile('dist/images/projects/chromapact-original-image.svg','utf8');
const websitePreview=await readFile('dist/images/projects/chromapact-website.svg','utf8');
const pixelGroup=svg=>svg.match(/<g shape-rendering="crispEdges">[\s\S]*?<\/g>/)?.[0];
assert.ok(pixelGroup(originalPreview));
assert.equal(pixelGroup(websitePreview),pixelGroup(originalPreview),'Approved pixel geometry or colours changed');
assert.ok(websitePreview.includes('<svg x="0" y="0" width="64" height="64" viewBox="18 18 72 72">'),'Original artwork scale and centring must be preserved');
await assert.rejects(stat('dist/images/projects/chromapact.svg'),{code:'ENOENT'});
async function rejectOldBrand(dir){
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const path=dir+'/'+entry.name;
  if(entry.isDirectory())await rejectOldBrand(path);
  else if(/\.(?:html|css|js|svg)$/i.test(path)){
   const content=await readFile(path,'utf8');
   assert.doesNotMatch(content,/\/images\/projects\/chromapact\.svg|Chromapact · Colour Grid|4\.266666667/,'Stale Chromapact logo in '+path);
  }
 }
}
await rejectOldBrand('dist');
console.log('Chromapact approved assets match source checksums; no stale logo in compiled site.');

const manifest=JSON.parse(await readFile('src/data/photography.generated.json','utf8'));
const archive=await readFile('dist/photography/index.html','utf8');
assert.ok(manifest.length>=8,'Existing collections missing');
let imageTotal=0,mediaBytes=0;
const {default:sharp}=await import('sharp');
for(const c of manifest){
 const html=await readFile('dist/photography/'+c.slug+'/index.html','utf8');
 assert.ok(archive.includes('href="/photography/'+c.slug+'/"'),'Missing collection link');
 assert.equal([...html.matchAll(/<button\b[^>]*\sdata-photo-open(?:\s|=|>)/g)].length,c.images.length);
 assert.doesNotMatch(html,/<a\b[^>]*href="\/media\/photography\//);
 assert.match(html,/<img\b[^>]*data-photo-protect[^>]*draggable="false"/);
 assert.match(html,/<dialog[^>]*data-photo-viewer/);
 assert.match(html,/noindex,nofollow/);
 for(const image of c.images){
  imageTotal++;assert.ok(image.alt);
  const largest=image.variants.at(-1);
  assert.ok(html.includes('data-photo-src="'+largest.url+'"'),'Missing viewer source');
  for(const v of image.variants){
   assert.ok(v.url.startsWith('/media/photography/'));
   const file='dist'+v.url,info=await sharp(file).metadata();
   assert.equal(info.format,'webp');assert.equal(info.width,v.width);assert.equal(info.height,v.height);
   assert.ok(Math.max(info.width,info.height)<=2560);
   assert.ok(!info.exif&&!info.iptc&&!info.xmp,'Private metadata in '+v.url);
   mediaBytes+=(await stat(file)).size;
  }
 }
}
assert.ok(imageTotal>=32,'Existing photographs missing');
assert.doesNotMatch(home,/Photography archive in preparation/);
assert.ok(mediaBytes<150*1024*1024,'Photography budget exceeded');
console.log('Photography verified: '+manifest.length+' routes, '+imageTotal+' photographs, '+(mediaBytes/1024/1024).toFixed(2)+' MiB responsive media.');

for(const page of [home,archive]){
 assert.doesNotMatch(page,/<a\b[^>]*href="\/media\/photography\//);
 assert.match(page,/<img\b[^>]*data-photo-protect[^>]*draggable="false"/);
}
console.log('Photography viewer-only navigation and image drag deterrents verified in generated markup.');

// Regression: small screens must retain spatial detail when frame rates adapt.
const {gridFor,backingDpr,FRAME_RATES,nextRate}=await import('../src/scripts/ascii-quality.ts');
assert.deepEqual(gridFor(360,360),{cols:45,rows:27});
assert.deepEqual(gridFor(320,360),{cols:40,rows:27});
assert.deepEqual(gridFor(1200,440),{cols:110,rows:33});
assert.deepEqual(gridFor(1600,1000),{cols:110,rows:56});
assert.deepEqual(gridFor(100,100),{cols:24,rows:12});
assert.equal(backingDpr(3),2);assert.deepEqual([...FRAME_RATES],[24,20,16,12,8]);
for(let tier=0;tier<FRAME_RATES.length;tier++){
 assert.deepEqual(gridFor(360,360),{cols:45,rows:27});
 assert.equal(nextRate(tier,1),Math.min(4,tier+1));assert.equal(nextRate(tier,-1),Math.max(0,tier-1));
}
assert.match(home,/<option value="interference" selected(?:=""|(?=>|\s))[^>]*>Interference/);
const renderer=await readFile('src/scripts/ascii.ts','utf8');
assert.match(renderer,/let effect='interference'/);assert.doesNotMatch(renderer,/quality\s*[+\-*/]?=/);
const boldGlyphs=await readFile('src/scripts/arabic-glyphs.ts','utf8');assert.match(boldGlyphs,/Noto Kufi Arabic Bold v2\.102/);
const {arabicGlyphs}=await import('../src/scripts/arabic-glyphs.ts');assert.equal(arabicGlyphs.length,10);assert.equal(arabicGlyphs[0],'');assert.ok(arabicGlyphs.slice(1).every(p=>p.startsWith('M')));
console.log('ASCII stable viewport grid, frame-rate tiers, default Interference and Arabic Bold glyphs verified.');

const {extraStudies,isExtraStudy,createStudyField}=await import('../src/scripts/ascii-studies.ts');
assert.deepEqual([...extraStudies],['chladni','moire','phase-lattice']);
assert.equal(isExtraStudy('vortex'),false);
assert.doesNotMatch(home,/<option value="vortex"/);
const coords=Float32Array.from({length:41},(_,i)=>(i-20)/16);
const studyField=createStudyField(coords,coords);
for(const mode of extraStudies){
 assert.match(home,new RegExp('<option value="'+mode+'">'));
 assert.ok(isExtraStudy(mode));
 studyField.prepare(mode,0);
 const initial=Array.from({length:41*41},(_,i)=>studyField.sample(i%41,Math.floor(i/41)));
 assert.ok(initial.every(v=>Number.isFinite(v)&&Math.abs(v)<=2.000001));
 assert.ok(Math.max(...initial)-Math.min(...initial)>.5,'Insufficient pattern variation: '+mode);
 if(mode==='chladni')for(let i=0;i<41;i++)assert.ok(Math.abs(studyField.sample(i,i))<1e-6);
 studyField.prepare(mode,3);
 assert.ok(initial.some((v,i)=>Math.abs(v-studyField.sample(i%41,Math.floor(i/41)))>.05),'Pattern is static: '+mode);
}
console.log('All three new wave studies verified: selector entries, finite fields, spatial variation, animated variation and Chladni diagonal nodes.');

const projectCss=await readFile('src/styles/site.css','utf8');
assert.match(projectCss,/\.projectmark\{[^}]*align-self:center/);
assert.match(projectCss,/\.project-platform\{[^}]*text-align:center/);
console.log('Software icon and platform alignment verified.');

// The renamed film study retains its archive position and supplies the homepage cover.
const filmStudy=manifest.find(c=>c.slug==='35mm');
assert.ok(filmStudy);assert.equal(filmStudy.title,'~/photography/35mm/');
assert.equal(filmStudy.details.Clothing,'Maryam Omaira');
assert.doesNotMatch(filmStudy.description,/Maryam/);
assert.equal(filmStudy.images.length,2);assert.equal(filmStudy.images[0].filename,'01.jpg');
assert.equal(filmStudy.coverIndex,0);
assert.equal(manifest.some(c=>c.slug==='maryam-analogue-study'),false);
const feature=home.match(/<a class="home-photo"[^>]*>[\s\S]*?<\/a>/)?.[0];
assert.ok(feature&&feature.includes(filmStudy.images[0].variants[0].url));
const filmPage=await readFile('dist/photography/35mm/index.html','utf8');
assert.match(filmPage,/JUST FOR FUN/);assert.equal(filmStudy.description,"Just a bit of fun with 35mm Ilford Delta 3200 in an abandoned house. Playing with grain, light and shadows, and seeing what comes out.");assert.ok(filmPage.includes(filmStudy.description));
assert.match(filmPage,/<dt>Clothing<\/dt><dd>Maryam Omaira<\/dd>/);
const moved=await readFile('dist/photography/maryam-analogue-study/index.html','utf8');
assert.match(moved,/http-equiv="refresh" content="0;url=\/photography\/35mm\//);
assert.match(moved,/href="\/photography\/35mm\/"/);
console.log('35mm collection title, credit, homepage photograph and old URL redirect verified.');

const product=await readFile('dist/software/chromapact/index.html','utf8');
const privacy=await readFile('dist/software/chromapact/privacy/index.html','utf8');
const sitemap=await readFile('dist/sitemap.xml','utf8');
for(const [html,route] of [[product,'/software/chromapact/'],[privacy,'/software/chromapact/privacy/']]){
 const url='https://www.alsiniz.com'+route;
 assert.ok(html.includes('rel="canonical" href="'+url+'"'));
 assert.match(html,/name="robots" content="index,follow"/);
 assert.ok(sitemap.includes('<loc>'+url+'</loc>'));
 assert.doesNotMatch(html,/contenteditable|name="robots" content="noindex/);
}
for(const html of [home,software])assert.match(html,/href="\/software\/chromapact\/"[^>]*>View Chromapact/);
for(const html of [product,privacy]){
 assert.ok(html.includes('src="/images/projects/chromapact-website.svg"'));
 assert.ok(html.includes('property="og:image" content="https://www.alsiniz.com/images/projects/chromapact-original-image-256.png"'));
 assert.ok(html.includes('name="twitter:image" content="https://www.alsiniz.com/images/projects/chromapact-original-image-256.png"'));
}
const shareMeta=await sharp('dist/images/projects/chromapact-original-image-256.png').metadata();assert.equal(shareMeta.format,'png');assert.equal(shareMeta.width,256);assert.equal(shareMeta.height,256);
assert.match(product,/href="\/software\/chromapact\/privacy\/">Privacy Policy/);
assert.match(product,/href="mailto:support@alsiniz\.com"/);
assert.match(product,/has not yet been published/);
assert.match(product,/\$6\.99 USD/);
assert.doesNotMatch(product,/play\.google\.com\/store/);
const approvedPolicy=await readFile('src/data/chromapact-privacy.md','utf8');
const body=privacy.match(/<article class="policy-copy">([\s\S]*?)<\/article>/)?.[1];
assert.ok(body,'Missing server-rendered privacy policy');
const normalize=s=>s.replace(/\s+/g,' ').trim();
const plain=s=>normalize(s.replace(/<[^>]*>/g,' ').replace(/&(?:#39|apos);/g,"'").replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#x27;/g,"'"));
const expected=normalize(approvedPolicy.replace(/^#{1,2} /gm,'').replace(/\*\*/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1'));
assert.equal(plain(body),expected,'Rendered policy differs from approved wording');
assert.equal([...body.matchAll(/<h2\b/g)].length,6);
for(const url of ['https://policies.google.com/privacy','https://www.alsiniz.com/software/chromapact/privacy/','mailto:support@alsiniz.com'])assert.ok(body.includes('href="'+url+'"'),'Missing policy link '+url);
console.log('Chromapact pages, exact policy wording, canonical URLs, links and sitemap verified.');

const readmeSources=JSON.parse(await readFile('src/data/readme-sources.json','utf8'));
const documents=JSON.parse(await readFile('src/data/software-readmes.generated.json','utf8'));
const lysnav=await readFile('dist/software/lysnav/index.html','utf8');
for(const [html,route,label] of [[lysnav,'/software/lysnav/','Lysnav'],...await Promise.all(readmeSources.map(async s=>[await readFile('dist'+s.route+'index.html','utf8'),s.route,s.title]))]){
 assert.ok(html.includes('rel="canonical" href="https://www.alsiniz.com'+route+'"'));
 assert.ok(html.includes('name="robots" content="index,follow"'));
 assert.ok(sitemap.includes('<loc>https://www.alsiniz.com'+route+'</loc>'));
 assert.ok(html.includes('class="product-header"'));
 assert.ok(html.includes('id="product-title"'));
 assert.ok(html.includes(label));
}
for(const s of readmeSources){
 const doc=documents[s.id];
 const html=await readFile('dist'+s.route+'index.html','utf8');
 assert.ok(doc.html.length>200&&/^[a-f0-9]{40}$/.test(doc.revision));
 assert.ok(html.includes(doc.html));
 assert.ok(doc.sourceURL.startsWith('https://github.com/'+s.repo+'/blob/'+doc.revision+'/'));
 assert.doesNotMatch(doc.html,/<(?:script|iframe|object|embed|form|svg|style|video|audio)\b|\son\w+\s*=|\sstyle\s*=/i);
 for(const m of doc.html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)){
  assert.match(m[1],/^\/media\/software\/[a-z-]+-[a-f0-9]{20}\.webp$/);
  assert.ok((await stat('dist'+m[1])).size>0);
 }
 if(s.product==='Lysnav'){assert.match(doc.html,/<img /);assert.ok(html.includes('aria-label="Lysnav editions"'))}
 assert.match(doc.html,/<pre>/);
 for(const link of doc.html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes('id="'+link[1]+'"'),'Missing anchor '+link[1]);
}
for(const html of [home,software]){
 assert.match(html,/href="\/software\/lysnav\/"[^>]*>View Lysnav/);
 assert.match(html,/href="\/software\/input-etch\/"[^>]*>View Input Etch/);
}
assert.ok(lysnav.includes('href="/software/lysnav/plasma/"')&&lysnav.includes('href="/software/lysnav/windows/"'));
assert.ok(product.includes('id="product-title"'));
assert.doesNotMatch(product,/readme-copy|github\.com\/alsiniz\/chromapact/i);
console.log('Software product routes, README snapshots, local media, source revisions, anchors, shared layout and privacy boundary verified.');
