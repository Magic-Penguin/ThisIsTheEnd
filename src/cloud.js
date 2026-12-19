// Accounts and cloud sync with Firebase (email + password). It tells the screen to redraw through `ui`, never touches the DOM.
import { ui } from './ui.js';
import { streakNow } from './streak.js';
import { S, dstr, fresh, keep, norm, onSave, setState } from './state.js';
import { dialog } from './html.js';
import { resetSettings } from './settings.js';
import { buildSummary, cleanFriend, cleanRequest, makeCode, normCode, pairId, social } from './friends.js';

// ---------- accounts (Firebase email + password) ----------
// This config is meant to be public; the Firestore security rules are what protect the data.
export const FB_CONFIG={apiKey:'AIzaSyAQL_O3hxBgTHCK3Rw6utUihaLvSwOabwU',authDomain:'duff-26.firebaseapp.com',projectId:'duff-26',storageBucket:'duff-26.firebasestorage.app',messagingSenderId:'861940171564',appId:'1:861940171564:web:178da5705969e539fd2289'};
export const FB_URL='https://www.gstatic.com/firebasejs/13.4.0/firebase-';
export let FB=null, account={status:'loading',user:null,sync:''}, form={mode:'signup',name:'',email:'',msg:'',busy:false};
export let cloudReady=false, cloudBusy=false, cloudAgain=false;
export const setFB=x=>{FB=x};   // lets the tests stand in a pretend database
export const userDoc=uid=>FB.store.doc(FB.db,'users',uid);
export async function writeCloud(){const u=account.user;await FB.store.setDoc(userDoc(u.uid),{state:JSON.stringify(S),savedAt:S.savedAt,name:u.displayName||''})}
export async function pushCloud(){
  if(!FB||!account.user||!cloudReady)return;
  if(cloudBusy){cloudAgain=true;return}
  cloudBusy=true;
  try{do{cloudAgain=false;await writeCloud()}while(cloudAgain&&account.user);setSync('saved')}catch(e){setSync('error')}
  cloudBusy=false;
}
export function setSync(v){if(account.sync===v)return;account.sync=v;if(ui.view==='profile'&&!ui.modal)ui.render()}
export async function loadCloud(){
  const u=account.user;cloudReady=false;account.sync='loading';
  try{
    const snap=await FB.store.getDoc(userDoc(u.uid));
    if(account.user!==u)return;
    const mine=S.owner===u.uid;
    if(snap.exists()){
      const d=snap.data();
      if(!mine||d.savedAt>=S.savedAt)setState(norm(JSON.parse(d.state)));
    }else if(S.owner&&!mine)setState(fresh()); // never copy another account's data
    S.owner=u.uid;keep();cloudReady=true;account.sync='saved';
    if(!snap.exists()||S.savedAt>snap.data().savedAt)pushCloud();
    if(ui.view==='auth'||ui.view==='welcome')ui.view=S.ready?'today':ui.view==='auth'?'welcome':ui.view;
    if(social.invited&&S.ready){social.invited=false;ui.view='friends';refreshFriends()}
    else if(ui.view==='friends'&&S.ready)refreshFriends();   // refreshed while on Friends: fetch the list once signed in
  }catch(e){account.sync='error';if(ui.view==='auth')ui.view='profile'}
  ui.render();
}
export async function initAccounts(){
  try{
    const [app,auth,store]=await Promise.all(['app','auth','firestore-lite'].map(n=>import(FB_URL+n+'.js')));
    const a=app.initializeApp(FB_CONFIG);
    FB={auth,store,a:auth.getAuth(a),db:store.getFirestore(a)};
    auth.onAuthStateChanged(FB.a,u=>{
      account.status='ready';account.user=u;
      if(u){if(!form.busy)loadCloud()}
      else{cloudReady=false;account.sync='';Object.assign(social,{on:false,code:'',friends:[],requests:[],cheers:[],cheered:{},msg:'',loaded:false});if(S.owner){setState(fresh());keep();ui.view='welcome';ui.modal=null}}
      ui.render();
    });
  }catch(e){account.status='off';ui.render()}
}
export const authError=e=>({'auth/email-already-in-use':'That email already has an account. Try signing in.','auth/invalid-email':'That email doesn’t look right.','auth/weak-password':'Use a password with at least 6 characters.','auth/invalid-credential':'Wrong email or password.','auth/wrong-password':'Wrong password.','auth/user-not-found':'Wrong email or password.','auth/too-many-requests':'Too many tries. Wait a bit, then try again.','auth/network-request-failed':'No connection. Check your internet and try again.','auth/operation-not-allowed':'Email sign-in isn’t turned on in Firebase yet.','auth/unauthorized-domain':'This website isn’t on Firebase’s authorized domains list yet.'}[e&&e.code]||'Something went wrong. Please try again.');
export async function submitAuth(password){
  if(!FB||form.busy)return;
  const email=form.email.trim(),name=form.name.trim().slice(0,40);
  if(!email||!password||(form.mode==='signup'&&!name)){form.msg='Fill in every field.';return ui.render()}
  form.busy=true;form.msg='';ui.render();
  try{
    if(form.mode==='signup'){
      const c=await FB.auth.createUserWithEmailAndPassword(FB.a,email,password);
      try{await FB.auth.updateProfile(c.user,{displayName:name})}catch(e){}
      account.user=c.user;
    }else account.user=(await FB.auth.signInWithEmailAndPassword(FB.a,email,password)).user;
    form.busy=false;await loadCloud();
  }catch(e){form.busy=false;form.msg=authError(e);ui.render()}
}
export async function resetPassword(){
  if(!FB)return;const email=form.email.trim();
  if(!email){form.msg='Type your email first, then tap “Forgot password?”';return ui.render()}
  try{await FB.auth.sendPasswordResetEmail(FB.a,email);form.msg='If that email has an account, a reset link is on its way. Check spam too.'}catch(e){form.msg=authError(e)}
  ui.render();
}
export async function doSignOut(force){
  if(!force){
    try{if(!cloudReady)throw 0;await Promise.race([writeCloud(),new Promise((_,r)=>setTimeout(r,8000))])}
    catch(e){ui.modal=dialog('Not backed up yet','Your latest progress couldn’t be saved online. If you sign out now, it will be lost from this phone.','Sign out anyway','signout-force');return ui.render()}
  }
  ui.modal=null;await FB.auth.signOut(FB.a);
}
export async function deleteAccount(password){
  const u=account.user;if(!u)return;
  const msg=t=>{const el=document.getElementById('delmsg');if(el)el.textContent=t};
  let dataGone=false;
  try{
    await FB.auth.reauthenticateWithCredential(u,FB.auth.EmailAuthProvider.credential(u.email,password));
    cloudReady=false;                       // stop any background save from re-creating the data
    await eraseSharing(u.uid);              // friends data first: the rules need the account to still exist
    await FB.store.deleteDoc(userDoc(u.uid));
    dataGone=true;
    await FB.auth.deleteUser(u);
    resetSettings();setState(fresh());keep();ui.modal=null;ui.view='welcome';ui.render();  // also wipe this device
  }catch(e){
    if(dataGone)msg('Your saved progress was deleted, but the account itself wasn’t. Tap delete again to finish.');
    else{cloudReady=true;msg(authError(e))}
  }
}
// ---------- friends (only after you turn it on) ----------
// Collections: profiles/{uid} what friends can see; codes/{code} finds you from your invite code; requests/{to_from} waiting to be accepted;
// links/{pair} two people are friends; profiles/{uid}/cheers/{from} a cheer for today. See firestore-rules.txt.
const col=(...p)=>FB.store.collection(FB.db,...p), ref=(...p)=>FB.store.doc(FB.db,...p);
const q=(c,f,op,v)=>FB.store.getDocs(FB.store.query(c,FB.store.where(f,op,v)));
const myName=()=>(account.user.displayName||account.user.email.split('@')[0]);
const mine=()=>buildSummary({history:S.history,streak:streakNow(),name:myName(),extra:S.mine.flatMap(m=>[...(m.steps||[]).map(s=>s.date),...(m.done?[m.done.date]:[])]),rests:S.rests});
let lastPublished='';
export async function publishProfile(force){
  if(!FB||!account.user||!social.on||!social.code)return;
  const body=Object.assign(mine(),{code:social.code}),key=JSON.stringify(body);
  if(!force&&key===lastPublished)return;
  try{await FB.store.setDoc(ref('profiles',account.user.uid),body);lastPublished=key}catch(e){}
}
export async function refreshFriends(){
  if(!FB||!account.user||social.busy)return;
  const uid=account.user.uid;social.busy=true;social.msg='';ui.render();
  try{
    const me=await FB.store.getDoc(ref('profiles',uid));
    social.on=me.exists();social.code=social.on?String(me.data().code||''):'';
    if(!social.on){Object.assign(social,{friends:[],requests:[],cheers:[]})}
    else{
      await publishProfile();
      const [links,reqs,cheers]=await Promise.all([q(col('links'),'members','array-contains',uid),q(col('requests'),'to','==',uid),FB.store.getDocs(col('profiles',uid,'cheers'))]);
      const others=links.docs.map(d=>(d.data().members||[]).find(m=>m!==uid)).filter(Boolean);
      social.friends=(await Promise.all(others.map(async o=>{try{const p=await FB.store.getDoc(ref('profiles',o));return p.exists()?cleanFriend(o,p.data()):Object.assign(cleanFriend(o,{}),{paused:true})}catch(e){return null}}))).filter(Boolean);
      social.requests=reqs.docs.map(d=>cleanRequest(d.id,d.data())).filter(Boolean);
      social.cheers=cheers.docs.map(d=>d.data()).filter(c=>c&&c.date===dstr()&&typeof c.name==='string').map(c=>c.name.slice(0,40));
    }
    social.loaded=true;
  }catch(e){social.msg='Couldn’t reach your friends right now. Check your connection and try again.'}
  social.busy=false;ui.render();
}
export async function enableSharing(){
  if(!FB||!account.user)return;social.busy=true;social.msg='';ui.render();
  try{
    let code='';
    for(let i=0;i<5&&!code;i++){const c=makeCode();if(!(await FB.store.getDoc(ref('codes',c))).exists())code=c}
    if(!code)throw 0;
    await FB.store.setDoc(ref('codes',code),{uid:account.user.uid,name:myName().slice(0,40)});
    social.code=code;social.on=true;lastPublished='';await publishProfile(true);
  }catch(e){social.msg='Couldn’t turn on Friends. Please try again.'}
  social.busy=false;await refreshFriends();
}
export async function newCode(){
  if(!FB||!account.user||!social.on)return;const old=social.code;social.busy=true;ui.render();
  try{
    const code=makeCode();await FB.store.setDoc(ref('codes',code),{uid:account.user.uid,name:myName().slice(0,40)});
    social.code=code;await publishProfile(true);try{await FB.store.deleteDoc(ref('codes',old))}catch(e){}
  }catch(e){social.msg='Couldn’t make a new code. Please try again.'}
  social.busy=false;ui.render();
}
export async function addFriend(text){
  if(!FB||!account.user||!social.on)return;
  const uid=account.user.uid,code=normCode(text);
  if(!code){social.msg='That code doesn’t look right. It has 8 letters and numbers.';return ui.render()}
  social.busy=true;social.msg='';ui.render();
  try{
    const c=await FB.store.getDoc(ref('codes',code));
    if(!c.exists())social.msg='No one has that code. Check it and try again.';
    else{
      const other=c.data().uid,name=String(c.data().name||'your friend').slice(0,40);
      if(other===uid)social.msg='That’s your own code. Send it to a friend instead.';
      else if(social.friends.some(f=>f.uid===other))social.msg=name+' is already your friend.';
      else if(social.requests.some(r=>r.from===other)){await acceptRequest(other);social.msg=name+' had already asked you, so you’re now friends.'}
      else{await FB.store.setDoc(ref('requests',other+'_'+uid),{from:uid,to:other,name:myName().slice(0,40)});social.msg='Request sent to '+name+'. They’ll see it next time they open Friends.';social.input=''}
    }
  }catch(e){social.msg='Couldn’t send that. Please try again.'}
  social.busy=false;ui.render();
}
export async function acceptRequest(from){
  const uid=account.user.uid;
  try{await FB.store.setDoc(ref('links',pairId(uid,from)),{members:[uid,from].sort(),since:Date.now()});await FB.store.deleteDoc(ref('requests',uid+'_'+from))}catch(e){social.msg='Couldn’t accept that. Please try again.'}
}
export async function answerRequest(from,accept){
  if(!FB||!account.user)return;social.busy=true;ui.render();
  if(accept)await acceptRequest(from);else try{await FB.store.deleteDoc(ref('requests',account.user.uid+'_'+from))}catch(e){}
  social.busy=false;social.loaded=false;await refreshFriends();
}
export async function removeFriend(other){
  if(!FB||!account.user)return;const uid=account.user.uid;social.busy=true;ui.render();
  try{for(const c of [ref('profiles',other,'cheers',uid),ref('profiles',uid,'cheers',other)])try{await FB.store.deleteDoc(c)}catch(e){}await FB.store.deleteDoc(ref('links',pairId(uid,other)))}catch(e){social.msg='Couldn’t remove that. Please try again.'}
  social.busy=false;await refreshFriends();
}
export async function cheerFriend(other){
  if(!FB||!account.user||social.cheered[other]===dstr())return;
  try{await FB.store.setDoc(ref('profiles',other,'cheers',account.user.uid),{date:dstr(),name:myName().slice(0,40)});social.cheered[other]=dstr()}catch(e){social.msg='Couldn’t send that cheer. Please try again.'}
  ui.render();
}
// Remove everything friends-related that belongs to this person: used when turning friends off and when deleting the account.
export async function eraseSharing(uid){
  const links=await q(col('links'),'members','array-contains',uid);
  for(const d of links.docs){const o=(d.data().members||[]).find(m=>m!==uid);if(o){try{await FB.store.deleteDoc(ref('profiles',o,'cheers',uid))}catch(e){}}await FB.store.deleteDoc(d.ref)}
  for(const f of ['to','from'])for(const d of (await q(col('requests'),f,'==',uid)).docs)await FB.store.deleteDoc(d.ref);
  for(const d of (await FB.store.getDocs(col('profiles',uid,'cheers'))).docs)await FB.store.deleteDoc(d.ref);
  const me=await FB.store.getDoc(ref('profiles',uid));
  if(me.exists()&&me.data().code){try{await FB.store.deleteDoc(ref('codes',String(me.data().code)))}catch(e){}}
  await FB.store.deleteDoc(ref('profiles',uid));lastPublished='';
}
export async function disableSharing(){
  if(!FB||!account.user)return;social.busy=true;ui.modal=null;ui.render();
  try{await eraseSharing(account.user.uid);Object.assign(social,{on:false,code:'',friends:[],requests:[],cheers:[],cheered:{},msg:'Friends is off, and what you shared has been deleted.'})}
  catch(e){social.msg='Couldn’t finish turning Friends off. Please try again.'}
  social.busy=false;ui.render();
}
// saving the local copy also pushes to the account when someone is signed in, and updates what friends see
onSave(pushCloud);
onSave(()=>{publishProfile()});

