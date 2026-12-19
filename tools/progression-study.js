// R23: which rule should decide when someone moves up a level?
//   Use:  node tools/progression-study.js   (simulation that compares level-up rules through the real dealing code)
// Three promotion rules are run through the app's real dealing and recording code on simulated people.
// The simulated people are an ASSUMPTION (a made-up mood model, below), not real users.
import { T, store } from '../tests/harness.js';
import { experiment } from '../src/engine.js';

let seed=2026;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
Math.random=rnd;
const gauss=()=>{let u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const PIL=T.PILLARS.map(p=>p[0]);

// ---- the three rules ----
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const last=(st,k)=>st.done.slice(0,k);
const RULES={
  'A  Count only':(p,L,st)=>{            // move up after enough steps are attempted, however they felt
    const tried=T.ladder(p).filter(c=>c.level===L&&T.S.prog[c.id]&&(T.S.prog[c.id].f+T.S.prog[c.id].s)>0).length;return tried>=st.need},
  'B  Calm before':(p,L,st)=>st.done.length>=3&&avg(last(st,3).map(h=>h.moods[0]))>=3,   // the app\'s first rule: feeling calm going in
  'C  Gate, last 3 (first version)':(p,L,st)=>st.stepsOk&&last(st,3).length>=3&&avg(last(st,3).map(h=>h.moods[2]))>=2,
  'D  Gate, all of last 3 Okay':(p,L,st)=>st.stepsOk&&last(st,3).length>=3&&Math.min(...last(st,3).map(h=>h.moods[2]))>=2,
  'E  Gate, last 5':(p,L,st)=>st.stepsOk&&last(st,5).length>=5&&avg(last(st,5).map(h=>h.moods[2]))>=2,
  'F  Gate, last 7':(p,L,st)=>st.stepsOk&&last(st,7).length>=7&&avg(last(st,7).map(h=>h.moods[2]))>=2,
  'G  In the app now (real code)':null,   // null = the app\'s own rule: 3, 5 or 7 by pace; Steadily (used here) = 5, so G should match E
};

// ---- the simulated person ----
// Capacity r is "the highest level I can do comfortably", per pillar, and it follows the person's questionnaire answer
// for that pillar (0 = avoid it ... 4 = comfortable). Easier challenges feel better, harder ones feel worse.
const CAP=a=>0.5+0.55*a;
const PROFILES={Anxious:{a:[0,0,0,1,1]},Typical:{a:[1,1,2,2,2]},Confident:{a:[3,3,4,4,4]}};
const mood=(x,noise)=>clamp(Math.round(2+1.3*x+noise*gauss()),0,4);
function person(profile,noise){
  const r={};PIL.forEach((p,i)=>r[p]=Math.max(0.2,CAP(PROFILES[profile].a[i])+0.3*gauss()));
  return{profile,r,noise};
}
function runUser(profile,noise,days,pace=1){
  const u=person(profile,noise);
  const S=T.fresh();S.path='challenger';S.ready=true;S.sets.challenger={a:PROFILES[profile].a,focus:[],pace,time:3,done:true};T.S=S;
  const out={start:avg(PIL.map(p=>T.openLevel(p))),afterLow:0,total:0,badRuns:0,run:0,firstUnlock:null,lvlAt:{},mastered:0};
  for(let d=1;d<=days;d++){
    T.S.today=T.deal();const c=T.BYID[T.S.today.id],t=T.S.today,eff=c.level-(t.mode==='small'?0.8:0);
    const x=u.r[c.pillar]-eff;
    const b=mood(0.8*x-0.3,noise*0.7),a=mood(x,noise),du=mood(0.9*x,noise);
    t.committed=true;T.recordCompletion([b,du,a],'');
    out.total++;if(a<=1){out.afterLow++;out.run++;if(out.run===3)out.badRuns++}else out.run=0;
    u.r[c.pillar]+=a>=2?0.045:a===1?0.015:0;                 // doing things you can handle builds capacity; stretching helps a little
    if(out.firstUnlock===null&&Object.keys(T.S.unlocked).length>0)out.firstUnlock=d;   // an earned level-up, not the starting level
    if(d===30||d===60||d===days)out.lvlAt[d]=avg(PIL.map(p=>T.openLevel(p)));
  }
  return out;
}
function study(noise,users,days,only,pace=1){
  const rows=[];
  for(const [name,fn] of Object.entries(only||RULES)){
    experiment.ready=fn;
    for(const prof of Object.keys(PROFILES)){
      const R=[];for(let i=0;i<users;i++)R.push(runUser(prof,noise,days,pace));
      const m=k=>avg(R.map(r=>r[k]));
      const fu=R.filter(r=>r.start<3).map(r=>r.firstUnlock).filter(x=>x!==null).sort((a,b)=>a-b);
      rows.push({rule:name,profile:prof,uneasy:100*R.reduce((s,r)=>s+r.afterLow,0)/R.reduce((s,r)=>s+r.total,0),bad:m('badRuns'),
        lv30:avg(R.map(r=>r.lvlAt[30])),lv60:avg(R.map(r=>r.lvlAt[60])),lvEnd:avg(R.map(r=>r.lvlAt[days])),
        firstMed:fu.length?fu[Math.floor(fu.length/2)]:null,never:100*(1-fu.length/Math.max(1,R.filter(r=>r.start<3).length)),allTop:R.every(r=>r.start>=3)});
    }
  }
  experiment.ready=null;return rows;
}
const f=(x,d=1)=>x==null?'never':x.toFixed(d);
export function print(rows,title){
  console.log('\n'+title+'\n');
  console.log('| Rule | Person | Felt uneasy or worse afterwards | 3-in-a-row uneasy streaks per person | Avg level day 30 | day 60 | day 120 | Median day of first earned level-up | Never moved up |');
  console.log('|---|---|---|---|---|---|---|---|---|');
  for(const r of rows)console.log(`| ${r.rule} | ${r.profile} | ${f(r.uneasy)}% | ${f(r.bad,2)} | ${f(r.lv30,2)} | ${f(r.lv60,2)} | ${f(r.lvEnd,2)} | ${r.allTop?'n/a, starts at top':(r.firstMed??'never')} | ${r.allTop?'n/a':f(r.never,0)+'%'} |`);
}
if(process.argv[1].endsWith('progression-study.js')){
  const N=60,DAYS=120;
  print(study(0.6,N,DAYS),`Table 1. Seven promotion rules, Steadily pace. ${N} simulated people per row, ${DAYS} days, one challenge a day, reaction noise 0.6`);
  print(study(0.9,N,DAYS),'Table 2. Same, with more random reactions (noise 0.9)');
  const rows=[];for(const pc of [0,1,2]){for(const r of study(0.6,N,DAYS,{x:null},pc)){r.rule=['Gently (judges 7)','Steadily (judges 5)','Boldly (judges 3)'][pc];rows.push(r)}}
  print(rows,'Table 3. The rule in the app, by pace (real code)');
}
