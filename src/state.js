// The one saved-state object (S), how it is created, upgraded from older versions, and saved to this device.

import { BYID } from './data.js';
export const KEY='duff-state-v1';
export const dstr=d=>{const x=d||new Date();return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
export const yest=()=>{const d=new Date();d.setDate(d.getDate()-1);return dstr(d)};
export const fresh=()=>({v:1,savedAt:0,path:'challenger',sets:{},prog:{},unlocked:{},caps:{},ready:false,start:{},xp:{social:0,discipline:0,independence:0,open:0,adapt:0},history:[],mine:[],rests:[],favs:[],streak:0,lastDone:null,today:null});
// Make sure saved data has the right shape, whatever is in it (a damaged save, an old version, hand-edited text).
// Anything that doesn't fit is dropped or reset, so nothing later in the app has to cope with a wrong type.
function clean(s){
  const num=(v,d=0)=>Number.isFinite(v)?v:d;
  const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
  s.v=1;s.savedAt=num(s.savedAt);s.streak=Math.max(0,num(s.streak));
  if(s.path!=='challenger'&&s.path!=='explorer')s.path='challenger';
  s.ready=s.ready===true;
  s.lastDone=typeof s.lastDone==='string'?s.lastDone:null;
  s.owner=typeof s.owner==='string'?s.owner:undefined;if(s.owner===undefined)delete s.owner;
  if(!plain(s.xp))s.xp={};
  for(const p of ['social','discipline','independence','open','adapt'])s.xp[p]=Math.max(0,num(s.xp[p]));
  if(!plain(s.start))s.start={};
  if(!Array.isArray(s.history))s.history=[];
  s.history=s.history.filter(h=>plain(h)&&typeof h.id==='string'&&Array.isArray(h.moods)&&h.moods.length===3&&h.moods.every(m=>Number.isInteger(m)&&m>=0&&m<=4)).slice(0,100)
    .map(h=>({...h,mode:h.mode==='small'?'small':'full',date:typeof h.date==='string'?h.date:'',note:typeof h.note==='string'?h.note.slice(0,500):'',title:typeof h.title==='string'?h.title:'',xp:num(h.xp,1)}));
  // your own challenges: shape-checked like everything else
  const moodsOk=a=>Array.isArray(a)&&a.length===3&&a.every(m=>Number.isInteger(m)&&m>=0&&m<=4);
  const stepsOf=a=>(Array.isArray(a)?a:[]).filter(x=>plain(x)&&moodsOk(x.moods)).slice(0,20).map(x=>({date:typeof x.date==='string'?x.date.slice(0,10):'',moods:x.moods.slice(),note:typeof x.note==='string'?x.note.slice(0,500):''}));
  if(!Array.isArray(s.mine))s.mine=[];
  s.mine=s.mine.filter(m=>plain(m)&&typeof m.id==='string'&&typeof m.title==='string'&&m.title.trim()).slice(0,30).map(m=>({id:m.id.slice(0,24),title:m.title.trim().slice(0,80),small:typeof m.small==='string'?m.small.slice(0,160):'',added:typeof m.added==='string'?m.added.slice(0,10):'',
    steps:stepsOf(m.steps),
    done:plain(m.done)&&moodsOk(m.done.moods)?{date:typeof m.done.date==='string'?m.done.date.slice(0,10):'',mode:m.done.mode==='small'?'small':'full',moods:m.done.moods.slice(),note:typeof m.done.note==='string'?m.done.note.slice(0,500):''}:null}));
  // an own challenge only counts as finished when the whole thing was done: an older "finished" smaller step goes back on the list as a step
  s.mine.forEach(m=>{if(m.done&&m.done.mode==='small'){m.steps=[{date:m.done.date,moods:m.done.moods,note:m.done.note},...m.steps].slice(0,20);m.done=null}});
  s.rests=(Array.isArray(s.rests)?s.rests:[]).filter((d,i,a)=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&a.indexOf(d)===i).slice(0,30);
  s.favs=(Array.isArray(s.favs)?s.favs:[]).filter((d,i,a)=>typeof d==='string'&&d.length<=40&&a.indexOf(d)===i).slice(0,30);
  if(!plain(s.sets))s.sets={};
  if(!plain(s.prog))s.prog={};
  if(!plain(s.unlocked))s.unlocked={};
  if(!plain(s.caps))s.caps={};
  for(const k of Object.keys(s.caps))if(!Number.isInteger(s.caps[k])||s.caps[k]<1||s.caps[k]>3)delete s.caps[k];
  for(const k of Object.keys(s.sets)){const x=s.sets[k];if(!plain(x)||(k!=='challenger'&&k!=='explorer'))delete s.sets[k]}
  for(const k of Object.keys(s.prog))if(!plain(s.prog[k]))delete s.prog[k];
  for(const k of Object.keys(s.unlocked))if(!Number.isInteger(s.unlocked[k])||s.unlocked[k]<1||s.unlocked[k]>3)delete s.unlocked[k];
  if(!plain(s.today)||typeof s.today.id!=='string'||!BYID[s.today.id])s.today=null;
  if(s.today&&!(Number.isInteger(s.today.before)&&s.today.before>=0&&s.today.before<=4))delete s.today.before;
}
// bring saved data from any earlier version up to date
export function norm(o){
  const s=Object.assign(fresh(),o&&typeof o==='object'&&!Array.isArray(o)?o:{});
  clean(s);
  if(!s.sets||typeof s.sets!=='object')s.sets={};
  if(!s.prog||typeof s.prog!=='object')s.prog={};
  if(!s.unlocked||typeof s.unlocked!=='object')s.unlocked={};
  if(!Object.keys(s.sets).length&&s.ready&&Array.isArray(s.assess))s.sets[s.path]={a:s.assess.slice(0,5),focus:[],pace:1,time:2,done:true};   // answers from the first version of the questions
  if(!Object.keys(s.prog).length&&s.history.length)for(const h of s.history.slice().reverse()){const r=s.prog[h.id]||(s.prog[h.id]={f:0,s:0,fok:0,fl:null,last:'',skipUntil:''});if(h.mode==='small')r.s++;else{r.f++;if(h.moods[2]>=2)r.fok++}r.fl=h.moods[2];r.last=h.date}
  for(const id of Object.keys(s.prog)){const r=s.prog[id];if(r.fok===undefined){const hs=s.history.filter(h=>h.id===id);r.fok=hs.filter(h=>h.mode!=='small'&&h.moods[2]>=2).length;r.fl=hs.length?hs[0].moods[2]:null}}   // earlier versions didn’t track how it felt
  for(const k of Object.keys(s.sets)){const x=s.sets[k];if(x&&typeof x.focus==='number')x.focus=x.focus>=0&&x.focus<5?[x.focus]:[]}   // earlier versions kept a single choice
  return s}
export const S=fresh();
try{const raw=localStorage.getItem(KEY);if(raw)setState(norm(JSON.parse(raw)))}catch(e){}
export function keep(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
export const saveHooks=[];
// other modules (the cloud sync) register here, so saving never has to know about them
export const onSave=fn=>{saveHooks.push(fn)};
export function save(){S.savedAt=Date.now();keep();saveHooks.forEach(f=>f())}

// Replace the saved state in place, so the exported S keeps being the same object everywhere.
export function setState(o){for(const k of Object.keys(S))delete S[k];Object.assign(S,o)}
