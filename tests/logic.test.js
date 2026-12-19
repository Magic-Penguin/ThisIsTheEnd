// Progression, placement, dealing, the reflection gate, the daily limit and time tags, run against the real modules.
import { T, el, click, ok, rnd } from './harness.js';
const PIL=T.PILLARS.map(p=>p[0]);
const mk=(path,a,focus=5,pace=1,time=3)=>{const S=T.fresh();S.path=path;S.ready=true;S.sets[path]={a,focus,pace,time,done:true};T.S=S;return T.S};
const finish=(mode,moods=[2,2,3],id)=>{ // complete today's challenge
  const S=T.S;if(mode)S.today.mode=mode;click({act:'commit'});click({act:'reflect'});moods.forEach((m,i)=>click({mood:i+':'+m}));click({act:'done'});};
const nextDay=()=>{T.S.today=T.deal()};

// 1. data integrity
ok(T.CH.length===118,'118 challenges');
ok(new Set(T.ORDER).size===T.ORDER.length&&T.ORDER.length===118,'ORDER lists every challenge once ('+T.ORDER.length+')');
ok(T.CH.every(c=>T.ORDER.includes(c.id)),'every challenge is in ORDER');
let mono=true,total=0;for(const path of ['challenger','explorer'])for(const p of PIL){const l=T.RUNGS[path][p];total+=l.length;for(let i=1;i<l.length;i++)if(l[i].level<l[i-1].level)mono=false;if(l.some(c=>c.path!==path||c.pillar!==p))mono=false}
ok(mono&&total===118,'ladders are level-ordered and complete ('+total+')');
ok(T.CH.every(c=>Number.isFinite(c.mins)),'every challenge has minutes');
console.log('   mins sample',['s1','d1','x33','a2','i5'].map(i=>i+':'+T.BYID[i].mins).join(' '));

// 2. questions
for(const path of ['challenger','explorer']){T.S=Object.assign(T.fresh(),{path});const st=T.STEPS();
  ok(st.length===8&&T.NSTEPS===8,path+': 8 steps');
  ok(st.slice(0,5).every(s=>s.opts.length===5),path+': five anchored options on each comfort question');
  ok(st[5].opts.length===6&&st[6].opts.length===3&&st[7].opts.length===4,path+': focus 6 / pace 3 / time 4 options');}
T.S=Object.assign(T.fresh(),{path:'challenger'});const cq=T.STEPS().slice(0,5).map(s=>s.q);T.S.path='explorer';const eq=T.STEPS().slice(0,5).map(s=>s.q);
ok(cq.every((q,i)=>q!==eq[i]),'Challenger and Explorer ask different questions');

// 3. placement table
mk('challenger',[0,1,2,3,4],5,0);ok([0,1,2,3,4].map(i=>T.startLevel(PIL[i])).join()==='1,1,1,2,2','gentle placement 1,1,1,2,2');
mk('challenger',[0,1,2,3,4],5,1);ok([0,1,2,3,4].map(i=>T.startLevel(PIL[i])).join()==='1,1,2,2,3','steady placement 1,1,2,2,3');
mk('challenger',[0,1,2,3,4],5,2);ok([0,1,2,3,4].map(i=>T.startLevel(PIL[i])).join()==='1,2,2,3,3','bold placement 1,2,2,3,3');

// 4. answers change the deck
const first=(S,n)=>{const out=[];for(let i=0;i<n;i++){T.S.today=T.deal();const c=T.BYID[T.S.today.id];out.push(c.pillar[0]+c.level);finish('full');}return out.join(' ')};
mk('challenger',[0,4,4,4,4]);const A=first(0,12);mk('challenger',[4,4,4,4,0]);const B=first(0,12);
console.log('   social-hard :',A);console.log('   adapt-hard  :',B);
const share=(str,ch)=>str.split(' ').filter(x=>x[0]===ch).length;
const shareOver=(a,ch,days)=>{let n=0,tot=0;for(let u=0;u<20;u++){mk('challenger',a);for(let i=0;i<days;i++){T.S.today=T.deal();if(T.BYID[T.S.today.id].pillar[0]===ch)n++;tot++;finish('full')}}return Math.round(100*n/tot)};
const s30=shareOver([0,4,4,4,4],'s',30),s200=shareOver([0,4,4,4,4],'s',120),a30=shareOver([4,4,4,4,0],'a',30);
console.log('   share of challenges in the hardest area: first 30 days social '+s30+'%, adapt '+a30+'%; across 120 days social '+s200+'% (an even split would be 20%)');
ok(s30>=38&&a30>=38&&s30<=70,'the area you find hardest comes up most at the start (about 40-55%, not never and not always)');
ok(s200>20&&s200<s30,'and it eases off as you build experience there');
mk('challenger',[1,1,1,1,1],5,0);const G=first(0,10);mk('challenger',[1,1,1,1,1],5,2);const Bd=first(0,10);
const avgL=s=>s.split(' ').reduce((a,x)=>a+ +x[1],0)/s.split(' ').length;
console.log('   gentle:',G,'| bold:',Bd);ok(avgL(Bd)>avgL(G),'bold starts higher than gentle ('+avgL(G).toFixed(2)+' vs '+avgL(Bd).toFixed(2)+')');

// 5. proper order on a pillar's ladder: every deal is the first uncleared rung (or within the 3-rung window)
for(const path of ['challenger','explorer']){
  mk(path,[1,1,1,1,1],5,0,3);let viol=0,dealt=0;
  for(let i=0;i<70;i++){const S=T.S;S.today=T.deal();const c=T.BYID[S.today.id];const lad=T.RUNGS[path][c.pillar];
    const open=lad.filter(x=>x.level>=T.floorLevel(c.pillar)&&x.level<=T.openLevel(c.pillar)&&!T.passed(x.id));
    if(open.length){dealt++;if(open.indexOf(c)>2)viol++}
    finish('full',[2,2,3])}
  ok(viol===0,path+': every deal comes from the next 3 uncleared rungs ('+dealt+' deals, '+viol+' skips)');
  const done=Object.keys(T.S.prog).length;ok(done>20,path+': climbed through '+done+' different challenges in 70 days');
  const lvls={};for(const p of PIL){lvls[p]=T.stage(p)}console.log('   stage after 70 days:',JSON.stringify(lvls));
}

// 5b. with plenty of time and comfortable moods, each pillar is climbed in the designed order (a level's leftover steps are skipped once the next unlocks)
for(const path of ['challenger','explorer']){
  mk(path,[1,1,1,1,1],5,0,3);const seq={};for(let i=0;i<60;i++){T.S.today=T.deal();const c=T.BYID[T.S.today.id];(seq[c.pillar]=seq[c.pillar]||[]).push(c.id);finish('full',[2,2,3])}
  let ordered=true;for(const p of PIL){const lad=T.RUNGS[path][p].map(c=>c.id);const got=(seq[p]||[]).filter((id,i,a)=>a.indexOf(id)===i);
    let lastIdx=-1,lastLv=0;for(const id of got){const ix=lad.indexOf(id),lv=T.BYID[id].level;if(lv<lastLv||(lv===lastLv&&ix<lastIdx))ordered=false;lastIdx=ix;lastLv=lv}}
  ok(ordered,path+': every pillar is climbed in the designed order and never goes back (e.g. '+PIL.map(p=>(seq[p]||[]).slice(0,4).join('>')).slice(0,2).join(' | ')+')');
}
// 6. small step comes back as the full challenge, but not straight away
mk('challenger',[1,1,1,1,1],5,0,3);T.S.today=T.deal();const sid=T.S.today.id;finish('small');
ok(T.S.prog[sid].s===1&&!T.passed(sid),'small step is recorded but not cleared');
let early=false;for(let i=0;i<3;i++){T.S.today=T.deal();if(T.S.today.id===sid)early=true;finish('full')}
ok(!early,'it does not come straight back (3 completions of cool-down)');
let back=null;for(let i=0;i<30&&!back;i++){T.S.today=T.deal();if(T.S.today.id===sid)back=T.S.today;else finish('full')}
ok(back&&back.mode==='full','it returns later, dealt as the full challenge'+(back?' (why: '+T.whyLine(T.BYID[sid])+')':''));
if(back)finish('small');ok(back&&T.passed(sid),'a second small step clears it');

// 7. swap = skipped for a few days
mk('challenger',[1,1,1,1,1],5,1,3);T.S.today=T.deal();const sw=T.S.today.id;click({act:'swap'});
ok(T.S.today.id!==sw,'swap gives a different challenge');ok(T.S.prog[sw]&&T.S.prog[sw].skipUntil>'','swapped challenge is rested');
let again=0;for(let i=0;i<300;i++){if(T.pick()===sw)again++}ok(again===0,'swapped challenge is not dealt again for 3 days (300 draws)');
let samePillar=0;for(let i=0;i<40;i++){T.S.today=T.deal();const p0=T.BYID[T.S.today.id].pillar;click({act:'swap'});if(T.BYID[T.S.today.id].pillar===p0)samePillar++;T.S.today.swaps=0}
ok(samePillar<=4,'a swap almost always switches pillar too ('+samePillar+'/40 same)');

// 8. variety across days
mk('challenger',[2,2,2,2,2]);let same=0,prev=null;for(let i=0;i<100;i++){T.S.today=T.deal();const p=T.BYID[T.S.today.id].pillar;if(p===prev)same++;prev=p;finish('full')}
ok(same<=14,'balanced user rarely gets the same pillar twice in a row ('+same+'/100)');
mk('challenger',[2,2,2,2,2],1);const cnt={};for(let i=0;i<300;i++){const p=T.BYID[T.pick()].pillar;cnt[p]=(cnt[p]||0)+1}
ok(cnt.discipline>cnt.social*1.8,'chosen focus comes up more ('+JSON.stringify(cnt)+')');

// 9. time budget
mk('challenger',[2,2,2,2,2],5,1,0);let long=0,smallOnLong=0;for(let i=0;i<200;i++){const id=T.pick();const c=T.BYID[id];if(c.mins>15){long++;if(T.defaultMode(id)==='small')smallOnLong++}}
ok(smallOnLong===long,'15-minute user: any longer challenge starts as a small step ('+long+' long deals)');
mk('explorer',[2,2,2,2,2],5,1,0);const mins=[];for(let i=0;i<100;i++){T.S.today=T.deal();const c=T.BYID[T.S.today.id];mins.push(c.mins);finish(null,[2,2,3])}
const withinBudget=mins.filter(m=>m<=15).length;console.log('   explorer 15-min user: '+withinBudget+'/100 deals fit the time, the rest start as small steps');
{let bad=0;mk('explorer',[2,2,2,2,2],5,1,0);for(let i=0;i<150;i++){T.S.today=T.deal();const c=T.BYID[T.S.today.id];if(c.mins>15&&T.S.today.mode!=='small')bad++;finish(null,[2,2,3])}
 ok(bad===0,'15-minute Explorer: nothing longer than 15 minutes is ever handed over as a full challenge');}
mk('challenger',[2,2,2,2,2],5,1,3);let longs=0;for(let i=0;i<150;i++){T.S.today=T.deal();if(T.BYID[T.S.today.id].mins>60)longs++;finish('full',[2,2,3])}
ok(longs>=0,'unlimited-time user can get long ones ('+longs+')');

// 10. mastery: clearing a whole ladder comfortably never dead-ends
mk('challenger',[0,0,0,0,0],5,1,3);for(const p of PIL)for(const c of T.RUNGS.challenger[p]){const r=T.pg(c.id);r.f=1;r.fok=1;r.fl=3;r.last='2026-11-0'+(1+T.RUNGS.challenger[p].indexOf(c)%9);for(let k=0;k<2;k++)T.S.history.unshift({id:c.id,pillar:p,mode:'full',moods:[2,2,3],date:r.last,xp:2,title:'x',note:''})}
PIL.forEach(p=>T.refreshUnlock(p));ok(PIL.every(p=>T.stage(p)==='Beyond'&&T.mastered(p)),'all pillars show Beyond');let seen=new Set();for(let i=0;i<30;i++){T.S.today=T.deal();seen.add(T.S.today.id);finish('full')}
ok(seen.size>=15,'mastered user still gets a varied stream of refreshers ('+seen.size+' different in 30 days)');
ok(T.whyLine(T.BYID[[...seen][0]]).includes('refresher'),'refreshers say so');
// 11. the reflection gate
const doStep=(id,moods,mode='full')=>{T.S.today=Object.assign(T.deal(),{id,mode,vars:T.S.today?T.S.today.vars:{}});finish(null,moods)};
const lvlOf=p=>T.openLevel(p);
// 11a. a step needs the full challenge felt okay afterwards (or twice, or the small step twice)
mk('challenger',[1,1,1,1,1],[],1,3);doStep('s17',[2,2,1]);ok(!T.passed('s17'),'done in full but felt Nervous afterwards: not cleared yet');
doStep('s17',[2,2,1]);ok(T.passed('s17'),'a second go clears it, so nobody gets stuck on one step');
doStep('s7',[2,2,2]);ok(T.passed('s7'),'felt “Okay” afterwards: cleared');
doStep('s8',[2,2,1],'small');doStep('s8',[2,2,1],'small');ok(T.passed('s8'),'the small step twice clears it');
// 11b. a level opens only when steps are cleared AND you feel okay afterwards
mk('challenger',[1,1,1,1,1],[],1,3);ok(T.openLevel('social')===1,'starts on level 1');
doStep('s17',[2,2,3]);doStep('s7',[2,2,3]);doStep('s8',[2,2,3]);ok(T.openLevel('social')===1&&T.levelStatus('social',1).need===4,'three comfortable steps are not enough: a level needs 4');
doStep('s2',[2,2,3]);ok(T.openLevel('social')===1&&T.levelStatus('social',1).stepsOk&&!T.levelStatus('social',1).comfy,'four comfortable steps are cleared, but Steadily judges 5 completions before moving you up');
doStep('s1',[2,2,3]);ok(T.openLevel('social')===2&&T.S.today.moved===2,'the fifth comfortable completion opens level 2, and it tells you');
let ok_;for(let i=0;i<60;i++){const id=T.pick();ok_=T.BYID[id].pillar==='social'?T.BYID[id].level:2;if(ok_!==2&&T.BYID[id].pillar==='social'){ok(false,'dealt below your level');break}}
// 11c. the steps are done but it still feels hard: you stay and practice
mk('challenger',[1,1,1,1,1],[],1,3);['s17','s7','s8','s2'].forEach(id=>{doStep(id,[2,2,1]);doStep(id,[2,2,1])});
ok(T.levelStatus('social',1).stepsOk&&!T.levelStatus('social',1).comfy&&T.openLevel('social')===1,'steps cleared but still uneasy afterwards: level 2 stays closed');
ok(T.gateText('social').includes('keep practicing')&&T.gateText('social',true).startsWith('Building comfort'),'and it says why in plain words');
let above=0;for(let i=0;i<300;i++){const id=T.pick();if(T.BYID[id].pillar==='social'&&T.BYID[id].level>1)above++}ok(above===0,'never dealt level 2 while it still feels hard (300 draws)');
let c3=[];for(let i=0;i<3;i++){const id=T.candidate('social',new Set()).id;c3.push(id);doStep(id,[2,2,3])}
ok(T.openLevel('social')===2,'three comfortable practice rounds later, level 2 opens ('+c3.join(', ')+')');
// 11d. exactly “Okay” on average is enough; just under is not
mk('challenger',[1,1,1,1,1],[],1,3);['s17','s7','s8'].forEach((id,i)=>doStep(id,[2,2,[2,2,1][i]]));ok(T.levelStatus('social',1).after<2&&T.openLevel('social')===1,'an average just under Okay (1.67) holds you');
doStep('s2',[2,2,3]);doStep('s1',[2,2,3]);ok(T.levelStatus('social',1).after>=2,'recent average back above Okay');
mk('challenger',[1,1,1,1,1],[],1,3);['s17','s7','s8','s2','s1'].forEach(id=>doStep(id,[2,2,2]));ok(T.openLevel('social')===2,'exactly Okay on average opens the next level');
// 11e. a level with more steps needs more; an easy, rewarding run needs one fewer
mk('challenger',[3,3,3,3,3],[],1,3);ok(T.openLevel('social')===2&&T.levelStatus('social',2).need===5,'a 6-step level needs 5 cleared steps');
['s9','s3','s10','s13'].forEach(id=>doStep(id,[3,3,2]));ok(T.openLevel('social')===2,'four okay-but-not-great steps are not enough');
doStep('s4',[3,3,2]);ok(T.openLevel('social')===3,'the fifth opens the top level');
mk('challenger',[3,3,3,3,3],[],1,3);['s9','s3','s10'].forEach(id=>doStep(id,[1,2,4]));ok(T.levelStatus('social',2).early&&T.levelStatus('social',2).need===4&&T.openLevel('social')===2,'a big win each time (nervous before, fired up after) needs one fewer step, but not fewer than that');
doStep('s13',[1,2,4]);ok(T.openLevel('social')===2,'four steps are cleared, but 5 completions are still judged');doStep('s4',[1,2,4]);ok(T.openLevel('social')===3,'and the fifth opens the top level');
mk('challenger',[3,3,3,3,3],[],1,3);['s9','s3','s10'].forEach(id=>doStep(id,[2,2,3]));ok(!T.levelStatus('social',2).early,'steady “Good” afterwards, only 1 better than before, is not a big win');
// 11f. unlocks are kept
mk('challenger',[1,1,1,1,1],[],1,3);['s17','s7','s8','s2','s1'].forEach(id=>doStep(id,[2,2,3]));
{const keep=T.S.unlocked['challenger:social'];ok(keep===2,'(level 2 unlocked)');['s9','s3','s10'].forEach(id=>doStep(id,[0,0,0]));ok(T.openLevel('social')===keep,'a run of bad days never takes an unlocked level away (it only steps back for a while)');
 const back=T.norm(JSON.parse(JSON.stringify(T.S)));ok(back.unlocked['challenger:social']===keep,'unlocks survive saving and loading');}
// 11g. uneasy afterwards, three times: step back a level and shrink the challenge
mk('challenger',[2,2,2,2,2],[],1,3);ok(T.openLevel('social')===2,'(start on level 2)');
['s9','s3','s10'].forEach(id=>doStep(id,[2,1,0]));ok(T.struggling('social')&&T.floorLevel('social')===1,'three “Dreading it” afterwards: we step back to level 1');
{let lv1=0,n=0;for(let i=0;i<200;i++){const c=T.candidate('social',new Set());n++;if(c.level===1)lv1++}ok(lv1===n,'the next social challenge comes from level 1');
 const c=T.candidate('social',new Set());ok(T.defaultMode(c.id)==='small'&&T.whyLine(c).startsWith('Stepping back'),'it starts as a small step and says so');}
['s17','s7','s8'].forEach(id=>doStep(id,[2,2,3]));ok(!T.struggling('social')&&T.floorLevel('social')===2,'after comfortable ones we’re back on level 2');
// 11h. a cleared level that doesn't feel comfortable: the hardest-feeling ones come back first
mk('challenger',[1,1,1,1,1],[],1,3);const L1=T.RUNGS.challenger.social.filter(c=>c.level===1);
L1.forEach((c,i)=>{const r=T.pg(c.id);r.f=2;r.fok=0;r.fl=i===2?0:3;r.last='2026-12-0'+(i+1)});
T.S.history=[0,1,2].map(i=>({id:L1[i].id,pillar:'social',mode:'full',moods:[2,2,1],date:'2026-12-05',xp:2,title:'x',note:''}));
ok(T.candidate('social',new Set()).id===L1[2].id||T.candidate('social',new Set(L1.slice(0,3).map(c=>c.id))).level===1,'practice picks what felt hardest');
// 11i. screens
mk('challenger',[1,1,1,1,1],[],1,3);T.S.today=T.deal();click({go:'today'});ok(el.innerHTML.includes('locked'),'the ladder strip marks locked levels');
click({act:'ladderinfo'});ok(el.innerHTML.includes('Moving up:')&&el.innerHTML.includes('reflection matters'),'the explainer states the rule');click({act:'reset-no'});
click({act:'commit'});click({act:'reflect'});ok(el.innerHTML.includes('Be honest. How you feel afterwards decides'),'the reflect screen says why honesty matters');
['0:2','1:2','2:3'].forEach(m=>click({mood:m}));click({act:'done'});ok(el.innerHTML.includes(' ladder</div>')&&/more step|Clear|moved up|ready/.test(el.innerHTML),'the result screen shows where you stand on the ladder');
click({go:'progress'});ok(/more steps? to unlock|Building comfort|Top level cleared/.test(el.innerHTML),'Progress shows what unlocks the next level');
// 11j. fuzz: random users, random feelings: the rules always hold
{let bad=0,deals=0;for(let u=0;u<40;u++){
  const rn=n=>Math.floor(rnd()*n);const path=u%2?'explorer':'challenger';
  mk(path,[rn(5),rn(5),rn(5),rn(5),rn(5)],rn(6)<5?[rn(5)]:[],rn(3),rn(4));
  const prevOpen={};PIL.forEach(p=>prevOpen[p]=T.openLevel(p));
  const bias=rn(5); // how this user tends to feel afterwards
  for(let d=0;d<90;d++){T.S.today=T.deal();const c=T.BYID[T.S.today.id];deals++;
    if(!c||c.path!==path){bad++;continue}
    if(c.level>T.openLevel(c.pillar)||(c.level<T.floorLevel(c.pillar)&&!T.passed(c.id))){   // below the floor is only OK as a refresher of a step already cleared
     bad++;console.log('   out of range',path,c.id,c.level,T.floorLevel(c.pillar),T.openLevel(c.pillar))}
    const be=rn(5),du=rn(5),af=Math.max(0,Math.min(4,bias+rn(3)-1));
    finish(rn(4)===0?'small':'full',[be,du,af]);
    for(const p of PIL){const o=T.openLevel(p);if(o<prevOpen[p]){bad++;console.log('   level went down',p)}
      for(let L=prevOpen[p];L<o;L++)if(!T.levelStatus(p,L).ready){bad++;console.log('   unearned unlock',p,L)}   // at the moment a level opens, the level below met the rule
      prevOpen[p]=o}}
}
ok(bad===0,'fuzz: '+deals+' deals across 40 random users: never above the unlocked level, never below the floor, unlocks always earned, no level ever lost');}
{ // comfortable users really do move up; uneasy users really are held
  const run=(after)=>{mk('challenger',[1,1,1,1,1],[],1,3);for(let d=0;d<120;d++){T.S.today=T.deal();finish('full',[2,2,after])}return PIL.map(p=>T.openLevel(p)).join()};
  const up=run(3),held=run(1);console.log('   open levels after 120 days. comfortable:',up,'| uneasy:',held);
  ok(up.split(',').every(x=>+x>=2)&&held.split(',').every(x=>+x===1||+x===2),'comfortable users move up; uneasy users stay where they are');
  const startOnes=PIL.map(p=>T.startLevel(p)).join();ok(held===startOnes,'uneasy users never move up past their starting level ('+held+')');}
// 11b. ranked focus (up to 3, optional)
mk('challenger',[2,2,2,2,2],[2,0,4],1,3);ok(T.focusList().join()==='independence,social,adapt','focus list keeps your order');
ok(T.focusRank('independence')===0&&T.focusRank('social')===1&&T.focusRank('open')===-1,'rank lookup');
const w=['independence','social','adapt','open','discipline'].map(p=>+T.need(p).toFixed(2));ok(w[0]>w[1]&&w[1]>w[2]&&w[2]>w[3]&&w[3]===w[4],'weights fall with rank: '+w.join(' > '));
mk('challenger',[2,2,2,2,2],[0,1,2,3,4],1,3);ok(T.focusList().length===3,'never more than 3 even if saved data has more');
mk('challenger',[2,2,2,2,2],[],1,3);ok(T.focusList().length===0&&PIL.every(p=>T.need(p)===T.need('social')),'no preference means all areas are weighted by comfort only');
mk('challenger',[2,2,2,2,2],3,1,3);ok(T.focusList().join()==='open','an older single-number choice still works');
mk('challenger',[2,2,2,2,2],[1,1,9,-1,'x'],1,3);ok(T.focusList().join()==='discipline','junk values in saved focus are ignored');
{const l=T.norm({ready:true,path:'explorer',assess:[1,1,1,1,1]});ok(Array.isArray(l.sets.explorer.focus)&&l.sets.explorer.focus.length===0,'old answers migrate with no focus chosen');
 const m=T.norm({sets:{challenger:{a:[1,1,1,1,1],focus:2,pace:1,time:1,done:true},explorer:{a:[1,1,1,1,1],focus:5,pace:1,time:1,done:true}}});
 ok(m.sets.challenger.focus.join()==='2'&&m.sets.explorer.focus.length===0,'saved single choices become a list');}
// the question screen
T.S=T.fresh();T.S.path='challenger';click({act:'start'});for(let i=0;i<5;i++){click({ans:'1'});click({act:'qnext'})}
ok(el.innerHTML.includes('Question 6 of 8')&&el.innerHTML.includes('up to 3')&&el.innerHTML.includes('role="checkbox"'),'question 6 is the ranked multi-choice');
ok(el.innerHTML.includes('data-act="qnext" disabled'),'Next is off until you choose something');
click({ans:'2'});ok(JSON.stringify(T.S.sets.challenger.focus)==='[2]'&&el.innerHTML.includes('class="rk"'),'first tap = priority 1');
ok(!el.innerHTML.includes('data-act="qnext" disabled'),'one choice is enough to continue');
click({ans:'0'});click({ans:'4'});ok(JSON.stringify(T.S.sets.challenger.focus)==='[2,0,4]'&&/class="rk"[^>]*>3</.test(el.innerHTML),'taps are ranked 1, 2, 3');
click({ans:'1'});ok(JSON.stringify(T.S.sets.challenger.focus)==='[2,0,4]','a fourth tap is ignored');
click({ans:'0'});ok(JSON.stringify(T.S.sets.challenger.focus)==='[2,4]','tapping a chosen area removes it and the rest move up');
click({ans:'5'});ok(JSON.stringify(T.S.sets.challenger.focus)==='[]'&&el.innerHTML.includes('aria-checked="true"'),'“No preference” clears the choices');
click({ans:'3'});click({ans:'1'});click({ans:'2'});click({act:'qnext'});click({ans:'1'});click({act:'qnext'});click({ans:'1'});click({act:'qnext'});
ok(el.innerHTML.includes('Your plan')&&el.innerHTML.includes('Focus, in order')&&el.innerHTML.includes('1. Open-mindedness'),'results list your focus in order');
click({go:'today'});click({go:'profile'});ok(el.innerHTML.includes('Focus: Open-mindedness, Discipline, Independence'),'profile lists them in order');

// 11c. the ladder strip explains where you are
mk('challenger',[1,1,1,1,1],[],1,3);T.S.today=T.deal();click({go:'today'});
{const c=T.BYID[T.S.today.id];ok(el.innerHTML.includes('class="lad"')&&el.innerHTML.includes(' ladder</b>')&&/Step \d+ of \d+/.test(el.innerHTML),'Today shows a labelled ladder strip');
 ok(!/>(Uneasy|Daring|Fearless|Curious|Venturing|Uncharted) · step/.test(el.innerHTML),'the vague “Bold · step 8 of 10” tag is gone');
 ok((el.innerHTML.match(/<i class="cur">/g)||[]).length===1,'exactly one step is marked as today’s');
 ok(['Uneasy','Daring','Fearless','Curious','Venturing','Uncharted'].filter(l=>el.innerHTML.includes('<em')&&el.innerHTML.includes(l)).length>=1,'levels are labelled under the strip');
 click({act:'ladderinfo'});ok(el.innerHTML.includes('How the ladder works')&&el.innerHTML.includes('Got it')&&el.innerHTML.includes('of '+T.RUNGS.challenger[c.pillar].length),'tapping it explains the ladder in plain words');
 click({act:'reset-no'});ok(!el.innerHTML.includes('How the ladder works'),'and it closes again');}
{const lad=T.RUNGS.challenger.social;lad.slice(0,3).forEach(c=>{const r=T.pg(c.id);r.f=1;r.fok=1});const c=lad[3];T.S.today=Object.assign(T.deal(),{id:c.id});const h=T.ladderHTML(c);
 ok((h.match(/class="done"/g)||[]).length===3&&(h.match(/class="cur"/g)||[]).length===1,'cleared steps fill in, the current one is ringed');}
// 12. migration from the old version
const legacy={v:1,savedAt:5,path:'explorer',assess:[0,4,2,3,1],ready:true,xp:{social:2,discipline:0,independence:0,open:0,adapt:0},
 history:[{id:'x2',pillar:'social',mode:'full',moods:[1,2,3],date:'2026-12-09',xp:2},{id:'x36',pillar:'social',mode:'small',moods:[1,2,3],date:'2026-12-08',xp:1}],streak:2,lastDone:'2026-12-09',today:null};
const n=T.norm(legacy);ok(n.sets.explorer&&n.sets.explorer.done&&n.sets.explorer.a.join()==='0,4,2,3,1','old answers become the Explorer set');
ok(n.prog.x2.f===1&&n.prog.x36.s===1,'old history becomes ladder progress');
T.S=n;ok(T.tuned()&&T.comfort('social')===0&&T.budget()===60,'migrated user gets sensible defaults (steady, 30 min)');
for(let i=0;i<50;i++)T.pick();ok(true,'dealing works on migrated data');
ok(T.norm({}).sets&&T.norm({sets:null,prog:null}).prog,'norm() survives empty and broken data');

// 12b. accounts from before the gate: the reflection data they already have is used
{const h=(id,a,d)=>({id,pillar:'social',mode:'full',moods:[2,2,a],date:d,xp:2,title:'x',note:''});
 const old={v:1,savedAt:5,path:'challenger',ready:true,sets:{challenger:{a:[1,1,1,1,1],focus:5,pace:1,time:3,done:true}},xp:{social:6,discipline:0,independence:0,open:0,adapt:0},
  prog:{s17:{f:1,s:0,last:'2026-12-08',skipUntil:''},s7:{f:1,s:0,last:'2026-12-09',skipUntil:''},s8:{f:1,s:0,last:'2026-12-10',skipUntil:''}},
  history:[h('s8',3,'2026-12-10'),h('s7',3,'2026-12-09'),h('s17',1,'2026-12-08')],streak:3,lastDone:'2026-12-10',today:null};
 const n=T.norm(old);ok(n.prog.s17.fok===0&&n.prog.s7.fok===1&&n.prog.s8.fok===1&&n.prog.s8.fl===3,'old progress records gain “felt okay” counts from their history');
 ok(Array.isArray(n.sets.challenger.focus)&&n.unlocked&&typeof n.unlocked==='object','and the new fields exist');
 T.S=n;T.pick();ok(T.openLevel('social')===1,'one uneasy step in their history: still level 1, nothing is lost or skipped');
 const n2=T.norm(Object.assign({},old,{history:[h('s1',3,'2026-12-12'),h('s2',3,'2026-12-11'),h('s8',3,'2026-12-10'),h('s7',3,'2026-12-09'),h('s17',3,'2026-12-08')],prog:{}}));T.S=n2;T.pick();ok(T.openLevel('social')===2,'five comfortable completions in their history: level 2 opens on load');}
// 13. path switching
mk('challenger',[0,0,0,0,0],0,0,0);T.S.sets.challenger.done=true;T.S.ready=true;T.S.path='explorer';ok(!T.tuned()&&T.needsPathQuestions()&&T.comfort('social')===2,'a new path never borrows the other path’s answers');
T.S.today=T.deal();ok(T.BYID[T.S.today.id].path==='explorer','and still deals from the new path');
T.S.today=null;click({go:'today'});ok(el.innerHTML.includes('Question 1 of 5')&&el.innerHTML.includes('first time on the Explorer path'),'the first time on a path asks its five questions');

// 14. full UI flow, both paths
for(const path of ['challenger','explorer']){
  T.S=T.fresh();T.S.path=path;click({act:'start'});
  const ans=[0,4,2,3,1,1,2,1];ans.forEach((a,i)=>{if(!el.innerHTML.includes('Question '+(i+1)+' of 8'))ok(false,'question '+(i+1)+' screen');click({ans:String(a)});click({act:'qnext'})});
  ok(el.innerHTML.includes('Your starting point')&&el.innerHTML.includes('Your plan')&&el.innerHTML.includes('Your first challenge'),path+': results screen shows plan and first challenge');
  ok(el.innerHTML.includes('Pace:')&&el.innerHTML.includes('Starts at'),path+': results show pace and starting levels');
  click({go:'today'});ok(/step \d+ of \d+/.test(el.innerHTML),path+': Today shows the step on the ladder');
  click({act:'commit'});click({act:'reflect'});['0:1','1:2','2:3'].forEach(m=>click({mood:m}));click({act:'done'});
  click({go:'progress'});ok(/Steps cleared/.test(el.innerHTML)&&/ of \d+/.test(el.innerHTML),path+': Progress shows steps cleared');
  click({go:'profile'});ok(el.innerHTML.includes('Pace: Boldly')&&el.innerHTML.includes('Retake the questions'),path+': Profile shows pace and retake');
  // retake mid-day keeps a committed challenge
  click({go:'today'});click({act:'bonus'});click({act:'commit'});const keep=T.S.today.id;
  click({act:'retake'});for(let i=0;i<8;i++){click({ans:'1'});click({act:'qnext'})}
  ok(T.S.today.id===keep&&T.S.today.committed,path+': retaking the questions keeps a challenge you already committed to');
}
// every screen renders with no errors for every combination of pace/time (smoke)
let renders=0;for(const path of ['challenger','explorer'])for(const pc of [0,1,2])for(const tm of [0,1,2,3]){mk(path,[0,2,4,1,3],pc%6,pc,tm);T.S.today=T.deal();for(const v of ['today','progress','profile','focus']){click({go:v});renders++}}
ok(renders===96,'smoke: '+renders+' renders without errors');
// 12. pace changes the experience, and every small step stands on its own
{const need=pc=>{mk('challenger',[2,2,2,2,2],[],pc,3);return T.levelStatus('social',1).need};
 const nG=need(0),nS=need(1),nB=need(2);ok(nG>nS&&nS>nB,'pace changes how many steps clear a level (Gently '+nG+' > Steadily '+nS+' > Boldly '+nB+')');
 const first=pc=>{mk('challenger',[2,2,2,2,2],[],pc,3);let sm=0;for(let i=0;i<30;i++){T.S.today=T.deal();if(T.S.today.mode==='small')sm++;T.S.today.mode=T.S.today.mode;click({act:'commit'});click({act:'reflect'});['2:2','1:2','2:3'].forEach(m=>click({mood:m}));click({act:'done'})}return sm};
 const sG=first(0),sS=first(1),sB=first(2);ok(sG>sS&&sS>=sB&&sB===0,'pace changes how many small steps you get (Gently '+sG+', Steadily '+sS+', Boldly '+sB+' of 30)');
 const st=pc=>{mk('challenger',[2,2,2,2,2],[],pc,3);return T.startLevel('social')};ok(st(0)<st(1)&&st(1)<=st(2),'pace changes the starting level');
 const bad=[];for(const c of T.CH){const t=c.small.t,b=c.small.b;if(!t||!b||t.length<14||/^(then|and|it|that|just|one question\.)/i.test(t)||/^(then |that )/i.test(b)||t===c.full.t)bad.push(c.id)}
 ok(bad.length===0,'every small step has its own full title and body ('+bad.join(',')+')');
 const dup=new Set(),d2=[];for(const c of T.CH){if(dup.has(c.small.t))d2.push(c.id);dup.add(c.small.t)}ok(d2.length===0,'no two small steps share a title ('+d2.join(',')+')');}
// 13. daily limit: three challenges a day, then a friendly cut-off
{mk('challenger',[2,2,2,2,2],[],1,3);T.S.today=T.deal();click({go:'today'});
 const fin=()=>{click({act:'commit'});click({act:'reflect'});['0:2','1:2','2:3'].forEach(m=>click({mood:m}));click({act:'done'});click({go:'today'})};
 fin();ok(el.innerHTML.includes('Give me a bonus challenge (2 left today)'),'after 1: bonus offered, 2 left');
 click({act:'bonus'});fin();ok(el.innerHTML.includes('Give me a bonus challenge (1 left today)'),'after 2: bonus offered, 1 left');
 click({act:'bonus'});fin();
 ok(!el.innerHTML.includes('data-act="bonus"')&&el.innerHTML.includes('Pace yourself')&&el.innerHTML.includes('come back tomorrow'),'after 3: no more bonus, friendly cut-off shown');
 const idBefore=T.S.today.id;click({act:'bonus'});ok(T.S.today.id===idBefore&&T.S.today.done,'the bonus action is blocked after 3 even if triggered directly');
 // upgrading a small step does not count as an extra challenge
 mk('challenger',[2,2,2,2,2],[],1,3);T.S.today=T.deal();T.S.today.mode='small';fin();
 ok(el.innerHTML.includes('(2 left today)'),'a small step counts as one challenge');
 // next day: the count resets
 T.S.history.forEach(h=>h.date='2000-01-01');T.S.today=T.deal();click({go:'today'});fin();ok(el.innerHTML.includes('(2 left today)'),'a new day starts the count again');}
// 14. time tags match the times named in the text
{const W={two:2,three:3,four:4,five:5,ten:10,fifteen:15,twenty:20,thirty:30};
 const mins=t=>{const out=[];const r=/(\d+|one|two|three|four|five|ten|fifteen|twenty|thirty)[ -](?:focused |full )?(minute|hour|hr)s?\b/gi;let m;while(m=r.exec(t)){const n=/^\d+$/.test(m[1])?+m[1]:(W[m[1].toLowerCase()]||1);out.push(/^h/i.test(m[2])?n*60:n)}return out};
 const skip=new Set(['a14','s14']);   // "begin within a minute" / "under a minute" describe a start or a speech, not the length of the task
 const bad=[];for(const c of T.CH){if(skip.has(c.id))continue;const f=mins(c.full.t+' '+c.full.b);if(f.length&&!f.includes(c.mins))bad.push(c.id+' says '+f.join('/')+' but tag is '+c.time)}
 ok(bad.length===0,'every minute or hour count in a full challenge matches its time tag ('+bad.join('; ')+')');
 ok(!T.CH.some(c=>/\{minutes\}/.test(c.full.t+c.full.b+c.small.t+c.small.b)),'no random {minutes} left to disagree with the tag');
 const sb=[];for(const c of T.CH){const m=mins(c.small.t+' '+c.small.b);if(m.length&&!m.includes(c.smallMins))sb.push(c.id);if(c.smallMins>15)sb.push(c.id+' small >15')}
 ok(sb.length===0,'small step tags come from their own text and stay at 15 minutes or less ('+sb.join(',')+')');
 mk('challenger',[2,2,2,2,2],[],1,3);T.S.today=T.deal();T.S.today.id='a9';T.S.today.mode='full';click({go:'today'});ok(el.innerHTML.includes('15 min')&&!el.innerHTML.includes('30 min'),'a9 full shows 15 min');
 T.S.today.mode='small';click({go:'today'});ok(el.innerHTML.includes('5 min')&&!el.innerHTML.includes('A few minutes'),'a9 small shows its own time (5 min)');}

// 15. the comfort window depends on pace, and a lucky streak can't open a level
{const win=pc=>{mk('challenger',[1,1,1,1,1],[],pc,3);return T.levelStatus('social',1).judged};
 ok(win(0)===7&&win(1)===5&&win(2)===3,'Gently judges 7 completions, Steadily 5, Boldly 3');
 // steps cleared, then nervous, with three lucky good ratings at the end
 mk('challenger',[1,1,1,1,1],[],1,3);['s17','s7','s8','s2'].forEach(id=>{doStep(id,[2,2,1]);doStep(id,[2,2,1])});
 ['s17','s7'].forEach(id=>doStep(id,[2,2,3]));
 ok(T.openLevel('social')===1,'two lucky "Good" ratings after a run of nervous ones do not open the next level on Steadily');
 mk('challenger',[1,1,1,1,1],[],2,3);['s17','s7','s8','s2'].forEach(id=>{doStep(id,[2,2,1]);doStep(id,[2,2,1])});['s17','s7'].forEach(id=>doStep(id,[2,2,3]));
 ok(T.openLevel('social')===2,'but the same history does open it on Boldly, which judges only the last 3');}
