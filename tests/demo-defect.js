// Plants real bugs in a throwaway copy of the project and shows the test suite catching each one.
//   Use:  node tests/demo-defect.js
// Your real files are never changed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const root=new URL('../',import.meta.url).pathname;
const BUGS=[
 {name:'Off-by-one in the daily limit (a 4th challenge is allowed)',file:'src/engine.js',from:'export const capped=()=>doneToday()>=limit();',to:'export const capped=()=>doneToday()>limit();'},
 {name:'The level gate ignores how you felt afterwards',file:'src/engine.js',from:'export const passed=id=>{const r=S.prog[id];return !!r&&((r.fok||0)>=1||r.f>=2||r.s>=2)};',to:'export const passed=id=>{const r=S.prog[id];return !!r&&(r.f>=1||r.s>=1)};'},
 {name:'Saved data is no longer checked on load',file:'src/state.js',from:'\n  clean(s);\n',to:'\n'},
 {name:'Settings accept any value',file:'src/settings.js',from:'  if(v===undefined)return false;\n  settings[key]=v;',to:'  settings[key]=v===undefined?raw:v;'},
 {name:'The ladder imports upward (breaks the layers)',file:'src/engine.js',from:"import { settings } from './settings.js';",to:"import { settings } from './settings.js';\nimport { V } from './views.js';"},
];
let caught=0;
for(const b of BUGS){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'duff-bug-'));
  fs.cpSync(root,tmp,{recursive:true,filter:p=>!p.includes('node_modules')&&!p.includes('.git')});
  const f=path.join(tmp,b.file),code=fs.readFileSync(f,'utf8');
  if(!code.includes(b.from)){console.log('SKIPPED (source changed, update this demo):',b.name);continue}
  fs.writeFileSync(f,code.replace(b.from,b.to));
  let out='';try{out=execFileSync('node',['tests/run.js'],{cwd:tmp,encoding:'utf8',stdio:['ignore','pipe','pipe']})}catch(e){out=(e.stdout||'')+(e.stderr||'')}
  const fails=out.split('\n').filter(l=>l.startsWith('FAIL:')||/Error/.test(l)).slice(0,3);
  const detected=!/ALL PASSED/.test(out);if(detected)caught++;
  console.log((detected?'CAUGHT  ':'MISSED  ')+b.name);fails.forEach(l=>console.log('          '+l.slice(0,150)));
  fs.rmSync(tmp,{recursive:true,force:true});
}
console.log(`\n${caught} of ${BUGS.length} planted bugs were caught by the test suite.`);
process.exit(caught===BUGS.length?0:1);
