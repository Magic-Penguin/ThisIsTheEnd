// The rules: placement, ladders, the reflection gate, dealing the daily challenge, and recording a completion. No DOM.
import { BYID, FOCUS_DESC, MOODS, NSTEPS, PACES, PILLARS, PNAME, QS, RUNGS, THEME, TIMES, fill, roll } from './data.js';
import { S, dstr, keep, save, setState, yest } from './state.js';
import { bumpStreak, streakNow } from './streak.js';
export { streakNow };
import { settings } from './settings.js';

export const STEPS=()=>[...QS[S.path].map(([p,q,o])=>({eyebrow:PNAME[p],lead:'Which sounds most like you?',q,opts:o.map(t=>({t}))})),
 {eyebrow:'Your focus',lead:'Optional. Tap up to 3, in order of priority. One is fine.',q:'Which areas do you most want to grow?',multi:3,opts:[...PILLARS.map(([p,n],i)=>({t:n,d:FOCUS_DESC[S.path][i]})),{t:'No preference',d:'Start with whatever I find hardest.'}]},
 {eyebrow:'Your pace',lead:'Pick one.',q:'How hard should we push you?',opts:PACES.map(([t,d])=>({t,d}))},
 {eyebrow:'Your time',lead:'Pick one.',q:'How much time can you give on a typical day?',note:'When you’re short on time, longer challenges are offered as a small step.',opts:TIMES.map(t=>({t}))}];
export const theme=()=>THEME[S.path]||THEME.challenger;
export const fullOf=()=>{const t=S.today,c=BYID[t.id];return{t:fill(c.full.t,t.vars),b:fill(c.full.b,t.vars)}};
export const shown=()=>{const t=S.today,c=BYID[t.id],x=t.mode==='small'?c.small:c.full;return{t:fill(x.t,t.vars),b:fill(x.b,t.vars)}};
// ---------- game logic ----------
// Each pillar is a ladder of challenges, easiest first (see RUNGS). Your answers decide which rung you start on,
// completing challenges moves you up, and the app never hands out something far above or below where you are.
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// level names differ by path: Challengers face fear, Explorers head into the unknown; finishing a ladder is "Beyond" on both
export const LEVELS={challenger:['Uneasy','Daring','Fearless'],explorer:['Curious','Venturing','Uncharted']};
export const lv=i=>LEVELS[S.path||'challenger'][i];
export const BEYOND='Beyond';
export const PACE_START=[[1,1,1,2,2],[1,1,2,2,3],[1,2,2,3,3]];
   // starting level by [pace][comfort]
export const BUDGET=[15,30,60,Infinity];
                         // minutes a day
export const DEFAULT_SET={a:[2,2,2,2,2],focus:[],pace:1,time:2};
export const blank=()=>({a:[null,null,null,null,null],focus:null,pace:null,time:null,done:false});
export const setOf=path=>S.sets[path]||(S.sets[path]=blank());
// the answers that apply right now: this path's own (answers are never borrowed from the other path), else middle-of-the-road defaults
export const eff=()=>{const own=S.sets[S.path];return own&&own.done?own:DEFAULT_SET};
export const tuned=()=>!!(S.sets[S.path]&&S.sets[S.path].done);
export const ansOf=i=>{const x=S.sets[S.path];if(!x)return null;const v=i<5?x.a[i]:i===5?x.focus:i===6?x.pace:x.time;return v==null?null:v};
export const comfort=p=>eff().a[PILLARS.findIndex(x=>x[0]===p)]??2;
export const pace=()=>clamp(eff().pace??1,0,2);
export const budget=()=>BUDGET[clamp(eff().time??2,0,3)];
// the areas you chose to grow, most important first (up to 3)
export const focusList=()=>{const f=eff().focus,l=Array.isArray(f)?f:typeof f==='number'?[f]:[];const out=[];for(const i of l)if(Number.isInteger(i)&&i>=0&&i<5&&!out.includes(PILLARS[i][0])&&out.length<3)out.push(PILLARS[i][0]);return out};
export const focusRank=p=>focusList().indexOf(p);
                // 0 = top pick, -1 = not chosen
export const joinNames=l=>l.length<3?l.join(' and '):l.slice(0,-1).join(', ')+' and '+l[l.length-1];
// After a retake, new answers can never start you above the level you had already earned (S.caps), so harder levels still come from reflections.
export const startLevel=p=>Math.min(PACE_START[pace()][clamp(comfort(p),0,4)],(S.caps||{})[ukey(p)]??3);
export const retake={backup:null};
export function beginRetake(){if(!retake.backup)retake.backup=JSON.parse(JSON.stringify(setOf(S.path)))}
export function cancelRetake(){if(retake.backup){S.sets[S.path]=retake.backup;retake.backup=null}}
export function finishRetake(){const b=retake.backup;retake.backup=null;if(!b)return;const nw=S.sets[S.path];S.sets[S.path]=b;const old={};for(const[p]of PILLARS)old[p]=openLevel(p);S.sets[S.path]=nw;if(!S.caps)S.caps={};for(const[p]of PILLARS){if(entries(p).length||S.unlocked[ukey(p)])S.caps[ukey(p)]=old[p];else delete S.caps[ukey(p)]}}
export const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return dstr(d)};
export const pg=id=>S.prog[id]||(S.prog[id]={f:0,s:0,fok:0,fl:null,last:'',skipUntil:''});
// a step is cleared when you've done it in full and felt at least “Okay” afterwards, or done it in full twice, or done the small step twice
export const passed=id=>{const r=S.prog[id];return !!r&&((r.fok||0)>=1||r.f>=2||r.s>=2)};
export const ladder=p=>RUNGS[S.path][p];
export const rungOf=c=>{const l=RUNGS[c.path][c.pillar];return{i:l.indexOf(c)+1,n:l.length}};
export const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
export const entries=(p,L)=>S.history.filter(h=>h.pillar===p&&BYID[h.id]&&BYID[h.id].path===S.path&&(L==null||BYID[h.id].level===L));
   // newest first
// how you felt before, over the last 3 in a pillar (null until there are 3)
export function trend(p){const h=entries(p).slice(0,3);return h.length<3?null:avg(h.map(x=>x.moods[0]))}
// leaving the last 3 feeling nervous or dreading it
export const struggling=p=>{const h=entries(p).slice(0,3);return h.length>=3&&avg(h.map(x=>x.moods[2]))<1.2};
// To move up a level you clear several of its steps AND feel at least “Okay” afterwards, on average, over your last few at that level
// (how many depends on pace: 7, 5 or 3). A longer window stops a lucky streak of good ratings from opening the next level;
// the numbers come from a simulated comparison of promotion rules: see tools/progression-study.js
// If it has clearly been a big win each time (afterwards “Good” or better, and 1.5+ better than before), one fewer step is needed.
export const GATE=[[5,.8,7],[4,.7,5],[3,.6,3]];
   // by pace (Gently, Steadily, Boldly): steps of a level to clear = at least the first number, or the share (second) of a bigger level; third = how many recent completions are judged
export const gateWindow=()=>GATE[pace()][2];
export const stepsNeeded=n=>{const[m,sh]=GATE[pace()];return Math.min(n,Math.max(m,Math.ceil(n*sh)))};
// Research hook: always null in the app. tools/progression-study.js swaps in other promotion rules here
// so they can be compared through the real dealing code.
export const experiment={ready:null};
export function levelStatus(p,L){const steps=ladder(p).filter(c=>c.level===L),n=steps.length,cleared=steps.filter(c=>passed(c.id)).length,done=entries(p,L),last=done.slice(0,3);
  const after=avg(last.map(h=>h.moods[2])),gain=avg(last.map(h=>h.moods[2]-h.moods[0]));
  const early=last.length>=3&&after>=3&&gain>=1.5,need=early?Math.max(Math.min(3,n),stepsNeeded(n)-1):stepsNeeded(n);
  const win=done.slice(0,gateWindow()),winAfter=win.length?avg(win.map(h=>h.moods[2])):null;
  const stepsOk=cleared>=need,comfy=win.length>=gateWindow()&&winAfter>=2;
  const ready=experiment.ready?experiment.ready(p,L,{n,cleared,need,after,early,stepsOk,comfy,done,last}):stepsOk&&comfy;
  return{n,cleared,need,after:winAfter!=null&&win.length>=gateWindow()?winAfter:after,early,stepsOk,comfy,ready,tries:done.length,judged:gateWindow()}}
export const ukey=p=>S.path+':'+p;
// the highest level you can be dealt from: where you started, or the highest you've unlocked (unlocks are kept)
export const openLevel=p=>clamp(Math.max(startLevel(p),S.unlocked[ukey(p)]||0),1,3);
export function refreshUnlock(p){let L=openLevel(p);while(L<3&&levelStatus(p,L).ready){L++;S.unlocked[ukey(p)]=L}return L}
// the lowest level we deal from: your current one, or one back while challenges keep leaving you uneasy
export const floorLevel=p=>struggling(p)?Math.max(1,openLevel(p)-1):openLevel(p);
export const route=p=>ladder(p).filter(c=>c.level>=startLevel(p));
export const cleared=p=>route(p).filter(c=>passed(c.id)).length;
export const mastered=p=>openLevel(p)===3&&levelStatus(p,3).ready;
export const curLevel=p=>{const f=ladder(p).find(c=>c.level>=floorLevel(p)&&c.level<=openLevel(p)&&!passed(c.id));return f?f.level:openLevel(p)};
export const stage=p=>mastered(p)?BEYOND:lv(curLevel(p)-1);
export const plural=(n,w)=>n+' '+w+(n===1?'':'s');
// plain-language status for the next level: used on the result screen, the ladder explainer and Progress
export function gateText(p,short){const o=openLevel(p),st=levelStatus(p,o);
  if(mastered(p))return short?'Top level cleared':'You’ve gone beyond what you knew here. Refreshers keep it fresh.';
  const goal=o<3?'unlock '+lv(o):'finish this ladder',feel=st.after==null?null:MOODS[clamp(Math.round(st.after),0,4)].toLowerCase();
  if(!st.stepsOk){const k=st.need-st.cleared;return short?plural(k,'more step')+' to '+goal:'Clear '+plural(k,'more step')+' at the '+lv(o-1)+' level to '+goal+', and feel at least “Okay” afterwards.'}
  if(!st.comfy)return short?'Building comfort before '+(o<3?lv(o):'finishing this ladder'):'You’ve cleared the steps here. We’ll keep practicing this level until it feels at least “Okay” afterwards'+(feel?' (lately: '+feel+')':'')+', then you’ll '+goal+'.'+(st.tries>=8?' If it keeps feeling hard, you can retake the questions and choose a gentler pace.':'');
  return short?'Ready to move up':'You’re ready to move up.'}
// which pillar comes up: the least comfortable, your chosen focus, and less of the one you just did
export const need=p=>{let w=Math.max(1,[16,9,4,2,1][clamp(comfort(p),0,4)]/(1+(S.xp[p]||0)/8));const r=focusRank(p);if(r>=0)w*=[2.5,1.8,1.4][r];return w};
export const spread=p=>{const r=S.history.slice(0,2).map(h=>h.pillar);return r[0]===p?.15:r[1]===p?.6:1};
export function weighted(list,w){let r=Math.random()*list.reduce((a,x)=>a+w(x),0);for(const x of list){r-=w(x);if(r<=0)return x}return list[0]}
// the next challenge on a pillar's ladder: the first one not cleared, at your current level (never above the level you've unlocked).
// If everything at this level is cleared but you're not comfortable yet, you keep practicing it, the ones that felt hardest first.
// It looks three steps ahead so one that doesn't fit your time doesn't block the rest.
export function candidate(p,skip){
  const fl=floorLevel(p),ol=openLevel(p),lad=ladder(p),today=dstr(),cool=new Set(S.history.slice(0,3).map(h=>h.id));
  const ok=c=>!skip.has(c.id)&&!cool.has(c.id)&&!((S.prog[c.id]||{}).skipUntil>today);
  const feel=c=>{const r=S.prog[c.id];return r&&r.fl!=null?r.fl:2.5},last=c=>(S.prog[c.id]||{}).last||'';
  const pool=lad.filter(c=>c.level>=fl&&c.level<=ol);
  let open=pool.filter(c=>!passed(c.id)&&ok(c));
  if(!open.length)open=pool.filter(ok).sort((a,b)=>feel(a)-feel(b)||last(a).localeCompare(last(b)));
  if(!open.length)open=lad.filter(c=>!skip.has(c.id));
  const win=open.slice(0,3);
  return win.find(c=>c.mins<=budget())||win[0];
}
export function pick(exclude){
  PILLARS.forEach(([p])=>refreshUnlock(p));
  const skip=new Set(exclude||[]),avoid=new Set([...skip].map(id=>BYID[id]&&BYID[id].pillar));
  const opts=PILLARS.map(([p])=>({p,c:candidate(p,skip)})).filter(o=>o.c);
  return weighted(opts,o=>need(o.p)*spread(o.p)*(avoid.has(o.p)?.05:1)).c.id;
}
export function defaultMode(id){const c=BYID[id],p=c.pillar,r=S.prog[id]||{},t=trend(p);
  if(c.mins>budget())return 'small';                 // not enough time today: start with the small step
  if(r.s&&!r.f)return 'full';                         // you've done the small step; the real thing is next
  if(struggling(p))return 'small';                    // recent ones left you uneasy: make this one smaller
  if(t!=null&&t<1)return 'small';                     // you've been nervous going in: start smaller
  if(pace()===2)return 'full';                        // Boldly: the real thing unless something above says otherwise
  if(pace()===0)return t!=null&&t>=3&&comfort(p)>=3?'full':'small';   // Gently: small step first on anything new, unless you're clearly at ease here
  return comfort(p)<=1&&!(S.xp[p]>0)?'small':'full';
}
export function whyLine(c){const r=S.prog[c.id]||{};
  if(r.s&&!r.f)return 'You’ve done the small step. This time, try the full one.';
  if(struggling(c.pillar)&&c.level<openLevel(c.pillar)&&!passed(c.id))return 'Stepping back a level to build comfort first.';
  if(passed(c.id)){const st=levelStatus(c.pillar,c.level);return st.stepsOk&&!st.comfy&&c.level===openLevel(c.pillar)?'Building comfort here before the next level.':'A refresher: you’ve done this one, so it’s about keeping it up.'}
  if(focusRank(c.pillar)>=0)return 'One of the areas you chose to grow.';
  if(comfort(c.pillar)<=1)return 'One of the areas you find hardest.';
  return ''}
export function deal(extra,exclude,forceId){const id=forceId||pick(exclude);return Object.assign({date:dstr(),id,mode:defaultMode(id),vars:roll(),committed:false,done:false,swaps:0,bonus:false},extra)}
// ---------- the first time you switch paths ----------
// A path you haven't answered for yet asks its own five questions. Focus, pace and time describe you, not the path, so they carry over.
export const flow={partial:false,from:null};
// only counts while it's really that path's first questions (a stale flag can't shorten a normal questionnaire)
export const partial=()=>flow.partial&&S.ready&&!tuned();
export const qCount=()=>partial()?5:NSTEPS;
const other=p=>p==='explorer'?'challenger':'explorer';
export function beginPathQuestions(from){
  const o=S.sets[from||other(S.path)],keep=o&&o.done?o:null,x=S.sets[S.path];
  if(!x||!x.done)S.sets[S.path]={a:[null,null,null,null,null],focus:keep&&Array.isArray(keep.focus)?keep.focus.slice():keep?[]:null,pace:keep?keep.pace:null,time:keep?keep.time:null,done:false};
  flow.partial=!!keep;flow.from=keep?(from||other(S.path)):null}
export const needsPathQuestions=()=>S.ready&&!tuned();
// switching: a path you've already answered for just opens; a new one starts its questions (returns true)
export function switchPath(p){
  if(S.path===p)return false;
  const t=S.sets[p];
  if(!S.ready||(t&&t.done)){setPath(p);return false}
  const prev=S.path;S.path=p;beginPathQuestions(prev);save();return true}
// backing out of those questions puts you back where you were
export function cancelPathQuestions(){
  if(!flow.partial||!flow.from)return false;
  const from=flow.from;delete S.sets[S.path];S.path=from;flow.partial=false;flow.from=null;save();return true}
export function finishPathQuestions(){flow.partial=false;flow.from=null}
export function setPath(p){if(S.path===p)return;S.path=p;const t=S.today;
  if(t&&!t.done&&!t.committed)S.today=deal({swaps:t.swaps,bonus:t.bonus});save()}
export function ensureToday(){if(!S.today||S.today.date!==dstr()||!BYID[S.today.id]){S.today=deal();keep()}}
// at most 3 different challenges a day: after that, rest and come back tomorrow
export const DAILY_MAX=3;
export const doneToday=()=>new Set(S.history.filter(h=>h.date===dstr()).map(h=>h.id)).size;
// how many a day this person allows themselves (a setting from 1 to 3; DAILY_MAX is the ceiling)
export const limit=()=>Math.min(DAILY_MAX,settings.dailyLimit);
export const capped=()=>doneToday()>=limit();

// ---------- your own challenges: things you've been putting off ----------
// Kept apart from the ladders. They never change levels, the daily limit or what is dealt, but facing one counts toward the streak.
export const MINE_MAX=10;
export const openMine=()=>S.mine.filter(m=>!m.done);
export const doneMine=()=>S.mine.filter(m=>m.done);
const tidy=(s,n)=>String(s||'').replace(/\s+/g,' ').trim().slice(0,n);
export function addMine(title,small){
  title=tidy(title,80);small=tidy(small,160);
  if(!title)return 'empty';
  if(openMine().length>=MINE_MAX)return 'full';
  S.mine.unshift({id:'m'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),title,small,added:dstr(),steps:[],done:null});
  while(S.mine.length>30){const i=S.mine.map(m=>!!m.done).lastIndexOf(true);if(i<0)break;S.mine.splice(i,1)}   // keep the newest 30, dropping the oldest finished ones first
  save();return '';
}
export function removeMine(id){S.mine=S.mine.filter(m=>m.id!==id);save()}
// A smaller first step is recorded and counts toward your streak, but the challenge stays on your list until you do the whole thing (or remove it).
export function completeMine(id,moods,mode,note){
  const m=S.mine.find(x=>x.id===id&&!x.done);
  if(!m||!Array.isArray(moods)||moods.length!==3||!moods.every(v=>Number.isInteger(v)&&v>=0&&v<=4))return null;
  const rec={date:dstr(),moods:moods.slice(),note:tidy(note,500)};
  if(mode==='small'&&m.small)m.steps=[rec,...(m.steps||[])].slice(0,20);
  else m.done={date:rec.date,mode:'full',moods:rec.moods,note:rec.note};
  bumpStreak();save();return m;
}
// Everything you've done on your own challenges, newest first: smaller steps and finished ones.
export const mineLog=()=>S.mine.flatMap(m=>[...(m.steps||[]).map(s=>({id:m.id,title:m.title,date:s.date,moods:s.moods,step:true})),...(m.done?[{id:m.id,title:m.title,date:m.done.date,moods:m.done.moods,step:false}]:[])]).sort((a,b)=>b.date.localeCompare(a.date));
export const ownCount=()=>mineLog().length;
const OWN_MILES=[[1,'You chose your first one'],[5,'Five things you chose yourself'],[10,'Ten things you chose yourself'],[25,'Twenty-five things you chose yourself'],[50,'Fifty things you chose yourself']];
// Own challenges don't move the ladder, so they get their own milestones. Returns the newest one reached (or null) and the next target (or null).
export const ownMilestone=n=>{const got=OWN_MILES.filter(m=>n>=m[0]).pop();const nxt=OWN_MILES.find(m=>n<m[0]);return{label:got?got[1]:null,next:nxt?nxt[0]:null}};
export const ownCrossed=(a,b)=>{const m=OWN_MILES.filter(m=>a<m[0]&&b>=m[0]).pop();return m?m[1]:null};
export const totalDone=()=>S.history.length+mineLog().length;
export const totalSmall=()=>S.history.filter(h=>h.mode==='small').length+S.mine.reduce((n,m)=>n+(m.steps||[]).length,0);
// Record a finished challenge: history, xp, streak, per-step progress and any level unlock. Returns the challenge.
export function recordCompletion(moods,note){
  const t=S.today,c=BYID[t.id];
  S.history.unshift({id:c.id,pillar:c.pillar,mode:t.mode,title:shown().t,date:dstr(),xp:t.mode==='small'?1:(t.upgraded?1:2),moods:moods.slice(),note:note.trim().slice(0,500)});
  S.history=S.history.slice(0,100);
  S.xp[c.pillar]=(S.xp[c.pillar]||0)+(t.mode==='small'?1:(t.upgraded?1:2));
  bumpStreak();
  {const r=pg(c.id),after=moods[2];if(t.mode==='small')r.s++;else{r.f++;if(after>=2)r.fok=(r.fok||0)+1}r.fl=after;r.last=dstr();r.skipUntil='';
   if(c.path===S.path){const o=openLevel(c.pillar);refreshUnlock(c.pillar);if(openLevel(c.pillar)>o)t.moved=openLevel(c.pillar)}}
  t.done=true;save();
  return c;
}


// ---------- before you start: how you feel about it, asked once and carried into the reflection ----------
export function setBefore(i){const t=S.today;if(t&&!t.committed&&!t.done&&Number.isInteger(i)&&i>=0&&i<=4){t.before=t.before===i?undefined:i;if(t.before===undefined)delete t.before;save();return true}return false}
export const beforeOf=()=>{const b=S.today&&S.today.before;return Number.isInteger(b)&&b>=0&&b<=4?b:null};

// ---------- how it really felt: what you expected against how it turned out ----------
// Uses everything you've rated (ladder challenges and your own). Null until there are 3.
export function feelings(){
  const rows=[...S.history.map(h=>h.moods),...mineLog().map(e=>e.moods)];
  if(rows.length<3)return null;
  const before=avg(rows.map(m=>m[0])),after=avg(rows.map(m=>m[2]));
  return{n:rows.length,before,after,better:rows.filter(m=>m[2]>m[0]).length,same:rows.filter(m=>m[2]===m[0]).length,worse:rows.filter(m=>m[2]<m[0]).length};
}

// ---------- your week: the last seven days, looked at together ----------
export function weekly(){
  const days=[...Array(7)].map((_,i)=>addDays(i-6)),prevDays=[...Array(7)].map((_,i)=>addDays(i-13));
  const gather=ds=>[...S.history.filter(h=>ds.includes(h.date)).map(h=>({title:h.title,pillar:h.pillar,date:h.date,moods:h.moods})),
    ...mineLog().filter(e=>ds.includes(e.date)).map(e=>({title:e.title,pillar:null,date:e.date,moods:e.moods}))];
  const items=gather(days),prev=gather(prevDays).length;
  const best=items.filter(i=>i.moods[2]>i.moods[0]).sort((a,b)=>(b.moods[2]-b.moods[0])-(a.moods[2]-a.moods[0]))[0]||null;
  return{done:items.length,days:new Set(items.map(i=>i.date)).size,areas:[...new Set(items.map(i=>i.pillar).filter(Boolean))],
    best:best?{title:best.title,from:best.moods[0],to:best.moods[2]}:null,rests:S.rests.filter(d=>days.includes(d)).length,prev,streak:streakNow()};
}
// one warm line for the look-back, in each path's own words
export function weekLine(w,path){
  const ex=path==='explorer';
  if(!w.done)return w.rests?'A quiet week, and that’s allowed. One small step is enough to start again.':'Nothing logged this week yet. One small step is enough to get going.';
  const span=w.days===1?'on 1 day':'across '+w.days+' days';
  const what=ex?'You tried '+plural(w.done,'new thing'):'You faced '+plural(w.done,'uncomfortable thing');
  const more=w.prev>0&&w.done>w.prev?' That’s more than the week before.':w.prev>0&&w.done===w.prev?' Same as the week before. Steady wins.':'';
  return what+' '+span+'.'+more;
}

// ---------- saved challenges: the ones you want to do again ----------
export const FAV_MAX=30;
export const isFav=id=>S.favs.includes(id);
export function toggleFav(id){
  if(!BYID[id])return false;
  if(isFav(id))S.favs=S.favs.filter(x=>x!==id);
  else{if(S.favs.length>=FAV_MAX)return false;S.favs.unshift(id)}
  save();return true;
}
export const favList=()=>S.favs.map(id=>BYID[id]).filter(c=>c&&c.path===S.path);
// Put a saved challenge on Today. '' = done; otherwise why not: 'no' (not saved / other path), 'busy' (you've committed to today's), 'capped' (daily limit reached)
export function doAgain(id){
  const c=BYID[id],t=S.today;
  if(!c||c.path!==S.path||!isFav(id))return 'no';
  if(t&&t.committed&&!t.done)return 'busy';
  if(capped())return 'capped';
  S.today=deal({swaps:t?t.swaps:0,bonus:!!(t&&t.done)},[],id);save();return '';
}

// ---------- undo: a one-minute way back from a mis-tap ----------
// ui keeps the snapshot; these only make and read it. A restore puts back everything that was saved, so nothing can be half-undone.
export const UNDO_MS=60000;
export const snapshot=kind=>({kind,snap:JSON.stringify(S),at:Date.now()});
export const undoable=(u,kind)=>!!u&&(!kind||u.kind===kind)&&Date.now()-u.at<UNDO_MS;
export function restore(u){
  if(!undoable(u))return false;
  let o;try{o=JSON.parse(u.snap)}catch(e){return false}
  if(!o||typeof o!=='object')return false;
  setState(o);save();return true;
}
