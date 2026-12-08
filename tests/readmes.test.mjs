import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderReadme} from '../scripts/sync-readmes.mjs';
const source={id:'plasma',repo:'alsiniz/lysnav-plasma'};
const sha='a'.repeat(40);
test('README HTML is allowlisted, links and headings are resolved, screenshots stay local',async()=>{
 const fixture=[
 '# Demo','<img src="assets/lysnav-logo.svg" alt="Logo">',
 '[![License](https://img.shields.io/badge/license-MIT.svg)](LICENSE)',
 '## Requirements','[Jump](#requirements) and [License](LICENSE).',
 '<p align="center"><img src="docs/screenshots/main.png?v=2" alt="Main window" width="900" onerror="alert(1)"></p>',
 '<p align="center"><sub>A screenshot caption.</sub></p>',
 '![Demo](docs/demo.gif)','![Remote](https://example.com/track.png)',
 '<script>alert(1)</script>','<iframe src="https://example.com"></iframe>',
 '<a href="javascript:alert(1)" onclick="alert(1)">bad link</a>',
 '| Key | Meaning |','| --- | --- |','| A | B |','',
 '~~~sh','echo "<script>safe code</script>"','~~~',
 'More documentation here, retained for the product page.'
 ].join('\n\n').replace('\n\n| --- |','\n| --- |').replace('\n\n| A |','\n| A |').replace('~~~sh\n\n','~~~sh\n').replace('\n\n~~~','\n~~~');
 const seen=[];
 const doc=await renderReadme(fixture,source,sha,async url=>{seen.push(url);return {url:'/media/software/plasma-aaaaaaaaaaaaaaaaaaaa.webp',width:900,height:500}});
 assert.deepEqual(seen,['https://raw.githubusercontent.com/alsiniz/lysnav-plasma/'+sha+'/docs/screenshots/main.png']);
 assert.match(doc.html,/id="readme-requirements"/);
 assert.match(doc.html,/href="#readme-requirements"/);
 assert.match(doc.html,new RegExp('https://github.com/alsiniz/lysnav-plasma/blob/'+sha+'/LICENSE'));
 assert.match(doc.html,/loading="lazy"/);
 assert.match(doc.html,/View demonstration:/);
 assert.match(doc.html,/View media:/);
 assert.match(doc.html,/class="readme-table"/);
 assert.match(doc.html,/&lt;script&gt;safe code&lt;\/script&gt;/);
 assert.doesNotMatch(doc.html,/<h1|<script|<iframe|onerror=|onclick=|javascript:|img\.shields\.io|lysnav-logo\.svg/);
});
