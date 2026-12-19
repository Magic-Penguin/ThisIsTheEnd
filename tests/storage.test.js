// R02: saving and restoring progress, including damaged or wrong-shaped saved data.
import { T, ok, click, store } from './harness.js';
const KEY=T.KEY;
const reopen=async tag=>(await import('../src/state.js?'+tag));    // a second copy of the module = the app opened again
const mk=()=>{const S=T.fresh();S.path='challenger';S.ready=true;S.sets.challenger={a:[1,1,1,1,1],focus:[0],pace:1,time:3,done:true};T.S=S};
const finish=()=>{click({act:'commit'});click({act:'reflect'});['0:2','1:2','2:3'].forEach(m=>click({mood:m}));click({act:'done'})};

// 1. close and reopen: what was saved comes back
mk();T.S.today=T.deal();finish();T.S.today=T.deal();finish();
const before={history:T.S.history.length,streak:T.S.streak,xp:JSON.stringify(T.S.xp),sets:JSON.stringify(T.S.sets),prog:JSON.stringify(T.S.prog),unlocked:JSON.stringify(T.S.unlocked),today:T.S.today.id};
ok(typeof store[KEY]==='string'&&store[KEY].length>50,'progress is written to this device when a challenge is completed');
const r1=await reopen('reopen1');
ok(r1.S.history.length===before.history&&before.history===2,'reopen: both completed challenges are back');
ok(r1.S.streak===before.streak&&JSON.stringify(r1.S.xp)===before.xp,'reopen: streak and xp are back');
ok(JSON.stringify(r1.S.sets)===before.sets&&JSON.stringify(r1.S.prog)===before.prog&&JSON.stringify(r1.S.unlocked)===before.unlocked,'reopen: answers, per-step progress and unlocked levels are back');
ok(r1.S.today&&r1.S.today.id===before.today,'reopen: today\'s challenge is the same one');

// 2. damaged saved data: the app starts clean instead of breaking
store[KEY]='{this is not json';
const r2=await reopen('reopen2');
ok(r2.S.history.length===0&&r2.S.ready===false&&r2.S.path==='challenger','unreadable save: starts from a clean state');
store[KEY]='"just a string"';
const r3=await reopen('reopen3');ok(r3.S.history.length===0&&r3.S.ready===false,'a save that is only text: starts clean');
store[KEY]='[1,2,3]';
const r4=await reopen('reopen4');ok(r4.S.history.length===0,'a save that is a list: starts clean');

// 3. wrong-shaped saved data: bad parts are dropped, good parts are kept
const bad={ready:true,path:'moon',savedAt:'soon',streak:'many',history:[{id:'s1',moods:[1,1,2],mode:'full',date:'2026-12-01',note:'x'.repeat(900),title:'t',xp:2},{id:5},'junk',{id:'s2',moods:[9,9,9]}],
  xp:{social:'lots',open:-4},sets:{challenger:{a:[1,1,1,1,1],pace:1,time:2,done:true},moon:{},explorer:7},prog:{s1:{f:1,s:0,fok:1},bad:3},unlocked:{social:99,open:2,adapt:'high'},today:{id:'does-not-exist'}};
const n=T.norm(bad);
ok(n.path==='challenger'&&n.savedAt===0&&n.streak===0,'bad path, time and streak fall back to safe values');
ok(n.history.length===1&&n.history[0].id==='s1'&&n.history[0].note.length===500,'bad history entries are dropped; the good one is kept and its note capped at 500');
ok(n.xp.social===0&&n.xp.open===0&&n.xp.adapt===0,'bad xp values become 0');
ok(Object.keys(n.sets).join()==='challenger','answer sets for unknown paths are dropped');
ok(Object.keys(n.prog).join()==='s1','non-object step progress is dropped');
ok(JSON.stringify(n.unlocked)==='{"open":2}','impossible unlocked levels are dropped');
ok(n.today===null,'today\'s challenge pointing at an unknown id is dropped');
T.S=n;let crashed=false;try{T.S.today=T.deal();click({go:'today'});click({go:'progress'});click({go:'profile'})}catch(e){crashed=e.message}
ok(!crashed,'the app keeps working on repaired data'+(crashed?' ('+crashed+')':''));

// the whole mood scale (0 to 4, "Fired up" is 4) survives loading
{const h={id:'s1',pillar:'social',mode:'full',title:'t',date:'2026-12-01',xp:2,moods:[0,2,4],note:''};
 const n2=T.norm({history:[h,{...h,id:'s2',moods:[4,4,4]},{...h,id:'s3',moods:[5,0,0]}]});
 ok(n2.history.length===2&&n2.history[1].moods.join()==='4,4,4','every mood from 0 to 4 is kept; 5 is rejected');}
