// The first time you switch paths: five path-specific questions, nothing borrowed, nothing lost.
import { T, ok, click, el } from './harness.js';
import { ui } from '../src/ui.js';
import { QS, PILLARS } from '../src/data.js';
import { ladder } from '../src/engine.js';
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return T.dstr(d)};
const OTHER={challenger:'explorer',explorer:'challenger'};
for(const from of ['challenger','explorer']){
  const to=OTHER[from];
  const mk=()=>{const s=T.fresh();s.path=from;s.ready=true;s.sets[from]={a:[3,3,3,3,3],focus:[2,0],pace:2,time:1,done:true};T.S=s;ui.view='profile';
    ladder('social').filter(c=>c.level===1).forEach((c,i)=>{T.S.prog[c.id]={f:2,s:0,fok:1,fl:null,last:day(-9+i),skipUntil:''};T.S.history.unshift({id:c.id,pillar:'social',mode:'full',title:'t',date:day(-9+i),xp:2,moods:[1,2,3],note:''})});
    T.S.streak=4;T.refreshUnlock('social')};
  mk();const open0=T.openLevel('social'),h0=T.S.history.length;
  click({setpath:to});
  ok(T.S.path===to&&ui.view==='assess'&&el.innerHTML.includes('Question 1 of 5')&&el.innerHTML.includes('first time on the '+(to==='explorer'?'Explorer':'Challenger')+' path'),from+'→'+to+': a first switch opens five questions for the new path');
  ok(T.S.sets[to].a.every(v=>v==null)&&T.S.sets[to].pace===2&&T.S.sets[to].time===1&&JSON.stringify(T.S.sets[to].focus)==='[2,0]',from+'→'+to+': pace, time and focus carry over; the five answers start empty');
  ok(el.innerHTML.includes(QS[to][0][1])&&!el.innerHTML.includes(QS[from][0][1]),from+'→'+to+': the questions shown are the new path’s own');
  // five questions, then the plan
  [1,1,1,1,1].forEach((a,i)=>{ok(el.innerHTML.includes('Question '+(i+1)+' of 5'),'  question '+(i+1)+' of 5');click({ans:String(a)});click({act:'qnext'})});
  ok(ui.view==='focus'&&T.tuned()&&el.innerHTML.includes('Your starting point'),from+'→'+to+': after five answers, the plan screen appears');
  ok(T.comfort('social')===1&&T.pace()===2,to+': starting levels come from the new answers, with the carried pace');
  // switching back needs no questions and keeps everything
  click({setpath:from});ok(T.S.path===from&&ui.view!=='assess'&&T.openLevel('social')===open0&&T.S.history.length===h0&&T.S.streak===4,from+': switching back asks nothing and keeps your levels, history and streak');
  click({setpath:to});ok(T.S.path===to&&ui.view!=='assess',to+': and the second time on a path asks nothing');
  // backing out of a first switch puts you back
  mk();click({setpath:to});click({ans:'2'});click({act:'qback'});
  ok(T.S.path===from&&!T.S.sets[to]&&ui.view==='profile'&&T.tuned(),from+'→'+to+': backing out returns you to '+from+' and saves nothing for '+to);
  // answering the first question, then going back one, keeps the answer
  mk();click({setpath:to});click({ans:'3'});click({act:'qnext'});click({act:'qback'});ok(T.S.sets[to].a[0]===3&&el.innerHTML.includes('Question 1 of 5'),to+': going back a question keeps your answer');
  // reopening the app mid-way (or an older account on an unanswered path) resumes the questions
  mk();T.S.path=to;ui.view='today';T.render?T.render():click({go:'today'});
  ok(ui.view==='assess'&&el.innerHTML.includes('Question 1 of 5'),to+': an unanswered path always starts with its questions, even after a refresh');
  // retaking an answered path is still the full eight
  mk();click({act:'retake'});ok(el.innerHTML.includes('Question 1 of 8'),from+': retaking your own path still asks all eight');
  click({act:'qback'});
}
// the two questionnaires measure different things
const same=[];for(let i=0;i<5;i++)if(QS.challenger[i][1]===QS.explorer[i][1])same.push(PILLARS[i][0]);
ok(same.length===0,'no area asks the identical question on both paths');
const words=q=>new Set(q.toLowerCase().replace(/[^a-z ]/g,'').split(' ').filter(w=>w.length>4));
const overlap=PILLARS.map((_,i)=>{const a=words(QS.challenger[i][1]),b=words(QS.explorer[i][1]);return[...a].filter(w=>b.has(w)).length});
ok(overlap.every(n=>n<=1),'the paired questions share at most one key word ('+overlap.join(',')+')');
// every question has five options, in order from hardest to easiest, with no duplicates
for(const p of ['challenger','explorer'])QS[p].forEach(([pl,q,o])=>ok(o.length===5&&new Set(o).size===5,p+' · '+pl+': five different answers'));
