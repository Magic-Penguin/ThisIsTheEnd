// Retaking the questions: nothing half-finished is kept, and new answers can't skip the reflection gate.
import { T, ok, click, el } from './harness.js';
import { ui } from '../src/ui.js';
import { ladder, openLevel, startLevel, pace, focusList, retake } from '../src/engine.js';
import { BYID } from '../src/data.js';
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return T.dstr(d)};
const run=(a,pc,focus,time=2)=>{click({act:'retake'});a.forEach((v,i)=>{ui.qi=i;click({ans:v})});ui.qi=5;click({ans:5});(focus||[]).forEach(f=>click({ans:f}));ui.qi=6;click({ans:pc});ui.qi=7;click({ans:time});click({act:'qnext'})};
for(const path of ['challenger','explorer']){
  const mk=(withProgress)=>{const s=T.fresh();s.path=path;s.ready=true;s.sets[path]={a:[1,1,1,1,1],focus:[0],pace:1,time:2,done:true};T.S=s;ui.view='profile';
    if(withProgress){ladder('social').filter(c=>c.level===1).forEach((c,i)=>{T.S.prog[c.id]={f:2,s:0,fok:1,fl:null,last:day(-9+i),skipUntil:''};T.S.history.unshift({id:c.id,pillar:'social',mode:'full',title:'t',date:day(-9+i),xp:2,moods:[1,2,3],note:''})});T.S.streak=5;T.S.xp.social=6;T.refreshUnlock('social')}};
  // backing out discards everything
  mk(true);const before=JSON.stringify(T.S.sets[path]);click({act:'retake'});ui.qi=0;click({ans:4});ui.qi=6;click({ans:2});ui.qi=0;click({act:'qback'});
  ok(JSON.stringify(T.S.sets[path])===before&&retake.backup===null&&ui.view==='profile',path+': backing out of a retake keeps your old answers');
  // not saved to the device until finished
  mk(true);T.save();const saved=localStorage.getItem('duff-state-v1');click({act:'retake'});ui.qi=0;click({ans:4});
  ok(localStorage.getItem('duff-state-v1')===saved,path+': answers aren\'t written to the device mid-retake');
  // more comfortable + faster pace: no jump past the earned level, progress kept
  mk(true);const open0=openLevel('social'),h0=T.S.history.length;run([3,3,3,3,3],2,[0]);
  ok(startLevel('social')<=open0&&openLevel('social')<=open0+1,path+': answering "more comfortable" can\'t start you past the level you earned ('+open0+'); only the pace\'s own gate can unlock the next one');
  ok(T.S.history.length===h0&&T.S.streak===5&&T.S.xp.social===6&&pace()===2,path+': history, streak and points stay; the new pace applies');
  ok(ui.view==='focus'&&retake.backup===null,path+': finishing applies the new answers');
  // gentler answers don't demote
  mk(true);run([0,0,0,0,0],0,[0]);ok(openLevel('social')===open0,path+': answering "less comfortable" never demotes');
  // other pillars with no progress still use the new answers
  mk(true);run([3,3,3,3,3],2,[0]);ok(startLevel('discipline')>=2,path+': pillars you haven\'t tried yet start from the new answers');
  // focus can change
  mk(true);run([1,1,1,1,1],1,[2]);ok(focusList()[0]==='independence',path+': focus changes');
  // brand-new user: first questionnaire is not capped
  const f=T.fresh();f.path=path;T.S=f;click({act:'start'});ui.qi=0;[3,3,3,3,3].forEach((v,i)=>{ui.qi=i;click({ans:v})});ui.qi=6;click({ans:2});ui.qi=7;click({ans:2});click({act:'qnext'});
  ok(startLevel('social')===3,path+': the first questionnaire isn\'t capped');
  // note shows on first retake question only
  mk(true);click({act:'retake'});ui.qi=0;ui.view='assess';el.innerHTML=T.V.assess();ok(el.innerHTML.includes('Your history and streak stay'),path+': the retake screen explains what changes');
  ui.qi=1;el.innerHTML=T.V.assess();ok(!el.innerHTML.includes('Your history and streak stay'),path+': the note appears on the first question only');
  click({act:'qback'});
  // damaged caps are cleaned
  const bad=T.norm({caps:{'a:b':9,'c:d':'x','e:f':2}});ok(Object.keys(bad.caps).join()==='e:f',path+': a damaged cap is dropped');
}

// ---- level names differ by path
{ const {LEVELS,lv,stage}=T; 
  ok(JSON.stringify(LEVELS.challenger)==='["Uneasy","Daring","Fearless"]'&&JSON.stringify(LEVELS.explorer)==='["Curious","Venturing","Uncharted"]','the two paths have their own level names');
  for(const path of ['challenger','explorer']){
    const s=T.fresh();s.path=path;s.ready=true;s.sets[path]={a:[1,1,1,1,1],focus:[0],pace:1,time:2,done:true};T.S=s;ui.view='today';T.ensureToday();
    const html=T.V.today(),names=LEVELS[path],other=LEVELS[path==='explorer'?'challenger':'explorer'];
    ok(names.some(n=>html.includes(n))&&!other.some(n=>html.includes(n)),path+': Today shows only this path\'s level names');
    ui.view='profile';ui.modal=T.ladderInfo?T.ladderInfo(T.BYID[T.S.today.id]):'';
    if(ui.modal)ok(names.every(n=>ui.modal.includes(n))&&ui.modal.includes('not how you should feel'),path+': the ladder explanation names the levels and says they aren\'t how you should feel');
    ui.modal=null;
    ok(!/Warm-up|Stretch\b|Bold\b|Mastered/.test(T.V.today()+T.V.progress()),path+': the old names are gone from Today and Progress');
  }
}

// ---- pop-ups lock the page; tapping outside closes; coach tip rotates; own-challenge note + milestones
import { htmlClasses } from './harness.js';
for(const path of ['challenger','explorer']){
  const s=T.fresh();s.path=path;s.ready=true;s.sets[path]={a:[1,1,1,1,1],focus:[0],pace:1,time:2,done:true};T.S=s;ui.view='today';T.ensureToday();
  click({go:'today'});click({act:'ladderinfo'});
  ok(!!ui.modal&&htmlClasses.lock===true,path+': the page behind a pop-up is locked while it\'s open');
  el.onclick({target:{classList:{contains:c=>c==='modal'},closest:()=>null}});
  ok(!ui.modal&&htmlClasses.lock===false,path+': tapping outside the pop-up closes it and unlocks the page');
  click({act:'ladderinfo'});el.onclick({target:{classList:{contains:()=>false},closest:()=>null}});
  ok(!!ui.modal,path+': tapping inside the card doesn\'t close it');
  click({act:'reset-no'});ok(htmlClasses.lock===false,path+': the Got it button unlocks the page');
}

import { template } from '../src/coach.js';
import { ownMilestone, ownCrossed, ownCount, addMine, completeMine } from '../src/engine.js';
for(const path of ['challenger','explorer']){
  const s=T.fresh();s.path=path;s.ready=true;s.sets[path]={a:[1,1,1,1,1],focus:[0],pace:1,time:2,done:true};T.S=s;
  const c=T.BYID[Object.keys(T.BYID).find(k=>T.BYID[k].path===path)];
  const tips=[0,1,2,3].map(n=>{T.S.history=Array.from({length:n},()=>({}));return template(c,'full',[1,2,3],'').split('\n\n').pop()});
  ok(new Set(tips).size===4&&tips.every(t=>t.startsWith('Next time:')),path+': the closing coach tip changes from one challenge to the next');
  ok(!tips.some(t=>/know the least about/.test(t)),path+': the confusing old tip is gone');
  T.S.history=[];
  // own-challenge milestones
  ok(ownMilestone(0).label===null&&ownMilestone(0).next===1,path+': no milestone yet at 0');
  ok(ownMilestone(10).label==='Ten things you chose yourself'&&ownMilestone(10).next===25,path+': milestone at 10, next at 25');
  ok(ownCrossed(4,5)==='Five things you chose yourself'&&ownCrossed(5,6)===null&&ownCrossed(0,1)==='You chose your first one','milestones fire only when crossed');
  // saving an own challenge: first one shows the milestone, screen shows the rule
  ui.view='mine';ui.mine=ui.mine||{};
  click({go:'mine'});
  el.innerHTML=T.V.mine();ok(el.innerHTML.includes('not your levels'),path+': the own-challenges screen explains they don\'t move the ladder');
}
for(const path of ['challenger','explorer']){const s=T.fresh();s.path=path;s.ready=true;s.sets[path]={a:[1,1,1,1,1],focus:[0],pace:1,time:2,done:true};T.S=s;ui.view='mine';ui.mine=ui.mine||{};el.innerHTML=T.V.mine();ok(!/>\s*'\s*</.test(el.innerHTML),path+': no stray quote marks around the own-challenges note')}
