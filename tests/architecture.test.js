// R09: the modules keep to their jobs. These checks read the source files and fail if the structure is broken.
import fs from 'node:fs';
import { ok } from './harness.js';
const dir=new URL('../src/',import.meta.url);
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.js'));
const src=Object.fromEntries(files.map(f=>[f.replace('.js',''),fs.readFileSync(new URL(f,dir),'utf8')]));
const imports=m=>[...src[m].matchAll(/^import .* from '\.\/(\w+)\.js(?:\?[^']*)?';/gm)].map(x=>x[1]);

// which layers each module is allowed to use (lower layers never reach up)
const ALLOWED={data:[],streak:['state'],friends:['data','state'],html:[],device:[],settings:[],state:['data'],coach:['data','state'],ui:['state'],
  engine:['data','state','settings','streak'],cloud:['ui','state','html','settings','friends','streak'],
  views:['ui','cloud','html','settings','engine','data','state','device','friends','streak'],
  main:['ui','coach','state','data','engine','views','cloud','html','settings','device','friends','streak']};
ok(files.length===Object.keys(ALLOWED).length&&Object.keys(src).every(m=>m in ALLOWED),'the source folder holds exactly the documented modules ('+Object.keys(src).join(', ')+')');
for(const m of Object.keys(src)){const bad=imports(m).filter(i=>!ALLOWED[m].includes(i));ok(bad.length===0,m+' only imports from lower layers'+(bad.length?' (breaks: '+bad.join(',')+')':''))}

// no circular imports
const seen={},stack=[];let cycle=null;
const visit=m=>{if(cycle)return;if(stack.includes(m)){cycle=[...stack.slice(stack.indexOf(m)),m].join(' -> ');return}if(seen[m])return;stack.push(m);imports(m).forEach(visit);stack.pop();seen[m]=1};
Object.keys(src).forEach(visit);ok(!cycle,'no module imports itself, directly or through others'+(cycle?' ('+cycle+')':''));

// the rules and content never touch the page
for(const m of ['data','engine','coach','settings','state','html','friends','streak']){
  const code=src[m].replace(/\/\/.*$/gm,'');
  ok(!/\bdocument\b|\bwindow\b/.test(code),m+' does not touch the page (document/window)');}
for(const m of ['data','engine','coach','html','views','cloud','friends','streak']){
  ok(!/localStorage/.test(src[m]),m+' does not read or write browser storage; only state.js and settings.js do')}
{const rest=src.engine+src.state+src.data+src.views+src.settings+src.coach+src.friends;ok(!/\bFB\b/.test(rest)&&!/firebase/i.test(rest),'only cloud.js knows about Firebase')}
// every module says what it is for
for(const m of Object.keys(src))ok(/^\/\/ \S/.test(src[m]),m+' starts with a comment saying what it is for');
console.log('   module sizes (lines):',Object.keys(src).map(m=>m+' '+src[m].split('\n').length).join(', '));

// the offline copy: every module must be in the service worker's list, or the app can't start without a connection
{const sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');
 const listed=[...sw.matchAll(/'\.\/src\/(\w+)\.js'/g)].map(m=>m[1]).sort().join();
 ok(listed===Object.keys(src).sort().join(),'sw.js caches every module for offline use ('+listed+')');
 const page=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 ok(/<script type="module" src="src\/main\.js">/.test(page)&&!/<script>[\s\S]*PILLARS/.test(page),'index.html loads only the main module; the logic no longer lives in the page');}
