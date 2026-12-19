// Before-you-start, "what you expected vs. what happened", the weekly look-back, saved challenges and undo.
import { T, ok, click, el } from './harness.js';
import { ui } from '../src/ui.js';
import { UNDO_MS, FAV_MAX, beforeOf, doAgain, favList, feelings, isFav, restore, setBefore, snapshot, toggleFav, undoable, weekLine, weekly } from '../src/engine.js';
import { undoRest, takeRest, restingToday } from '../src/streak.js';
import { BYID } from '../src/data.js';
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return T.dstr(d)};
const mk=path=>{const s=T.fresh();s.path=path;s.ready=true;s.sets[path]={a:[1,1,1,1,1],focus:[0],pace:1,time:3,done:true};T.S=s;ui.undo=null;ui.msg='';ui.view='today'};
const finish=(m=['0:1','1:2','2:3'])=>{click({act:'commit'});click({act:'reflect'});m.forEach(x=>click({mood:x}));click({act:'done'})};
const hist=(moods,date=day(0),pillar='social')=>({id:'x',pillar,mode:'full',title:'t',date,xp:2,moods,note:''});

for(const path of ['challenger','explorer']){
  // ---- before you start
  mk(path);T.S.today=null;T.ensureToday();ui.view='today';el.innerHTML=T.V.today();
  ok(beforeOf()===null&&el.innerHTML.includes('data-pre="0"')&&el.innerHTML.includes(path==='explorer'?'trying it':'do you feel about it'),path+': Today asks how you feel before you start, in the path\'s own words');
  click({pre:'1'});ok(beforeOf()===1&&T.S.today.before===1,path+': tapping a number records it');
  click({pre:'1'});ok(beforeOf()===null&&!('before' in T.S.today),path+': tapping it again clears it (it\'s optional)');
  click({pre:'1'});click({act:'commit'});click({act:'reflect'});
  ok(ui.reflect.moods[0]===1&&ui.reflect.moods[1]===null,path+': the reflection starts with "Before" already filled in');
  ok(!setBefore(3)&&beforeOf()===1,path+': it can\'t be changed after you commit');
  mk(path);T.S.today=null;T.ensureToday();click({act:'commit'});click({act:'reflect'});ok(ui.reflect.moods.every(m=>m===null),path+': with nothing chosen the reflection starts empty');
  mk(path);T.S.today=null;T.ensureToday();click({pre:'0'});const before=T.S.today.id;click({act:'swap'});ok(beforeOf()===null,path+': a swapped-in challenge starts with no "before"');
  ok(!setBefore(9)&&!setBefore(-1)&&!setBefore('a'),path+': invalid ratings are refused');

  // ---- expected vs what happened
  mk(path);T.S.history=[hist([0,1,3]),hist([1,2,3]),hist([2,2,2])];
  const f=feelings();ok(f&&f.n===3&&f.better===2&&f.same===1&&f.worse===0&&Math.abs(f.before-1)<1e-9&&Math.abs(f.after-8/3)<1e-9,path+': it compares before and after across everything you rated');
  T.S.history=T.S.history.slice(0,2);ok(feelings()===null,path+': nothing is shown until there are three ratings');
  T.S.mine=[{id:'m1',title:'Call',small:'',added:day(0),done:{date:day(0),mode:'full',moods:[0,1,4],note:''}}];ok(feelings().n===3,path+': your own challenges count too');
  ui.view='progress';el.innerHTML=T.V.progress();ok(el.innerHTML.includes('What you expected')&&el.innerHTML.includes('better than you expected'),path+': Progress shows the card');
  mk(path);T.S.history=[hist([3,1,1]),hist([3,1,1]),hist([2,1,1])];ui.view='progress';el.innerHTML=T.V.progress();ok(el.innerHTML.includes('harder than you expected')&&el.innerHTML.includes('allowed'),path+': when it was harder than expected, it says so kindly');

  // ---- the week
  mk(path);let w=weekly();ok(w.done===0&&w.days===0&&weekLine(w,path).length>10,path+': an empty week gets an encouraging line, not a blank');
  T.S.history=[hist([0,1,3],day(0),'social'),hist([1,1,2],day(-1),'discipline'),hist([2,2,2],day(-3),'social'),hist([2,2,2],day(-9),'open')];
  T.S.mine=[{id:'m1',title:'Email',small:'',added:day(-5),done:{date:day(-2),mode:'full',moods:[0,2,4],note:''}}];T.S.rests=[day(-4),day(-12)];
  w=weekly();ok(w.done===4&&w.days===4&&w.prev===1&&w.rests===1&&w.areas.length===2,path+': the week counts challenges, active days, areas, rest days and last week');
  ok(w.best&&w.best.title==='Email'&&w.best.from===0&&w.best.to===4,path+': biggest shift is the one with the largest before-to-after jump');
  const line=weekLine(w,path);ok(line.includes(path==='explorer'?'You tried 4 new things across 4 days':'You faced 4 uncomfortable things across 4 days')&&line.includes('more than the week before'),path+': the line uses the path\'s words and notes an improvement: '+line);
  ok(weekLine({done:0,rests:1},path).includes('quiet week')&&weekLine({done:1,days:1,prev:1,rests:0},path).includes('Steady'),path+': quiet and steady weeks get fitting lines');
  ui.view='progress';el.innerHTML=T.V.progress();ok(/Your (week so far|weekly look-back)/.test(el.innerHTML)&&el.innerHTML.includes('Biggest shift'),path+': Progress shows the look-back');

  // ---- saved challenges
  mk(path);T.S.today=null;T.ensureToday();const id=T.S.today.id;
  ok(toggleFav(id)&&isFav(id)&&favList().some(c=>c.id===id),path+': a challenge can be saved');
  ok(toggleFav(id)&&!isFav(id),path+': and un-saved');
  ok(!toggleFav('nope')&&T.S.favs.length===0,path+': unknown ids are ignored');
  const other=Object.keys(BYID).find(k=>BYID[k].path!==path);toggleFav(other);ok(isFav(other)&&favList().every(c=>c.path===path),path+': the other path\'s saved ones are kept but not shown here');
  T.S.favs=[];for(const k of Object.keys(BYID).slice(0,FAV_MAX+5))T.S.favs.length<FAV_MAX&&toggleFav(k);ok(T.S.favs.length===FAV_MAX&&!toggleFav(Object.keys(BYID)[FAV_MAX+2]),path+': at most '+FAV_MAX+' can be saved');
  ok(T.norm({favs:['a','a',5,'x'.repeat(41),'b']}).favs.join()==='a,b'&&T.norm({favs:'x'}).favs.length===0,path+': saved data is checked');
  // do again
  mk(path);T.S.today=null;T.ensureToday();
  const mine=Object.values(BYID).filter(c=>c.path===path&&c.id!==T.S.today.id)[0];
  ok(doAgain(mine.id)==='no','not saved: refused');toggleFav(mine.id);
  ok(doAgain(mine.id)===''&&T.S.today.id===mine.id&&!T.S.today.committed,path+': "do again" puts it on Today');
  T.S.today.committed=true;toggleFav(Object.values(BYID).filter(c=>c.path===path)[3].id);ok(doAgain(Object.values(BYID).filter(c=>c.path===path)[3].id)==='busy'&&T.S.today.id===mine.id,path+': not while you\'re in the middle of today\'s challenge');
  mk(path);T.S.today=null;T.ensureToday();finish();click({go:'today'});toggleFav(mine.id);
  ok(doAgain(mine.id)===''&&T.S.today.bonus===true&&!T.S.today.done,path+': after finishing one, it comes as a bonus');
  T.S.history=[hist([1,1,1]),hist([1,1,1],day(0)),hist([1,1,1],day(0))].map((h,i)=>({...h,id:'q'+i}));T.S.today=null;T.ensureToday();ok(doAgain(mine.id)==='capped',path+': not past the daily limit');
  ui.view='progress';el.innerHTML=T.V.progress();ok(el.innerHTML.includes('Saved to do again')&&el.innerHTML.includes('data-again="'+mine.id+'"'),path+': Progress lists saved challenges with a button');
  click({again:mine.id});ok(ui.msg.includes('limit'),path+': the limit message shows');
}

// ---- undo
for(const path of ['challenger','explorer']){
  mk(path);T.S.today=null;T.ensureToday();ui.view='today';const first=T.S.today.id;
  click({act:'swap'});ok(T.S.today.id!==first&&T.S.today.swaps===1&&undoable(ui.undo,'swap'),path+': swapping offers an undo');
  el.innerHTML=T.V.today();ok(el.innerHTML.includes('data-act="undo"')&&el.innerHTML.includes('Swapped'),path+': Today shows the Undo button');
  click({act:'undo'});ok(T.S.today.id===first&&T.S.today.swaps===0&&!((T.S.prog[first]||{}).skipUntil),path+': undo brings the first challenge back with its swap and skip');
  mk(path);T.S.today=null;T.ensureToday();click({pre:'2'});finish();
  const after=T.S;ok(T.S.history.length===1&&T.S.today.done&&undoable(ui.undo,'done')&&ui.view==='result','completing offers an undo on the result screen');
  el.innerHTML=T.V.result();ok(el.innerHTML.includes('data-act="undo"')&&el.innerHTML.includes('Completed by mistake')&&el.innerHTML.includes('data-fav='),path+': the result screen shows Undo and Save to do again');
  click({act:'undo'});
  ok(T.S.history.length===0&&!T.S.today.done&&T.S.streak===0&&Object.values(T.S.xp).every(x=>x===0)&&Object.keys(T.S.prog).length===0&&ui.view==='today',path+': undo erases the completion completely (history, points, streak, progress)');
  ok(T.S.today.committed===true,path+': and you\'re back where you were, ready to reflect again');
  // expiry and misuse
  mk(path);T.S.today=null;T.ensureToday();click({act:'swap'});const u=ui.undo,real=Date.now;
  Date.now=()=>real()+UNDO_MS+1;ok(!undoable(u)&&!restore(u),path+': an undo expires after a minute');Date.now=real;
  ok(restore({kind:'swap',snap:'{bad',at:Date.now()})===false&&restore(null)===false&&restore({kind:'swap',snap:'5',at:Date.now()})===false,path+': a damaged undo is refused and changes nothing');
  mk(path);T.S.today=null;T.ensureToday();click({act:'swap'});click({act:'commit'});ok(ui.undo===null,path+': doing anything else clears the undo, so it can\'t undo more than you meant');
  // rest undo
  mk(path);T.S.streak=4;T.S.lastDone=day(-1);ok(takeRest()&&restingToday(),'resting');el.innerHTML=T.V.today();ok(el.innerHTML.includes('data-act="unrest"'),path+': the resting card offers to change your mind');
  click({act:'unrest'});ok(!restingToday()&&T.S.rests.length===0&&!undoRest(),path+': changing your mind gives the rest day back');
}
// restoring is a whole-state swap: the snapshot can be taken, changed and restored
mk('challenger');const snap=snapshot('swap');T.S.streak=9;T.S.history=[hist([1,1,1])];ok(restore(snap)&&T.S.streak===0&&T.S.history.length===0,'restore puts back everything that was saved');
ui.undo=null;ui.view='profile';
