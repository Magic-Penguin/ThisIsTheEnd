// The controller: draws the current view, handles taps, and starts the app.
import { RESTORABLE, ui, viewFromHash } from './ui.js';
import { mineReply, template } from './coach.js';
import { S, dstr, fresh, save, setState } from './state.js';
import { ownCount, ownCrossed, addDays, addMine, beforeOf, capped, completeMine, deal, doAgain, pg, removeMine, recordCompletion, refreshUnlock, restore, setBefore, setOf, setPath, snapshot, theme, toggleFav, beginRetake, cancelRetake, finishRetake, retake, flow, partial, qCount, switchPath, cancelPathQuestions, finishPathQuestions, needsPathQuestions, beginPathQuestions } from './engine.js';
import { BYID, PILLARS } from './data.js';
import { V, ladderInfo } from './views.js';
import { addFriend, answerRequest, cheerFriend, deleteAccount, disableSharing, doSignOut, enableSharing, form, initAccounts, loadCloud, newCode, refreshFriends, removeFriend, resetPassword, submitAuth } from './cloud.js';
import { inviteLink, parseInvite, showCode, social } from './friends.js';
import { dialog } from './html.js';
import { catchUp, takeRest, undoRest } from './streak.js';
import { resetSettings, setSetting, settings } from './settings.js';

// let the account code ask for a redraw without importing this file
ui.render=render;
const app=document.getElementById('app');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ui.installEvt=e;if(ui.view==='profile'&&!ui.modal)render()});
window.addEventListener('appinstalled',()=>{ui.installEvt=null;if(ui.view==='profile')render()});
try{if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
// the coach's reply to a finished challenge: written locally from how you felt before and after
function askCoach(c,mode,m,note){ui.coach={text:template(c,mode,m,note),loading:false}}
function paintCoach(){const el=document.getElementById('coach');if(el){el.textContent=ui.coach.loading?'Reading your reflection…':ui.coach.text}}
function complete(){
  ui.undo=snapshot('done');
  const t=S.today,c=recordCompletion(ui.reflect.moods,ui.reflect.note);
  askCoach(c,t.mode,ui.reflect.moods,ui.reflect.note.trim());
  ui.view='result';render();
}
function render(){
  // a path with no answers of its own (a first switch, or an older account) asks its five questions before anything else
  if(needsPathQuestions()&&!retake.backup&&ui.view!=='assess'&&ui.view!=='auth'){if(!partial())beginPathQuestions();ui.qi=0;ui.view='assess'}
  if(S.ready)PILLARS.forEach(([p])=>refreshUnlock(p));   // keep unlocked levels current for whatever is on screen
  document.documentElement&&document.documentElement.style.setProperty('--accent',theme().accent);
  document.documentElement&&['tint','on','atext'].forEach(k=>document.documentElement.style.setProperty('--'+k,theme()[k]));
  document.documentElement.style.setProperty('--zoom',{normal:'1',large:'1.15',xl:'1.3'}[settings.textSize]||'1');
  document.body.classList.toggle('hc',settings.contrast==='high');
  app.innerHTML=V[ui.view]()+(ui.modal?ui.modal:'');
  if(ui.view==='result')paintCoach();
  try{if(RESTORABLE.includes(ui.view)&&location.hash!=='#'+ui.view)history.replaceState(null,'','#'+ui.view)}catch(e){}   // remember the screen for a refresh
  // while a pop-up is open, the page behind it can't scroll
  document.documentElement&&document.documentElement.classList&&document.documentElement.classList.toggle('lock',!!ui.modal);
  if(ui.modal)focusTop('[role=dialog] button');
}
// Move keyboard and screen-reader focus to the new screen's heading (or into an opened dialog) so they aren't left on a button that no longer exists.
function focusTop(sel){try{const n=app.querySelector&&app.querySelector(sel);if(n){if(!n.hasAttribute('tabindex'))n.setAttribute('tabindex','-1');n.focus({preventScroll:true})}}catch(e){}}
function go(v){ui.view=v;ui.modal=null;ui.msg='';render();focusTop('h1,h2');window.scrollTo(0,0);if(v==='friends')refreshFriends();if(v==='mine')Object.assign(ui.mine,{msg:'',err:'',doing:null})}
app.addEventListener('input',e=>{const t=e.target;if(t.id==='note')ui.reflect.note=t.value;if(t.id==='f-name')form.name=t.value;if(t.id==='f-code')social.input=t.value;if(t.id==='m-title')ui.mine.title=t.value;if(t.id==='m-small')ui.mine.small=t.value;if(t.id==='m-note')ui.mine.note=t.value;if(t.id==='f-email')form.email=t.value});
// coming back to the app on a new day: show today's challenge, not yesterday's
document.addEventListener&&document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.ready&&ui.view==='today'&&!ui.modal)render()});
document.addEventListener&&document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ui.modal){ui.modal=null;render()}});
app.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='authform')submitAuth(document.getElementById('f-pass').value)});
app.addEventListener('click',e=>{
  if(ui.modal&&e.target.classList&&e.target.classList.contains('modal')){ui.modal=null;social.target=null;return render()}   // tapping outside the card closes it
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(ui.undo&&d.act!=='undo'&&d.act!=='swap'&&!d.go)ui.undo=null;   // an undo only makes sense straight after the mistake
  if(d.go)return go(d.go);
  if(d.authmode){form.mode=d.authmode;form.msg='';return render()}
  switch(d.act){
    case 'install':{const ev=ui.installEvt;ui.installEvt=null;if(ev){ev.prompt();ev.userChoice&&ev.userChoice.finally(render)}return render()}
    case 'auth':form.back=ui.view;form.msg='';return go('auth');
    case 'auth-back':return go(form.back||'welcome');
    case 'forgot':return resetPassword();
    case 'retry':return loadCloud();
    case 'signout':return doSignOut(false);
    case 'signout-force':return doSignOut(true);
    case 'delete':ui.modal=dialog('Delete your account?','Your account, streak, levels, reflections and friends will be permanently deleted from DUFF’s servers and from this device. This can’t be undone. Enter your password to confirm.','Delete my account','delete-yes','<label class="field">Password<input id="f-del" type="password" autocomplete="current-password"></label><div id="delmsg" role="status" style="font-size:14px;color:#B3261E"></div>');return render();
    case 'rest':takeRest();return render();
    case 'unrest':undoRest();return render();
    case 'undo':{const had=ui.undo&&ui.undo.kind;if(restore(ui.undo)){ui.undo=null;ui.reflect={moods:[null,null,null],note:''};return had==='done'?go('today'):render()}ui.undo=null;return render()}
    case 'catchup':catchUp();return render();
    case 'mine-add':{const r=addMine(ui.mine.title,ui.mine.small);ui.mine.err=r==='empty'?(S.path==='explorer'?'Write what you’ve been meaning to try first.':'Write what you’ve been putting off first.'):r==='full'?'Your list is full. '+(S.path==='explorer'?'Try one':'Face one')+' or remove one first.':'';if(!r)Object.assign(ui.mine,{title:'',small:'',msg:''});return render()}
    case 'mine-save':{const x=ui.mine,n0=ownCount(),item=completeMine(x.doing,x.moods,x.mode,x.note);const mode=item&&!item.done?'small':'full',mv=x.moods.slice();Object.assign(x,{doing:null,moods:[null,null,null],note:'',msg:item?mineReply(mv,mode)+(ownCrossed(n0,ownCount())?'\n\nMilestone: '+ownCrossed(n0,ownCount())+'.':''):''});return render()}
    case 'mine-cancel':ui.mine.doing=null;return render();
    case 'friends-on':return enableSharing();
    case 'friends-add':return addFriend(social.input);
    case 'friends-newcode':return newCode();
    case 'friends-share':return shareInvite();
    case 'friends-off':ui.modal=dialog('Turn off Friends?','Your code stops working, your friends can no longer see your progress, and your friend list is deleted. Your own progress stays.','Turn off and delete','friends-off-yes');return render();
    case 'friends-off-yes':return disableSharing();
    case 'unfriend-yes':{const o=social.target;social.target=null;ui.modal=null;return removeFriend(o)}
    case 'delete-yes':return deleteAccount(document.getElementById('f-del').value);
  }
  if(d.mdo){Object.assign(ui.mine,{doing:d.mdo,mode:'full',moods:[null,null,null],note:'',msg:''});return render()}
  if(d.mrm){removeMine(d.mrm);return render()}
  if(d.mmode){ui.mine.mode=d.mmode==='small'?'small':'full';return render()}
  if(d.mmood){const[r,i]=d.mmood.split(':').map(Number);ui.mine.moods[r]=i;return render()}
  if(d.pre!=null){setBefore(+d.pre);return render()}
  if(d.fav){toggleFav(d.fav);return render()}
  if(d.again){const r=doAgain(d.again);ui.msg=r==='busy'?'Finish today’s challenge first, then pick this one.':r==='capped'?'You’ve reached today’s limit. Do this one tomorrow.':'';return r?render():go('today')}
  if(d.cheer)return cheerFriend(d.cheer);
  if(d.accept)return answerRequest(d.accept,true);
  if(d.decline)return answerRequest(d.decline,false);
  if(d.unfriend){social.target=d.unfriend;ui.modal=dialog('Remove this friend?','You’ll stop seeing each other’s progress. You can add each other again later with a code.','Remove friend','unfriend-yes');return render()}
  if(d.path){setPath(d.path);return render()}
  if(d.setpath){if(switchPath(d.setpath)){ui.qi=0;return go('assess')}return render()}
  if(d.ans!=null){const x=setOf(S.path),v=+d.ans;if(ui.qi<5)x.a[ui.qi]=v;else if(ui.qi===5){let f=Array.isArray(x.focus)?x.focus.slice():[];if(v===5)f=[];else if(f.includes(v))f=f.filter(i=>i!==v);else if(f.length<3)f.push(v);x.focus=f}else if(ui.qi===6)x.pace=v;else x.time=v;if(!retake.backup)save();return render()}
  if(d.set){const[k,v]=d.set.split(':');setSetting(k,v);return render()}
  if(d.mode){S.today.mode=d.mode;save();return render()}
  if(d.mood){const[r,i]=d.mood.split(':').map(Number);ui.reflect.moods[r]=i;return render()}
  switch(d.act){
    case 'start':ui.qi=0;return go(S.ready?'today':'assess');
    case 'qback':if(ui.qi>0){ui.qi--;return render()}if(partial()){if(cancelPathQuestions())return go('profile');return render()}if(S.ready){cancelRetake();return go('profile')}return go('welcome');
    case 'qnext':if(ui.qi<qCount()-1){ui.qi++;return render()}
      {finishRetake();finishPathQuestions();setOf(S.path).done=true;S.ready=true;
       if(!S.today||S.today.date!==dstr()||(!S.today.done&&!S.today.committed))S.today=deal();   // keep today's challenge if you've already started it
       save();return go('focus')}
    case 'commit':S.today.committed=true;save();return render();
    case 'swap':if(S.today.swaps<2){ui.undo=snapshot('swap');const old=S.today.id;pg(old).skipUntil=addDays(3);S.today=deal({swaps:S.today.swaps+1,bonus:S.today.bonus},[old]);save()}return render();
    case 'upgrade':{const t=S.today;if(t&&t.done&&t.mode==='small'&&!t.upgraded){t.mode='full';t.upgraded=true;t.done=false;t.committed=true;save()}return go('today')}
    case 'reflect':ui.reflect={moods:[beforeOf(),null,null],note:''};return go('reflect');
    case 'done':if(!ui.reflect.moods.includes(null))complete();return;
    case 'bonus':if(capped())return render();S.today=deal({bonus:true},[S.today.id]);save();return render();
    case 'retake':beginRetake();ui.qi=0;return go('assess');
    case 'reset':ui.modal=`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="rt"><div class="card"><h2 id="rt" style="margin:0;font-size:22px">Erase everything?</h2><p style="margin:0;font-size:15px;color:#5A5249">Your streak, levels and reflections will be gone for good, including the copy in your account.</p><button class="btn" style="background:#B3261E;color:#fff" data-act="reset-yes">Erase my progress</button><button class="btn ghost" data-act="reset-no">Cancel</button></div></div>`;return render();
    case 'ladderinfo':if(S.today&&BYID[S.today.id]){ui.modal=ladderInfo(BYID[S.today.id]);return render()}return;
    case 'reset-no':ui.modal=null;return render();
    case 'reset-yes':resetSettings();setState(Object.assign(fresh(),{owner:S.owner}));save();ui.qi=0;return go('welcome');
  }
});
// sending an invite: the phone's share sheet if there is one, otherwise copy the link
async function shareInvite(){
  const url=inviteLink(social.code,location.origin+location.pathname),text='Join me on DUFF. We’ll each do one small uncomfortable thing a day and keep each other going. My code is '+showCode(social.code)+'.';
  try{if(navigator.share){await navigator.share({title:'DUFF',text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+' '+url);social.msg='Invite copied. Paste it into a message.'}catch(e){social.msg='Copy this link and send it: '+url}
  render();
}
// opened from a friend's invite link: remember the code and take them to Friends once they're signed in
try{const code=parseInvite(location.search);if(code){social.input=code;social.invited=true;history.replaceState(null,'',location.pathname)}}catch(e){}
{const v=viewFromHash(location.hash,S.ready);if(v)ui.view=v}   // after a refresh, stay on the screen you were on
render();
initAccounts();
