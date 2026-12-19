// Everything that turns state into HTML. Besides reading, the only thing it does is deal today's challenge the first time the Today screen is drawn.
import { ui } from './ui.js';
import { account, form } from './cloud.js';
import { esc } from './html.js';
import { CHOICES, settings } from './settings.js';
import { S, dstr } from './state.js';
import { lv, STEPS, ansOf, capped, clamp, cleared, comfort, doneToday, eff, ensureToday, floorLevel, focusList, fullOf, gateText, joinNames, limit, doneMine, MINE_MAX, need, openMine, openLevel, pace, passed, route, rungOf, retake, setOf, shown, stage, startLevel, streakNow, theme, tuned, whyLine } from './engine.js';
import { BYID, CAT, MOODS, PACES, PILLARS, PNAME, RUNGS, TIMES, smallTag } from './data.js';
import { isInstalled } from './device.js';
import { showCode, social } from './friends.js';
import { catchUpDays, restingToday, restsLeft } from './streak.js';
import { partial, qCount, ownCount, ownMilestone, beforeOf, favList, feelings, isFav, mineLog, plural, totalDone, totalSmall, undoable, weekLine, weekly } from './engine.js';

export function accountCard(){
  const h2='<h2 style="margin:0;font-size:17px;font-family:Inter;letter-spacing:0">';
  const p='<p style="margin:0;font-size:14px;color:var(--muted);line-height:1.5">';
  const u=account.user;
  if(account.status==='loading')return `<div class="card" style="margin-bottom:18px;padding:20px;gap:12px">${h2}Account</h2>${p}Connecting…</p></div>`;
  if(account.status==='off')return `<div class="card" style="margin-bottom:18px;padding:20px;gap:12px">${h2}Account</h2>${p}Sign-in isn’t available here. It needs an internet connection and your live DUFF website.</p></div>`;
  if(!u)return `<div class="card" style="margin-bottom:18px;padding:20px;gap:12px">${h2}Save your progress</h2>${p}Right now it’s stored only on this device.</p><button class="btn" style="background:var(--accent);color:var(--on)" data-act="auth">Create account or sign in</button></div>`;
  const name=u.displayName||u.email.split('@')[0];
  const since=u.metadata&&u.metadata.creationTime?new Date(u.metadata.creationTime).toLocaleDateString(undefined,{month:'long',year:'numeric'}):'';
  const sync={saved:'Progress saved to your account.',loading:'Loading your progress…',error:'Couldn’t reach your saved data. Changes are only on this device for now.'}[account.sync]||'';
  return `<div class="card" style="margin-bottom:18px;padding:20px;gap:12px">
    <div style="display:flex;gap:14px;align-items:center"><div class="avatar" aria-hidden="true">${esc(name.charAt(0).toUpperCase())}</div>
      <div style="min-width:0"><div class="disp" style="font-size:22px;font-weight:600">${esc(name)}</div><div style="font-size:13px;color:var(--muted);overflow-wrap:anywhere">${esc(u.email)}</div></div></div>
    ${p}${since?'Member since '+esc(since)+' · ':''}${totalDone()} ${totalDone()===1?'challenge':'challenges'} done · ${streakNow()}-day streak</p>
    <p style="margin:0;font-size:13px;font-weight:600;color:${account.sync==='error'?'#B3261E':'var(--atext)'}" aria-live="polite">${sync}</p>
    ${account.sync==='error'?'<button class="btn ghost" data-act="retry">Try again</button>':''}
    <button class="btn ghost" data-act="signout">Sign out</button>
    <button class="btn" style="background:none;min-height:44px;font-size:14px;font-weight:600;color:#B3261E;text-decoration:underline" data-act="delete">Delete my account</button></div>`;
}
// the ladder strip on the Today card: every step in this area, grouped by level, with where you are
export function ladderHTML(c){const lad=RUNGS[c.path][c.pillar],fl=floorLevel(c.pillar),r=rungOf(c);
  const ol=openLevel(c.pillar),seg=x=>`<i class="${x===c?'cur':passed(x.id)?'done':x.level<fl?'skip':x.level>ol?'lock':''}"></i>`;
  const grp=[1,2,3].map(l=>({l,list:lad.filter(x=>x.level===l)})).filter(g=>g.list.length);
  return `<button class="lad" data-act="ladderinfo" aria-label="${esc(PNAME[c.pillar])} ladder: step ${r.i} of ${r.n}, ${lv(c.level-1)} level. Tap to see how it works."><div class="lh"><b>${esc(PNAME[c.pillar])} ladder</b><span>Step ${r.i} of ${r.n} <span class="q" aria-hidden="true">i</span></span></div><div class="lb">${grp.map(g=>`<div style="flex:${g.list.length}"><div class="lr">${g.list.map(seg).join('')}</div><em class="${g.l===c.level?'on':''}">${lv(g.l-1)}${g.l>ol?' · locked':''}</em></div>`).join('')}</div></button>`}
export function ladderInfo(c){const lad=RUNGS[c.path][c.pillar],r=rungOf(c),n=lad.filter(x=>passed(x.id)).length,fl=floorLevel(c.pillar),sk=lad.some(x=>x.level<fl&&!passed(x.id)&&x!==c);
  const p=t=>`<p style="margin:0;font-size:15px;line-height:1.5;color:#5A5249">${t}</p>`;
  return `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="rt"><div class="card"><h2 id="rt" style="margin:0;font-size:22px">How the ladder works</h2>
  ${p('Each of your five areas is a ladder of challenges, from easiest to hardest. This is the <b>'+esc(PNAME[c.pillar])+'</b> ladder, with '+r.n+' steps.')}
  ${p('It has three levels: <b>'+lv(0)+'</b>, <b>'+lv(1)+'</b> and <b>'+lv(2)+'</b>. Your answers decided where you started. '+(S.path==='explorer'?'The names describe how far into the unknown a step goes, not how you should feel.':'The names describe the challenge, not how you should feel. You can be nervous at any level, and doing it anyway is the point.'))}
  ${p('Today’s challenge is <b>step '+r.i+' of '+r.n+'</b>, in the '+lv(c.level-1)+' level. It’s the filled dot with a ring around it.')}
  ${p('You clear a step by doing it and feeling at least “Okay” afterwards. Doing the small step twice also counts. You’ve cleared <b>'+n+' of '+r.n+'</b> here so far.'+(sk?' Dashed steps are below your starting level, so we skip them.':''))}
  ${p('<b>Moving up:</b> '+esc(gateText(c.pillar))+' That’s why the reflection matters: your honest answers decide when the next level opens.')}
  <button class="btn" style="background:var(--accent);color:var(--on)" data-act="reset-no">Got it</button></div></div>`}
const MT={
 challenger:{card:'Putting something off?',cardBody:'Add it here and face it on your terms. Start with a smaller first step if that helps.',title:'Something you’ve been putting off',intro:'A phone call, a conversation, an email, a form, anything you’ve been avoiding. Only you can see your list.',ask:'What have you been putting off?',ph:'e.g. Call the dentist',ph2:'e.g. Look up the phone number',go:'Face it',waiting:'Waiting for you',done:'You faced these',won:'You faced it',nothing:'When something comes to mind, add it above.'},
 explorer:{card:'Been meaning to try something?',cardBody:'Add the thing you’ve been curious about but never got around to. Start with a smaller first step if that helps.',title:'Something you’ve been meaning to try',intro:'A place you’ve never been, a class, a new food, a conversation, anything you’re curious about and keep postponing. Only you can see your list.',ask:'What have you been meaning to try?',ph:'e.g. Go to the open mic night',ph2:'e.g. Look up when it starts',go:'Go explore it',waiting:'Waiting to be explored',done:'You explored these',won:'You tried it',nothing:'When something catches your curiosity, add it above.'}};
const mt=()=>MT[S.path]||MT.challenger;
export const mineCard=()=>{const n=openMine().length,t=mt();return `<div class="card" style="margin:0 0 20px;padding:18px 20px;gap:10px"><div class="eyebrow" style="color:var(--atext)">${n?'Your own list':t.card}</div><p style="margin:0;font-size:14px;line-height:1.5;color:#5A5249">${n?`${n} ${n===1?'thing is':'things are'} waiting for you. Pick a day to start one.`:t.cardBody}</p><button class="btn ghost" data-go="mine">${n?'Open my list':'Add something'}</button></div>`};
// undo: shown for a minute after a swap or a completed challenge
export const undoBar=()=>{
  const u=ui.undo;if(!undoable(u))return '';
  const msg=u.kind==='done'?'Completed by mistake?':'Swapped.';
  return `<div role="status" style="margin:0 0 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--soft);border-radius:14px;padding:6px 8px 6px 14px"><span style="font-size:14px;font-weight:600">${msg}</span><button class="btn ghost" style="width:auto;min-height:44px;padding:0 18px;font-size:15px;flex:none" data-act="undo">Undo</button></div>`};
// how you feel about it, before you start (optional; it carries into the reflection)
export const preCard=()=>{
  const b=beforeOf(),ex=S.path==='explorer';
  return `<div style="display:flex;flex-direction:column;gap:8px"><div id="prel" style="font-size:14px;font-weight:700">${ex?'How do you feel about trying it?':'How do you feel about it?'} <span style="font-weight:500;color:var(--muted)">(optional)</span></div>
    <div class="moods" role="radiogroup" aria-labelledby="prel">${MOODS.map((m,i)=>`<button class="${b===i?'on':''}" role="radio" aria-checked="${b===i}" aria-label="${m}" data-pre="${i}">${i+1}</button>`).join('')}</div>
    <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>1 = Dreading it</span><span>5 = Fired up</span></div></div>`};
// save / un-save a challenge so you can do it again later
export const favBtn=(id,wide)=>{const on=isFav(id),c=BYID[id];
  return wide?`<button class="btn fav ${on?'on':''}" style="background:none;border:1.5px solid var(--line);color:var(--ink);margin-bottom:10px;gap:10px" aria-pressed="${on}" data-fav="${id}">${I.heart}${on?'Saved to do again. Tap to remove':'Save to do again'}</button>`
  :`<button class="icon-btn fav ${on?'on':''}" aria-pressed="${on}" aria-label="${on?'Remove from saved: ':'Save to do again: '}${esc(c?c.full.t.replace(/\{[^}]*\}/g,'…'):'challenge')}" data-fav="${id}">${I.heart}</button>`};
export const restCard=()=>{
  if(S.today&&S.today.done)return '';
  const st=streakNow(),miss=catchUpDays(),left=restsLeft();
  if(miss.length)return `<div class="card" style="margin:0 0 20px;padding:18px 20px;gap:10px"><div class="eyebrow" style="color:var(--atext)">Life happens</div><p style="margin:0;font-size:14px;line-height:1.5;color:#5A5249">You missed ${miss.length===1?'a day':miss.length+' days'}. Want to use ${miss.length===1?'a rest day':miss.length+' rest days'} to keep your ${S.streak}-day streak?</p><button class="btn" style="background:var(--accent);color:var(--on)" data-act="catchup">Keep my streak</button></div>`;
  if(restingToday())return `<div class="card" style="margin:0 0 20px;padding:18px 20px;gap:6px"><div class="eyebrow" style="color:var(--atext)">Resting today</div><p style="margin:0;font-size:14px;line-height:1.5;color:#5A5249">Your streak is safe. Come back tomorrow, or do today’s challenge any time if you feel like it.</p><button class="btn ghost" style="min-height:44px;font-size:15px" data-act="unrest">Actually, I’ll do one today</button></div>`;
  if(st>0&&left>0)return `<div style="margin:0 0 20px;display:flex;align-items:center;justify-content:space-between;gap:12px"><div style="font-size:13px;line-height:1.4;color:var(--muted)">Not today? A rest day keeps your ${st}-day streak. ${left} left this week.</div><button class="btn ghost" style="width:auto;min-height:44px;padding:0 18px;font-size:15px;flex:none" data-act="rest">Rest today</button></div>`;
  return '';
};
// ---------- icons ----------
export const I={
back:'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
flame:'<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9DB8D2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 3 2 0-2-1-4 0-6z"/></svg>',
today:'<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>',
prog:'<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
me:'<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
friends:'<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.3-5 6.5-5s5.7 1.5 6.5 5"/><circle cx="17" cy="9" r="2.8"/><path d="M17 14.5c2.4 0 4 1.2 4.7 4"/></svg>',
heart:'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
spark:'<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>'
};
export const tabs=on=>`<nav class="tabs" aria-label="Main">${[['today','Today',I.today],['progress','Progress',I.prog],['friends','Friends',I.friends],['profile','Profile',I.me]].map(([v,l,i])=>`<button data-go="${v}" class="${on===v?'on':''}" ${on===v?'aria-current="page"':''}>${i}${l}</button>`).join('')}</nav>`;
// ---------- views ----------
export const V={
welcome(){return `
  <div class="w-logo">DUFF.</div>
  <h1 class="w-tag">There’s more beyond what you know.</h1>
  <div class="w-rule"></div>
  <div class="w-motto">Do the ${S.path==='explorer'?'Unknown':'Uncomfortable'} Frequently, Fearlessly.</div>
  <div style="flex-grow:1;min-height:32px"></div>
  <div class="eyebrow" style="color:var(--muted);margin-bottom:12px" id="pl">Choose your path</div>
  <div role="radiogroup" aria-labelledby="pl" style="display:flex;flex-direction:column;gap:12px">
    ${[['challenger','The Challenger','Do the Uncomfortable','Face the things that make you uneasy and build real confidence.'],['explorer','The Explorer','Do the Unknown','Try what you’ve never tried and find out what’s out there.']].map(([id,n,t,b])=>{const on=S.path===id;return `
    <button class="choice ${on?'on':''}" role="radio" aria-checked="${on}" data-path="${id}">
      <span class="top"><span class="disp" style="font-size:22px;font-weight:700">${n}</span><span class="dot"></span></span>
      <span class="eyebrow" style="color:var(--atext)">${t}</span>
      <span style="font-size:15px;line-height:1.4;color:#5A5249">${b}</span>
    </button>`}).join('')}
  </div>
  <div style="font-size:13px;color:var(--muted);margin:12px 0 18px;text-align:center">You can switch paths anytime.</div>
  <button class="btn" style="background:var(--accent);color:var(--on)" data-act="start">Start</button>
  ${account.status==='ready'&&!account.user?'<button class="btn" style="background:none;min-height:48px;font-size:15px;font-weight:600;text-decoration:underline" data-act="auth">Sign in or create account</button>':''}`},

auth(){const up=form.mode==='signup';return `
  <div class="top-row" style="justify-content:flex-start"><button class="icon-btn" data-act="auth-back" aria-label="Back">${I.back}</button></div>
  <h1 style="margin:16px 0 8px;font-size:34px;line-height:1.1">${up?'Create your account':'Welcome back'}</h1>
  <p style="margin:0 0 18px;font-size:15px;color:var(--muted);line-height:1.5">${up?'Keep your progress and reflections on any phone.':'Sign in to pick up where you left off.'}</p>
  <div class="seg" role="group" aria-label="Account" style="margin-bottom:18px">
    <button class="${up?'on':''}" aria-pressed="${up}" data-authmode="signup">Create account</button>
    <button class="${up?'':'on'}" aria-pressed="${!up}" data-authmode="signin">Sign in</button></div>
  <form id="authform" novalidate style="display:flex;flex-direction:column;gap:14px">
    ${up?`<label class="field">First name<input id="f-name" autocomplete="given-name" maxlength="40" value="${esc(form.name)}"></label>`:''}
    <label class="field">Email<input id="f-email" type="email" autocomplete="email" autocapitalize="none" value="${esc(form.email)}"></label>
    <label class="field">Password<input id="f-pass" type="password" autocomplete="${up?'new-password':'current-password'}" placeholder="${up?'At least 6 characters':''}"></label>
    <div role="status" style="font-size:14px;color:#B3261E;min-height:20px">${esc(account.status==='off'?'Sign-in isn’t available here.':form.msg)}</div>
    <button type="submit" class="btn" style="background:var(--accent);color:var(--on)" ${form.busy||account.status!=='ready'?'disabled':''}>${form.busy?'One moment…':up?'Create account':'Sign in'}</button>
  </form>
  ${up?'':'<button class="btn" style="background:none;min-height:48px;font-size:15px;font-weight:600;text-decoration:underline" data-act="forgot">Forgot password?</button>'}
  <p style="font-size:13px;color:var(--muted);text-align:center;margin:12px 0">By continuing, you agree to the <a href="privacy.html" target="_blank" rel="noopener" style="color:var(--ink)">Privacy Policy</a>.</p>`},

assess(){const st=STEPS()[ui.qi],multi=!!st.multi,fs=multi&&Array.isArray(setOf(S.path).focus)?setOf(S.path).focus:null,sel=multi?(fs?1:null):ansOf(ui.qi);return `
  <div class="top-row"><button class="icon-btn" data-act="qback" aria-label="${ui.qi?'Previous question':S.ready?'Back to profile':'Back to welcome'}">${I.back}</button>
  <div style="font-size:13px;font-weight:600;color:var(--muted)">Question ${ui.qi+1} of ${qCount()}</div><div style="width:44px"></div></div>
  <div class="bars" style="margin-top:20px;grid-template-columns:repeat(${qCount()},minmax(0,1fr))">${[...Array(qCount())].map((_,i)=>`<i class="${i<=ui.qi?'on':''}"></i>`).join('')}</div>
  <div style="display:flex;flex-direction:column;gap:10px;margin:28px 0 20px">
    <div class="eyebrow" style="color:var(--atext)">${esc(st.eyebrow)}</div>
    <h1 style="margin:0;font-size:30px;line-height:1.12" id="qh">${esc(st.q)}</h1>
    <div style="font-size:15px;color:var(--muted)">${esc(st.lead)}</div>
    ${partial()&&ui.qi===0?`<p style="margin:4px 0 0;font-size:14px;line-height:1.5;color:var(--muted)">This is your first time on the ${S.path==='explorer'?'Explorer':'Challenger'} path, so here are five quick questions just for it. Your focus, pace and time carry over, and your progress stays safe.</p>`:''}
    ${retake.backup&&ui.qi===0?'<p style="margin:4px 0 0;font-size:14px;line-height:1.5;color:var(--muted)">Your history and streak stay. Your new answers shape what comes next, and harder levels still unlock through your reflections.</p>':''}
  </div>
  <div role="${multi?'group':'radiogroup'}" aria-labelledby="qh" style="display:flex;flex-direction:column;gap:10px;flex-grow:1">
    ${multi?st.opts.map((o,i)=>{const r=i<5?fs?fs.indexOf(i):-1:-1,on=i<5?r>=0:!!fs&&fs.length===0;return `<button class="opt ${on?'on':''}" role="checkbox" aria-checked="${on}" ${i<5&&r<0&&fs&&fs.length>=st.multi?'aria-disabled="true"':''} data-ans="${i}"><span>${esc(o.t)}${o.d?`<small>${esc(o.d)}</small>`:''}</span>${r>=0?`<span class="rk" aria-label="Priority ${r+1}">${r+1}</span>`:`<span class="dot" style="${on?'background:var(--accent);border:5px solid var(--card)':''}"></span>`}</button>`}).join(''):
    st.opts.map((o,i)=>`<button class="opt ${sel===i?'on':''}" role="radio" aria-checked="${sel===i}" data-ans="${i}"><span>${esc(o.t)}${o.d?`<small>${esc(o.d)}</small>`:''}</span><span class="dot" style="${sel===i?'background:var(--accent);border:5px solid var(--card)':''}"></span></button>`).join('')}
    ${st.note?`<p style="margin:2px 4px 0;font-size:13px;line-height:1.4;color:var(--muted)">${esc(st.note)}</p>`:''}
  </div>
  <button class="btn" style="margin-top:24px;${sel==null?'background:var(--line);color:var(--muted)':'background:var(--accent);color:var(--on)'}" data-act="qnext" ${sel==null?'disabled':''}>${ui.qi===qCount()-1?'See my plan':'Next'}</button>`},

focus(){const order=PILLARS.map(([p,n])=>({p,n,c:comfort(p),w:need(p)})).sort((a,b)=>b.w-a.w);
  const max=order[0].w,even=order.every(o=>o.w===max),top=order.filter(o=>o.w>=max*.6).slice(0,2).map(o=>o.n);
  const e=eff(),fl=focusList().map(p=>PNAME[p]),has=S.today&&BYID[S.today.id];
  return `
  <div style="height:32px"></div>
  <div class="eyebrow" style="color:var(--atext)">Your starting point</div>
  <h1 style="margin:8px 0 12px;font-size:32px;line-height:1.15">${even?'We’ll work on all five evenly.':theme().focus+esc(top.join(' and '))+'.'}</h1>
  <p style="margin:0 0 24px;font-size:15px;line-height:1.5;color:var(--muted)">${theme().why}${fl.length?' '+esc(joinNames(fl))+(fl.length>1?' are':' is')+' your chosen focus, so '+(fl.length>1?'they come':'it comes')+' up even more.':''}</p>
  <div style="display:flex;flex-direction:column;gap:16px">
    ${order.map(o=>`<div><div style="display:flex;justify-content:space-between;font-size:14px;font-weight:600;margin-bottom:8px"><span>${o.n}</span><span style="color:var(--muted)">Starts at ${lv(startLevel(o.p)-1)}</span></div><div class="bars" aria-hidden="true">${[0,1,2,3,4].map(i=>`<i class="${i<=o.c?'on':''}"></i>`).join('')}</div></div>`).join('')}
  </div>
  <p style="margin:14px 0 0;font-size:13px;line-height:1.5;color:var(--muted)">The bars show how comfortable you are. Each area starts at the level shown. You move up once you’ve cleared several steps and feel comfortable afterwards.</p>
  <div class="card" style="margin-top:20px;padding:18px 20px;gap:8px">
    <div class="eyebrow" style="color:var(--atext)">Your plan</div>
    <div style="font-size:14px;line-height:1.6"><b>Pace:</b> ${PACES[clamp(e.pace??1,0,2)][0]}<br><b>Time:</b> ${TIMES[clamp(e.time??2,0,3)].toLowerCase()}${fl.length?`<br><b>${fl.length>1?'Focus, in order':'Focus'}:</b> ${esc(fl.length>1?fl.map((n,i)=>(i+1)+'. '+n).join(' · '):fl[0])}`:''}</div>
  </div>
  ${has?`<div class="card" style="margin-top:14px;padding:18px 20px;gap:8px">
    <div class="eyebrow" style="color:var(--atext)">Your first challenge</div>
    <div class="disp" style="font-size:21px;line-height:1.2">${esc(shown().t)}</div>
    <div style="font-size:13px;color:var(--muted)">${esc(PNAME[BYID[S.today.id].pillar])} · ${lv(BYID[S.today.id].level-1)}${S.today.mode==='small'?' · starting with the small step':''}</div>
  </div>`:''}
  <div style="flex-grow:1;min-height:24px"></div>
  <button class="btn" style="background:var(--accent);color:var(--on)" data-go="today">See my first challenge</button>`},

today(){ensureToday();const t=S.today,c=BYID[t.id],x=shown(),st=streakNow();
  const stepIdx=t.done?4:t.committed?2:1;
  const d=new Date().toLocaleDateString(undefined,{weekday:'long'});
  return `
  <div class="top-row"><div class="disp" style="font-weight:700;font-size:26px">DUFF</div>
    <div class="pill">${I.flame} ${st}-day streak</div></div>
  <div style="margin:18px 0 20px">
    <div class="eyebrow" style="color:var(--muted)">${esc(d)} · ${S.path==='explorer'?'Explorer':'Challenger'}</div>
    <h1 style="margin:4px 0 0;font-size:34px;line-height:1.1">${t.done?'Done for today':theme().head}</h1>
  </div>
  ${t.done?`
  <div class="card">
    <div class="chip" style="align-self:flex-start;background:var(--tint)">Completed</div>
    <h2 style="margin:0;font-size:24px;line-height:1.15">${esc(x.t)}</h2>
    <p style="margin:0;font-size:15px;line-height:1.5;color:#5A5249">${capped()?'You showed up today.':'You showed up today. Come back tomorrow for a new one, or go again now.'}</p>
    ${t.mode==='small'&&!t.upgraded?`<div style="background:var(--soft);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:8px">
      <div class="eyebrow" style="color:var(--atext)">Still available</div>
      <div class="disp" style="font-size:20px;line-height:1.2">${esc(fullOf().t)}</div>
      <p style="margin:0;font-size:14px;line-height:1.5;color:#5A5249">${esc(fullOf().b)}</p>
      <button class="btn" style="background:var(--accent);color:var(--on)" data-act="upgrade">Take on the full challenge</button></div>`:''}
    ${capped()?`<div style="background:var(--soft);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:6px" role="status">
      <div class="eyebrow" style="color:var(--atext)">That’s ${limit()} for today</div>
      <div class="disp" style="font-size:20px;line-height:1.2">Pace yourself</div>
      <p style="margin:0;font-size:14px;line-height:1.5;color:#5A5249">We love the eagerness, but ride this high and come back tomorrow for a fresh set of challenges. :)</p></div>`
    :`<button class="btn ghost" data-act="bonus">Give me a bonus challenge (${limit()-doneToday()} left today)</button>`}
  </div>`:`
  <div class="card">
    <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip" style="background:var(--tint)">${CAT[c.cat]}</span><span class="chip">Builds: ${PNAME[c.pillar]}</span></div>
    ${t.upgraded?'':`<div class="seg" role="group" aria-label="Challenge size">
      <button class="${t.mode==='full'?'on':''}" aria-pressed="${t.mode==='full'}" data-mode="full">Full challenge</button>
      <button class="${t.mode==='small'?'on':''}" aria-pressed="${t.mode==='small'}" data-mode="small">Small step</button>
    </div>`}
    <div style="display:flex;flex-direction:column;gap:8px">
      <h2 style="margin:0;font-size:26px;line-height:1.15">${esc(x.t)}</h2>
      <p style="margin:0;font-size:15px;line-height:1.5;color:#5A5249">${esc(x.b)}</p>
    </div>
    <div class="meta"><span>${t.mode==='small'?smallTag(c):esc(c.time==='—'?'Anytime':c.time)}</span></div>
    ${ladderHTML(c)}
    ${whyLine(c)?`<div style="font-size:13px;font-weight:600;color:var(--atext)">${esc(whyLine(c))}</div>`:''}
    ${t.mode==='small'&&!t.committed?'<div style="font-size:13px;color:var(--muted)">The full challenge stays available after this small step.</div>':''}
    ${t.upgraded?'<div style="font-size:13px;font-weight:600;color:var(--atext)">Going for the full challenge</div>':''}
    ${t.committed?`
      <div style="font-size:14px;font-weight:600;background:var(--soft);border-radius:12px;padding:12px 14px">You’re in. Go do it — then come back and tell us how it went.</div>
      <button class="btn" style="background:var(--accent);color:var(--on)" data-act="reflect">I did it → Reflect</button>`:`
      ${preCard()}
      <button class="btn" style="background:var(--accent);color:var(--on)" data-act="commit">${theme().go}</button>
      <button class="btn ghost" style="border:0;color:#000${t.swaps>=2?';opacity:.5':''}" data-act="swap" ${t.swaps>=2?'disabled':''}>${t.swaps>=2?'No swaps left today':'Not this one — show me another ('+(2-t.swaps)+' left)'}</button>`}
  </div>
  <p style="font-size:12px;color:var(--muted);margin:16px 4px;line-height:1.4">Uncomfortable ≠ unsafe. Skip or adapt anything that doesn’t feel right.</p>`}
  ${undoBar()}
  ${restCard()}
  ${mineCard()}
  <div class="steps" style="margin:20px 0 24px" aria-label="Today’s progress">${['Open','Receive','Commit','Do','Reflect'].map((l,i)=>`<div class="${i<=stepIdx?'on':''}"><b></b>${l}</div>`).join('')}</div>
  ${tabs('today')}`},

reflect(){const x=shown();return `
  <div class="top-row" style="justify-content:flex-start;gap:12px"><button class="icon-btn" data-go="today" aria-label="Back to today">${I.back}</button>
    <div style="font-size:13px;font-weight:600;color:var(--muted)">Reflect · about 30 seconds</div></div>
  <div style="margin:16px 0 18px"><h1 style="margin:0;font-size:32px">How did it go?</h1>
    <div style="margin-top:6px;font-size:15px;color:var(--muted)">${esc(x.t)}</div>
    <div style="margin-top:8px;font-size:13px;line-height:1.4;color:var(--muted)">Be honest. How you feel afterwards decides when you move up a level.</div></div>
  <div class="card" style="padding:18px;border-radius:20px">
    ${['Before','During','After'].map((l,r)=>{const sel=ui.reflect.moods[r];return `
    <div style="display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700" id="ml${r}"><span>${l}</span><span style="font-weight:600;color:var(--muted)">${sel==null?'':MOODS[sel]}</span></div>
      <div class="moods" role="radiogroup" aria-labelledby="ml${r}">${MOODS.map((m,i)=>`<button class="${sel===i?'on':''}" role="radio" aria-checked="${sel===i}" aria-label="${l}: ${m}" data-mood="${r}:${i}">${i+1}</button>`).join('')}</div>
    </div>`}).join('')}
    <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>1 = Dreading it</span><span>5 = Fired up</span></div>
  </div>
  <div style="display:flex;flex-direction:column;gap:8px;margin:18px 0">
    <label for="note" style="font-size:14px;font-weight:700">One thing you noticed <span style="font-weight:500;color:var(--muted)">(optional)</span></label>
    <textarea id="note" rows="2" maxlength="500" placeholder="e.g. Way less awkward than I expected">${esc(ui.reflect.note)}</textarea>
  </div>
  <div style="flex-grow:1"></div>
  ${ui.reflect.moods.includes(null)?'<div style="font-size:13px;color:var(--muted);text-align:center;margin-bottom:10px">Tap a number for before, during and after.</div>':''}
  <button class="btn" style="background:var(--accent);color:var(--on);${ui.reflect.moods.includes(null)?'opacity:.4':''}" data-act="done" ${ui.reflect.moods.includes(null)?'disabled':''}>Done</button>`},

result(){const h=S.history[0];return `
  <div style="height:24px"></div>
  <div style="background:var(--accent);color:var(--on);border-radius:28px;padding:24px;display:flex;flex-direction:column;gap:6px">
    <div class="eyebrow">Challenge complete</div>
    <div class="disp" style="font-size:34px;font-weight:700;line-height:1.05">${streakNow()}-day streak</div>
    <div style="font-size:15px;font-weight:600">+${h?(h.xp||(h.mode==='small'?1:2)):0} ${h?PNAME[h.pillar]:''}</div>
  </div>
  ${(()=>{const c=h&&BYID[h.id];if(!c||c.path!==S.path)return '';const mv=S.today&&S.today.id===h.id&&S.today.moved;return `<div class="card" style="margin-top:14px;border-radius:20px;padding:18px 20px;gap:6px"><div class="eyebrow" style="color:var(--atext)">${esc(PNAME[c.pillar])} ladder</div><div style="font-size:15px;font-weight:600;line-height:1.4">${mv?'You moved up to '+lv(mv-1)+'. Nice work.':esc(gateText(c.pillar))}</div></div>`})()}
  <div class="card" style="margin-top:18px;border-radius:20px;padding:20px;gap:10px">
    <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:var(--muted)">${I.spark} DUFF coach</div>
    <p class="coach" id="coach" aria-live="polite"></p>
  </div>
  <div style="flex-grow:1;min-height:24px"></div>
  ${undoBar()}
  ${(()=>{const c=h&&BYID[h.id];return c&&c.path===S.path?favBtn(h.id,true):''})()}
  ${S.today&&S.today.done&&S.today.mode==='small'&&!S.today.upgraded?'<button class="btn" style="background:var(--accent);color:var(--on);margin-bottom:10px" data-act="upgrade">Take on the full challenge too</button>':''}
  <button class="btn" style="${S.today&&S.today.mode==='small'&&!S.today.upgraded?'background:none;border:1.5px solid var(--line);color:var(--ink)':'background:var(--accent);color:var(--on)'}" data-go="progress">See my progress</button>
  <button class="btn" style="background:none;min-height:48px;font-size:15px;font-weight:600;text-decoration:underline" data-go="today">Back to today</button>`},

progress(){const st=streakNow(),done=totalDone(),small=totalSmall();
  const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return{l:d.toLocaleDateString(undefined,{weekday:'narrow'}),on:S.history.some(h=>h.date===dstr(d))||mineLog().some(e=>e.date===dstr(d))}});
  const recent=[...S.history.map(h=>({h,date:h.date})),...mineLog().map(e=>({e,date:e.date}))].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8);
  const ownRow=e=>`<div class="hist" style="align-items:center"><div style="flex:1 1 140px;min-width:0"><div style="font-weight:600;overflow-wrap:anywhere">${esc(e.title)}</div><div style="color:var(--muted);font-size:12px;margin-top:2px">Your own · ${esc(e.date)}${e.step?' · smaller first step':''}</div></div><div style="color:var(--muted);font-size:12px;white-space:nowrap;text-align:right">${esc(MOODS[e.moods[0]])}<br>→ ${esc(MOODS[e.moods[2]])}</div></div>`;
  const ownCard=()=>{if(!S.mine.length)return '';const open=openMine(),fin=doneMine().length;
    return `<div class="card" style="margin-top:18px;padding:18px 20px;gap:0"><h2 style="margin:0 0 8px;font-size:17px;font-family:Inter;letter-spacing:0">Your own challenges</h2>${open.length?open.map(x=>`<div class="hist" style="align-items:center"><div style="flex:1 1 140px;min-width:0"><div style="font-weight:600;overflow-wrap:anywhere">${esc(x.title)}</div><div style="color:var(--muted);font-size:12px;margin-top:2px">${(x.steps||[]).length?'Smaller step done '+(x.steps.length===1?'once':x.steps.length+' times')+' · waiting for the whole thing':'Not started yet'}</div></div></div>`).join(''):'<p style="margin:0;font-size:14px;color:var(--muted)">Nothing waiting right now.</p>'}${fin?`<p style="margin:10px 0 0;font-size:14px;color:var(--muted)">${plural(fin,'finished challenge')} so far.</p>`:''}${(()=>{const ms=ownMilestone(ownCount());return ms.label?`<p style="margin:12px 0 0;font-size:14px;font-weight:600;color:var(--atext)">Milestone: ${esc(ms.label)}${ms.next?'. Next one at '+ms.next:''}.</p>`:''})()}<p style="margin:10px 0 0;font-size:13px;color:var(--muted);line-height:1.5">These count toward your streak and insights, not your levels.</p><button class="btn ghost" style="margin-top:14px" data-go="mine">Open my list</button></div>`};
  return `
  <div class="top-row"><div class="disp" style="font-weight:700;font-size:26px">DUFF</div></div>
  <h1 style="margin:14px 0 18px;font-size:34px;line-height:1.1">Your growth</h1>
  <div class="stats">
    <div class="stat k"><div class="n">${st}</div><div class="l">Day streak</div></div>
    <div class="stat"><div class="n">${done}</div><div class="l">Challenges done</div></div>
    <div class="stat"><div class="n">${small}</div><div class="l">Small steps</div></div>
  </div>
  <div class="card" style="margin-top:18px;padding:20px">
    <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:2px 10px"><h2 style="margin:0;font-size:17px;font-family:Inter;letter-spacing:0">5 pillars of growth</h2><span style="font-size:12px;font-weight:600;color:var(--muted)">Steps cleared</span></div>
    ${PILLARS.map(([p,n])=>{const a=cleared(p),b=route(p).length;return `<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:2px 10px;font-size:14px;font-weight:600"><span>${n}</span><span style="color:var(--muted)">${stage(p)} · ${a} of ${b}</span></div><div class="track" aria-hidden="true"><i style="width:${b?Math.round(a/b*100):0}%"></i></div><div style="font-size:12px;color:var(--muted)">${esc(gateText(p,true))}</div></div>`}).join('')}
  </div>
  <div class="card" style="margin-top:18px;padding:18px 20px;gap:12px">
    <h2 style="margin:0;font-size:17px;font-family:Inter;letter-spacing:0">Last 7 days</h2>
    <div class="week">${days.map(d=>`<div><i class="${d.on?'on':''}"></i><span style="font-size:12px;font-weight:600;color:var(--muted)">${esc(d.l)}</span></div>`).join('')}</div>
  </div>
  ${(()=>{const f=feelings();if(!f)return '';const pct=x=>Math.round(x/4*100);
    return `<div class="card" style="margin-top:18px;padding:20px;gap:12px"><h2 style="margin:0;font-size:17px;font-family:Inter;letter-spacing:0">What you expected vs. what happened</h2>
    <div style="display:flex;flex-direction:column;gap:10px">
      <div><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600"><span>Before</span><span style="color:var(--muted)">${esc(MOODS[clamp(Math.round(f.before),0,4)])}</span></div><div class="track" aria-hidden="true"><i style="width:${pct(f.before)}%;background:#B9AE9F"></i></div></div>
      <div><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600"><span>After</span><span style="color:var(--muted)">${esc(MOODS[clamp(Math.round(f.after),0,4)])}</span></div><div class="track" aria-hidden="true"><i style="width:${pct(f.after)}%"></i></div></div>
    </div>
    <p style="margin:0;font-size:14px;line-height:1.5;color:#5A5249">${f.better>=f.n/2?`It felt better than you expected ${f.better} of ${f.n} times.`:f.better+f.same>=f.n/2?`It felt as good or better than you expected ${f.better+f.same} of ${f.n} times.`:`It was harder than you expected ${f.worse} of ${f.n} times. That’s allowed. Small steps are for that.`} ${f.after>f.before?'The dread is usually bigger than the thing.':''}</p></div>`})()}
  ${(()=>{const w=weekly(),sun=new Date().getDay()===0;
    return `<div class="card" style="margin-top:18px;padding:20px;gap:10px;${sun?'border:2px solid var(--accent)':''}"><h2 style="margin:0;font-size:17px;font-family:Inter;letter-spacing:0">${sun?'Your weekly look-back':'Your week so far'}</h2>
    <p style="margin:0;font-size:15px;font-weight:600;line-height:1.4">${esc(weekLine(w,S.path))}</p>
    ${w.areas.length?`<div style="font-size:14px;color:#5A5249;line-height:1.5">Areas: ${esc(w.areas.map(p=>PNAME[p]).join(', '))}${w.rests?' · '+plural(w.rests,'rest day'):''}</div>`:w.rests?`<div style="font-size:14px;color:#5A5249">${plural(w.rests,'rest day')} taken. Your streak is safe.</div>`:''}
    ${w.best?`<div style="font-size:14px;color:#5A5249;line-height:1.5">Biggest shift: “${esc(w.best.title)}”, from ${esc(MOODS[w.best.from].toLowerCase())} to ${esc(MOODS[w.best.to].toLowerCase())}.</div>`:''}</div>`})()}
  ${(()=>{const l=favList();if(!l.length)return '';
    return `<div class="card" style="margin-top:18px;padding:18px 20px;gap:0"><h2 style="margin:0 0 8px;font-size:17px;font-family:Inter;letter-spacing:0">Saved to do again</h2>
    ${ui.msg?`<p role="status" style="margin:0 0 8px;font-size:14px;font-weight:600;color:var(--atext)">${esc(ui.msg)}</p>`:''}
    ${l.map(c=>`<div class="hist" style="align-items:center"><div style="flex:1 1 140px;min-width:0"><div style="font-weight:600">${esc(c.full.t.replace(/\{[^}]*\}/g,'…'))}</div><div style="color:var(--muted);font-size:12px;margin-top:2px">${esc(PNAME[c.pillar])}</div></div><div style="display:flex;gap:6px;align-items:center;flex:none"><button class="btn ghost" style="width:auto;min-height:44px;padding:0 14px;font-size:14px" data-again="${c.id}">Do again</button>${favBtn(c.id)}</div></div>`).join('')}</div>`})()}
  ${ownCard()}
  <div class="card" style="margin:18px 0 24px;padding:18px 20px;gap:0">
    <h2 style="margin:0 0 8px;font-size:17px;font-family:Inter;letter-spacing:0">Recent</h2>
    ${recent.length?recent.map(r=>r.e?ownRow(r.e):(h=>`<div class="hist" style="align-items:center"><div style="flex:1 1 140px;min-width:0"><div style="font-weight:600">${esc(h.title)}</div><div style="color:var(--muted);font-size:12px;margin-top:2px">${esc(PNAME[h.pillar])} · ${esc(h.date)}${h.mode==='small'?' · small step':''}</div></div><div style="color:var(--muted);font-size:12px;white-space:nowrap;text-align:right">${esc(MOODS[h.moods[0]])}<br>→ ${esc(MOODS[h.moods[2]])}</div>${BYID[h.id]&&BYID[h.id].path===S.path?favBtn(h.id):''}</div>`)(r.h)).join(''):'<p style="margin:0;font-size:14px;color:var(--muted)">Nothing yet. Your first challenge is waiting on the Today tab.</p>'}
  </div>
  ${tabs('progress')}`},

mine(){
  const m=ui.mine,t=mt(),open=openMine(),dn=doneMine(),accent='style="background:var(--accent);color:var(--on)"';
  const h2='<h2 style="margin:0;font-size:17px;font-family:Inter;letter-spacing:0">',p='<p style="margin:0;font-size:14px;color:var(--muted);line-height:1.5">';
  const card=x=>`<div class="card" style="margin-bottom:16px;padding:20px;gap:12px">${x}</div>`;
  const head=`<div class="top-row" style="justify-content:flex-start;gap:12px"><button class="icon-btn" data-go="today" aria-label="Back to today">${I.back}</button><div style="font-size:13px;font-weight:600;color:var(--muted)">Your own challenges</div></div><h1 style="margin:14px 0 18px;font-size:32px;line-height:1.1">${t.title}</h1>`;
  const it=m.doing&&open.find(x=>x.id===m.doing);
  if(it){
    const ready=!m.moods.includes(null);
    return `${head}${card(`<div class="disp" style="font-size:22px;font-weight:600;overflow-wrap:anywhere">${esc(it.title)}</div>${p}Rate how you feel before you start. Then go do it, and come back to rate during and after. Be honest: nobody else sees this.</p>
      ${it.small?`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ${m.mode==='full'?'':'ghost'}" ${m.mode==='full'?accent:''} style="width:auto;min-height:44px;padding:0 18px;font-size:15px" data-mmode="full">The whole thing</button><button class="btn ${m.mode==='small'?'':'ghost'}" ${m.mode==='small'?accent:''} style="width:auto;min-height:44px;padding:0 18px;font-size:15px" data-mmode="small">Smaller first step</button></div>${m.mode==='small'?`<div style="font-size:14px;font-weight:600;background:var(--soft);border-radius:12px;padding:12px 14px;overflow-wrap:anywhere">${esc(it.small)}</div>`:''}`:''}
      ${['Before','During','After'].map((l,r)=>{const sel=m.moods[r];return `<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700" id="mm${r}"><span>${l}</span><span style="font-weight:600;color:var(--muted)">${sel==null?'':MOODS[sel]}</span></div><div class="moods" role="radiogroup" aria-labelledby="mm${r}">${MOODS.map((x,i)=>`<button class="${sel===i?'on':''}" role="radio" aria-checked="${sel===i}" aria-label="${l}: ${x}" data-mmood="${r}:${i}">${i+1}</button>`).join('')}</div></div>`}).join('')}
      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>1 = Dreading it</span><span>5 = Fired up</span></div>
      <label class="field">One thing you noticed <span style="font-weight:500;color:var(--muted)">(optional)</span><textarea id="m-note" rows="2" maxlength="500">${esc(m.note)}</textarea></label>
      <button class="btn" ${accent} style="${ready?'':'opacity:.4'}" data-act="mine-save" ${ready?'':'disabled'}>Save</button>
      <button class="btn ghost" data-act="mine-cancel">Not now</button>`)}${tabs('today')}`;
  }
  const msg=m.msg?`<div style="background:var(--accent);color:var(--on);border-radius:24px;padding:20px 22px;margin-bottom:16px;display:flex;flex-direction:column;gap:6px"><div class="eyebrow">${/small first step/.test(m.msg)?'First step done':t.won}</div><div style="font-size:16px;line-height:1.5;white-space:pre-line">${esc(m.msg)}</div></div>`:'';
  const add=card(`${h2}Add something</h2>${p}${t.intro}</p>
    <label class="field">${t.ask}<input id="m-title" maxlength="80" autocomplete="off" value="${esc(m.title)}" placeholder="${t.ph}"></label>
    <label class="field">A smaller first step <span style="font-weight:500;color:var(--muted)">(optional)</span><input id="m-small" maxlength="160" autocomplete="off" value="${esc(m.small)}" placeholder="${t.ph2}"></label>
    <button class="btn" ${accent} data-act="mine-add">Add to my list</button>${m.err?`<p role="status" style="margin:0;font-size:14px;font-weight:600;color:var(--atext)">${esc(m.err)}</p>`:''}`);
  const list=open.length?open.map(x=>`<div class="card" style="margin-bottom:12px;padding:18px;gap:10px"><div class="disp" style="font-size:19px;font-weight:600;overflow-wrap:anywhere">${esc(x.title)}</div>${x.small?`<div style="font-size:14px;color:var(--muted);overflow-wrap:anywhere">Smaller first step: ${esc(x.small)}</div>`:''}${(x.steps||[]).length?`<div style="font-size:14px;font-weight:600;color:var(--atext)">Smaller step done ${x.steps.length===1?'once':x.steps.length+' times'}. It stays here until you do the whole thing.</div>`:''}<div style="display:flex;gap:8px;align-items:center;justify-content:space-between"><button class="btn" ${accent} style="width:auto;min-height:44px;padding:0 20px;font-size:15px" data-mdo="${esc(x.id)}">${t.go}</button><button class="btn" style="background:none;width:auto;min-height:44px;font-size:14px;font-weight:600;color:#B3261E;text-decoration:underline" data-mrm="${esc(x.id)}">Remove</button></div></div>`).join(''):card(`${h2}Nothing waiting</h2>${p}${t.nothing}</p>`);
  const faced=dn.length?`<div class="eyebrow" style="margin:18px 2px 12px;color:var(--atext)">${t.done}</div>`+dn.slice(0,10).map(x=>`<div class="hist"><div><div style="font-weight:600;overflow-wrap:anywhere">${esc(x.title)}</div><div style="color:var(--muted);font-size:12px;margin-top:2px">${esc(x.done.date)}${x.done.mode==='small'?' · smaller first step':''}</div></div><div style="color:var(--muted);font-size:12px;white-space:nowrap;text-align:right">${esc(MOODS[x.done.moods[0]])}<br>→ ${esc(MOODS[x.done.moods[2]])}</div></div>`).join(''):'';
  const ms=ownMilestone(ownCount()),msTxt=ms.label?'Milestone: '+ms.label+(ms.next?'. Next one at '+ms.next+'.':'.'):'';
  const rule=`<div style="margin:-6px 2px 16px;display:flex;flex-direction:column;gap:6px"><p style="margin:0;font-size:14px;color:var(--muted);line-height:1.5">These count toward your streak and your insights, not your levels. Levels come from the daily ladder.</p>${msTxt?`<p style="margin:0;font-size:14px;font-weight:600;color:var(--atext)">${esc(msTxt)}</p>`:''}</div>`;
  return `${head}${msg}${rule}${add}<div class="eyebrow" style="margin:6px 2px 12px;color:var(--atext)">${t.waiting}</div>${list}${faced}${tabs('today')}`},

friends(){
  const h2='<h2 style="margin:0;font-size:17px;font-family:Inter;letter-spacing:0">',p='<p style="margin:0;font-size:14px;color:var(--muted);line-height:1.5">';
  const card=x=>`<div class="card" style="margin-bottom:16px;padding:20px;gap:12px">${x}</div>`;
  const accent='style="background:var(--accent);color:var(--on)"';
  const head=`<div class="top-row"><div class="disp" style="font-weight:700;font-size:26px">DUFF</div></div><h1 style="margin:14px 0 18px;font-size:34px">Friends</h1>`;
  const msg=social.msg?`<p role="status" style="margin:0 0 16px;font-size:14px;font-weight:600;color:var(--atext)">${esc(social.msg)}</p>`:'';
  let body;
  if(account.status==='loading'){
    body=card(`${h2}Loading your friends…</h2>${p}One moment.</p>`);
  }else if(!account.user){
    body=card(`${h2}Hold each other accountable</h2>${p}Add friends and see each other’s streaks and whether today’s challenge is done. You need an account first, so your friends can find you.</p>${social.input?p+'You were invited. Sign in or create an account to accept.</p>':''}<button class="btn" ${accent} data-act="auth">Create account or sign in</button>`);
  }else if(!social.on){
    body=card(`${h2}Do this with a friend</h2>${p}Turn on Friends to get an invite code. Once someone accepts, you can both see:</p>
      <ul style="margin:0;padding-left:20px;font-size:14px;line-height:1.6;color:var(--muted)"><li>your name</li><li>your current streak</li><li>how many challenges you did this week</li><li>whether you did today’s challenge or are taking a rest day</li><li>which areas you’ve worked on this week</li></ul>
      ${p}They never see your reflections, feelings, challenge text or email. You can turn it off anytime, and everything you shared is deleted.</p>
      <button class="btn" ${accent} data-act="friends-on" ${social.busy?'disabled':''}>${social.busy?'Working…':'Turn on Friends'}</button>`);
  }else{
    const link=social.code;
    const mine=card(`${h2}Your invite code</h2><div class="disp" style="font-size:32px;font-weight:600;letter-spacing:2px" aria-label="Your invite code">${esc(showCode(link))}</div>
      <button class="btn" ${accent} data-act="friends-share">Invite a friend</button>
      <button class="btn ghost" data-act="friends-newcode" ${social.busy?'disabled':''}>Get a new code</button>`);
    const add=card(`${h2}Add a friend</h2>${social.input&&!social.msg?p+'You were invited. Check the code below, then tap Add.</p>':''}<label class="field">Their invite code or link<input id="f-code" autocapitalize="characters" autocomplete="off" value="${esc(social.input)}" placeholder="ABCD-EFGH"></label>
      <button class="btn" ${accent} data-act="friends-add" ${social.busy?'disabled':''}>Add friend</button>`);
    const reqs=social.requests.length?card(`${h2}Friend requests</h2>`+social.requests.map(r=>`<div style="display:flex;align-items:center;gap:10px;justify-content:space-between"><b style="overflow-wrap:anywhere">${esc(r.name)}</b><span style="display:flex;gap:8px"><button class="btn" ${accent} style="background:var(--accent);color:var(--on);width:auto;min-height:44px;padding:0 18px;font-size:15px" data-accept="${esc(r.from)}">Accept</button><button class="btn ghost" style="width:auto;min-height:44px;padding:0 18px;font-size:15px" data-decline="${esc(r.from)}">Decline</button></span></div>`).join('')):'';
    const cheers=social.cheers.length?`<p style="margin:0 0 16px;font-size:14px;font-weight:600;color:var(--atext)">${esc(joinNames(social.cheers))} cheered you on today.</p>`:'';
    const list=social.friends.length?social.friends.map(f=>`<div class="card" style="margin-bottom:12px;padding:18px;gap:10px">
        <div style="display:flex;gap:12px;align-items:center"><div class="avatar" style="width:44px;height:44px;font-size:19px" aria-hidden="true">${esc(f.name.charAt(0).toUpperCase())}</div>
        <div style="min-width:0;flex:1"><div class="disp" style="font-size:19px;font-weight:600;overflow-wrap:anywhere">${esc(f.name)}</div>
        <div style="font-size:13px;color:var(--muted)">${f.paused?'Not sharing right now':esc(f.streak+'-day streak · '+f.week+' this week')}</div></div>
        ${f.paused?'':`<span class="chip" style="${f.doneToday?'background:var(--accent);color:var(--on)':''}">${f.doneToday?'Done today':f.restingToday?'Resting today':'Not yet today'}</span>`}</div>
        ${f.areas.length?`<div style="display:flex;gap:6px;flex-wrap:wrap">${f.areas.slice(0,3).map(a=>`<span class="chip">${esc(a)}</span>`).join('')}</div>`:''}
        <div style="display:flex;gap:8px;align-items:center;justify-content:space-between">
          ${f.doneToday?(social.cheered[f.uid]===dstr()?'<span style="font-size:14px;font-weight:600;color:var(--atext)">Cheer sent</span>':`<button class="btn ghost" style="width:auto;min-height:44px;padding:0 18px;font-size:15px" data-cheer="${esc(f.uid)}">Cheer them on</button>`):'<span></span>'}
          <button class="btn" style="background:none;width:auto;min-height:44px;font-size:14px;font-weight:600;color:#B3261E;text-decoration:underline" data-unfriend="${esc(f.uid)}">Remove</button></div></div>`).join('')
      :card(`${h2}No friends yet</h2>${p}Send your invite to someone. Once they accept, they’ll show up here.</p>`);
    body=`${cheers}${reqs}${mine}${add}<div class="eyebrow" style="margin:6px 2px 12px;color:var(--atext)">Your friends</div>${list}
      <button class="btn" style="background:none;min-height:44px;font-size:14px;font-weight:600;color:#B3261E;text-decoration:underline;margin-top:8px" data-act="friends-off">Turn off Friends and delete what I shared</button>`;
  }
  return `${head}${msg}${body}${tabs('friends')}`},

profile(){return `
  <div class="top-row"><div class="disp" style="font-weight:700;font-size:26px">DUFF</div></div>
  <h1 style="margin:14px 0 18px;font-size:34px">Profile</h1>
  ${accountCard()}
  <div class="card" style="padding:20px">
    <h2 style="margin:0;font-size:17px;font-family:Inter;letter-spacing:0">Your path</h2>
    <div class="seg" role="group" aria-label="Path">
      <button class="${S.path==='challenger'?'on':''}" aria-pressed="${S.path==='challenger'}" data-setpath="challenger">Challenger</button>
      <button class="${S.path==='explorer'?'on':''}" aria-pressed="${S.path==='explorer'}" data-setpath="explorer">Explorer</button>
    </div>
    <p style="margin:0;font-size:14px;color:var(--muted);line-height:1.5">${S.path==='explorer'?'Do the Unknown: new places, foods, skills and experiences.':'Do the Uncomfortable: face the things that make you uneasy.'} Each path has its own challenges and its own starting questions. The first time you switch to a path, you answer five quick questions for it. A challenge you’ve already committed to stays.</p>
  </div>
  <div class="card" style="margin-top:18px;padding:20px;gap:14px">
    <h2 style="margin:0;font-size:17px;font-family:Inter;letter-spacing:0">Settings and accessibility</h2>
    <div style="display:flex;flex-direction:column;gap:8px">
      <div style="font-size:14px;font-weight:600">Challenges per day</div>
      <div class="seg" style="grid-template-columns:repeat(3,1fr)" role="group" aria-label="Challenges per day">
        ${CHOICES.dailyLimit.map(n=>`<button class="${settings.dailyLimit===n?'on':''}" aria-pressed="${settings.dailyLimit===n}" data-set="dailyLimit:${n}">${n}</button>`).join('')}
      </div>
      <p style="margin:0;font-size:13px;color:var(--muted);line-height:1.5">${settings.dailyLimit===1?'One a day. Once it’s done, you’re done until tomorrow.':'After this many, DUFF asks you to rest until tomorrow.'}</p>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <div style="font-size:14px;font-weight:600">Text size</div>
      <div class="seg" style="grid-template-columns:repeat(3,1fr)" role="group" aria-label="Text size">
        ${CHOICES.textSize.map(t=>`<button class="${settings.textSize===t?'on':''}" aria-pressed="${settings.textSize===t}" data-set="textSize:${t}">${{normal:'Standard',large:'Larger',xl:'Largest'}[t]}</button>`).join('')}
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <div style="font-size:14px;font-weight:600">Contrast</div>
      <div class="seg" role="group" aria-label="Contrast">
        ${CHOICES.contrast.map(t=>`<button class="${settings.contrast===t?'on':''}" aria-pressed="${settings.contrast===t}" data-set="contrast:${t}">${t==='high'?'Higher contrast':'Standard'}</button>`).join('')}
      </div>
    </div>
    <p style="margin:0;font-size:13px;color:var(--muted);line-height:1.5">Settings are saved on this device, separately from your progress.</p>
  </div>
  <div class="card" style="margin-top:18px;padding:20px;gap:12px">
    <h2 style="margin:0;font-size:17px;font-family:Inter;letter-spacing:0">Get the DUFF app</h2>
    ${isInstalled()?'<p style="margin:0;font-size:14px;line-height:1.5;color:#5A5249">You’re using DUFF as an app. It also works offline.</p>':`
    ${ui.installEvt?'<button class="btn" style="background:var(--accent);color:var(--on)" data-act="install">Install DUFF</button>':''}
    <p style="margin:0;font-size:14px;line-height:1.5;color:#5A5249"><b>iPhone (Safari):</b> tap Share, then “Add to Home Screen”.<br><b>Android (Chrome):</b> tap ⋮, then “Install app” or “Add to Home screen”.</p>`}
  </div>
  <div class="card" style="margin:18px 0 24px;padding:20px;gap:12px">
    <p style="margin:0;font-size:14px;line-height:1.5;color:var(--muted)">${tuned()?'Pace: '+PACES[pace()][0]+' · Time: '+TIMES[clamp(eff().time??2,0,3)].toLowerCase()+(focusList().length?' · Focus: '+esc(focusList().map(p=>PNAME[p]).join(', ')):''):'Not tuned for this path yet.'}</p>
    <button class="btn ghost" data-act="retake">Retake the questions</button>
    <button class="btn ghost" style="color:#B3261E;border-color:#E8B4AE" data-act="reset">Erase all my progress</button>
  </div>
  <p style="text-align:center;font-size:14px;margin:0 0 24px"><a href="privacy.html" target="_blank" rel="noopener" style="color:var(--ink)">Privacy Policy</a></p>
  ${tabs('profile')}`}
};
