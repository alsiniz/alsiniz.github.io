import {markdownToHast} from 'satteri';
import GithubSlugger from 'github-slugger';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const mediaDir='public/media/software';
const allowedRepos=new Set(['alsiniz/lysnav-plasma','alsiniz/lysnav-windows','alsiniz/Input-Etch']);
const allowedTags=new Set('p div span strong em b i del s sub sup blockquote ul ol li pre code table thead tbody tfoot tr th td hr br details summary dl dt dd kbd samp'.split(' '));
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const plain=node=>node.type==='text'?node.value:(node.children??[]).map(plain).join('');
const children=node=>node.children??[];
const heading=node=>node.type==='element'&&/^h[1-6]$/.test(node.tagName);
const element=(tag,body,attrs={})=>'<'+tag+Object.entries(attrs).map(([k,v])=>' '+k+'="'+escape(v)+'"').join('')+'>'+body+'</'+tag+'>';
function safeURL(value,base){
 if(typeof value!=='string'||/[\u0000-\u0020\u007f\\]/.test(value.trim()))return null;
 try{const u=new URL(value,base);return ['https:','http:','mailto:'].includes(u.protocol)&&!u.username&&!u.password?u:null}catch{return null}
}

// This renderer constructs a small allowlist of HTML elements and attributes.
// Never serialize raw HTML, source attributes, scripts, styles, iframes or executable MDX.
export async function renderReadme(markdown,source,sha,loadImage){
 const tree=markdownToHast(markdown,{features:{gfm:true,rawHtml:true,smartPunctuation:false}});
 const github='https://github.com/'+source.repo;
 const docURL=github+'/blob/'+sha+'/README.md';
 const rawBase='https://raw.githubusercontent.com/'+source.repo+'/'+sha+'/README.md';
 const rawPrefix='/'+source.repo+'/'+sha+'/';
 const slugger=new GithubSlugger(),anchors=new Map(),ids=new Map();
 let firstTitle=null;
 function collect(n){
  if(heading(n)){
   const label=plain(n),slug=slugger.slug(label);
   const id=n.tagName==='h1'&&!firstTitle?'product-title':'readme-'+slug;
   if(id==='product-title')firstTitle=n;
   anchors.set(slug,id);ids.set(n,id);
  }
  for(const child of children(n))collect(child);
 }
 collect(tree);
 function href(value){
  if(typeof value!=='string')return null;
  if(value.startsWith('#')){
   let fragment;try{fragment=decodeURIComponent(value.slice(1))}catch{return null}
   return anchors.has(fragment)?'#'+anchors.get(fragment):docURL+'#'+encodeURIComponent(fragment);
  }
  const u=safeURL(value,docURL);return u?.href??null;
 }
 async function render(n){
  if(n.type==='text')return escape(n.value);
  if(n.type==='root')return (await Promise.all(children(n).map(render))).join('');
  if(n.type!=='element')return '';
  const tag=n.tagName,p=n.properties??{};
  if(heading(n)){
   if(n===firstTitle)return '';
   const depth=Math.max(2,Number(tag.slice(1)));
   return element('h'+depth,await contents(n),{id:ids.get(n)});
  }
  if(tag==='img'){
   const u=safeURL(p.src,rawBase);
   if(!u)return '';
   const alt=String(p.alt??'').trim();
   if(u.hostname==='img.shields.io'||u.hostname==='shields.io'||/\/(?:lysnav|input-etch|inputetch)[-_]logo\.(svg|png)$/i.test(u.pathname))return '';
   // Only download raster images within the allowlisted source repository at this exact commit.
   const local=u.hostname==='raw.githubusercontent.com'&&u.protocol==='https:'&&u.pathname.startsWith(rawPrefix);
   if(local&&/\.(png|jpe?g|webp|avif)$/i.test(u.pathname)){
    u.search='';u.hash='';
    const img=await loadImage(u.href,source.id);
    const label=alt||'Application screenshot';
    return '<img src="'+escape(img.url)+'" alt="'+escape(label)+'" width="'+img.width+'" height="'+img.height+'" loading="lazy" decoding="async">';
   }
   // Never autoplay GIFs or fetch external media/tracking pixels. Let visitors choose.
   return element('a',escape((/\.gif$/i.test(u.pathname)?'View demonstration: ':'View media: ')+(alt||'open original')), {href:u.href});
  }
  if(tag==='a'){
   const body=await contents(n),url=href(p.href);
   return !body.trim()?'':url?element('a',body,{href:url}):body;
  }
  if(!allowedTags.has(tag))return '';
  if(tag==='hr'||tag==='br')return '<'+tag+'>';
  const body=await contents(n);
  if((tag==='p'||tag==='div'||tag==='span')&&!body.trim())return '';
  if(tag==='table')return '<div class="readme-table" role="region" aria-label="Documentation table" tabindex="0">'+element(tag,body)+'</div>';
  if(tag==='pre')return '<div class="readme-code" role="region" aria-label="Code example" tabindex="0">'+element(tag,body)+'</div>';
  const attrs={};
  if(tag==='ol'&&Number.isSafeInteger(p.start)&&p.start>0)attrs.start=p.start;
  if(tag==='th')attrs.scope='col';
  return element(tag,body,attrs);
 }
 async function contents(n){return (await Promise.all(children(n).map(render))).join('')}
 const html=await render(tree);
 if(!firstTitle||html.length<200)throw Error('README missing title or documentation: '+source.repo);
 return {html,sourceURL:docURL,revision:sha};
}

async function download(url,maxBytes){
 const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(45000),headers:{'User-Agent':'alsiniz-website-readme-sync','Accept':'*/*'}});
 if(!response.ok)throw Error('HTTP '+response.status+' fetching '+url);
 const chunks=[];let size=0;
 for await(const chunk of response.body){size+=chunk.length;if(size>maxBytes)throw Error('Size limit exceeded: '+url);chunks.push(chunk)}
 return Buffer.concat(chunks);
}
export async function sync(){
 const sources=JSON.parse(await readFile('src/data/readme-sources.json','utf8'));
 if(sources.some(s=>!allowedRepos.has(s.repo)||!/^[a-z-]+$/.test(s.id)))throw Error('README source outside public allowlist');
 await rm(mediaDir,{recursive:true,force:true});await mkdir(mediaDir,{recursive:true});
 const output={};
 for(const source of sources){
  const revision=JSON.parse(await download('https://api.github.com/repos/'+source.repo+'/commits/main',2*1024*1024)).sha;
  if(!/^[a-f0-9]{40}$/.test(revision))throw Error('Invalid commit SHA: '+source.repo);
  const md=(await download('https://raw.githubusercontent.com/'+source.repo+'/'+revision+'/README.md',1024*1024)).toString('utf8');
  const images=new Map();
  const loadImage=async(url,id)=>{
   if(!images.has(url)){
    if(images.size>=30)throw Error('Too many README screenshots: '+source.repo);
    images.set(url,(async()=>{
     const bytes=await download(url,12*1024*1024);
     const {data,info}=await sharp(bytes,{limitInputPixels:30_000_000}).rotate().resize({width:1200,height:1600,fit:'inside',withoutEnlargement:true}).webp({quality:92,effort:4}).toBuffer({resolveWithObject:true});
     const filename=id+'-'+createHash('sha256').update(data).digest('hex').slice(0,20)+'.webp';
     await writeFile(mediaDir+'/'+filename,data);
     return {url:'/media/software/'+filename,width:info.width,height:info.height};
    })());
   }
   return images.get(url);
  };
  output[source.id]=await renderReadme(md,source,revision,loadImage);
  console.log(source.repo+' @ '+revision.slice(0,7)+': '+images.size+' local screenshots');
 }
 await writeFile('src/data/software-readmes.generated.json',JSON.stringify(output,null,2)+'\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await sync();
