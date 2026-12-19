// Friends: what is shared, how people connect, and what happens to the data when it's turned off. Uses a pretend database.
import { T, ok, click, el } from './harness.js';
import { account, setFB, addFriend, answerRequest, cheerFriend, disableSharing, enableSharing, eraseSharing, refreshFriends, removeFriend, newCode } from '../src/cloud.js';
import { ui } from '../src/ui.js';
import { SHARED, buildSummary, cleanFriend, makeCode, normCode, pairId, parseInvite, social, weekCount } from '../src/friends.js';
const today=T.dstr(),ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return T.dstr(d)};
const hist=(date,pillar='social')=>({id:'s1',pillar,mode:'full',title:'SECRET TITLE',date,xp:2,moods:[1,1,2],note:'SECRET DIARY'});

// ---- what a friend can see ----
const mine=buildSummary({history:[hist(today),hist(ago(2),'discipline'),hist(ago(9),'open')],streak:4,name:'  Ana  '});
ok(JSON.stringify(Object.keys(mine).sort())===JSON.stringify([...SHARED].sort()),'the shared summary has exactly these fields: '+SHARED.join(', '));
ok(!JSON.stringify(mine).includes('SECRET'),'no note or challenge text is ever in what is shared');
ok(mine.name==='Ana'&&mine.streak===4&&mine.week===2&&mine.doneDate===today,'summary: name trimmed, streak, 2 this week (the one 9 days ago is left out), done today');
ok(mine.areas.join()==='Social confidence,Discipline'||mine.areas.length===2,'summary: only areas used in the last 7 days');
ok(weekCount([hist(ago(6)),hist(ago(7))])===1,'a week is today and the 6 days before');
ok(buildSummary({history:[],streak:-5,name:''}).name==='Someone'&&buildSummary({history:[],streak:1e9,name:'x'}).streak===9999,'odd names and streaks are tidied');
// ---- codes ----
const c=makeCode();ok(/^[A-HJ-NP-Z2-9]{8}$/.test(c),'invite codes are 8 characters with no look-alikes');
ok(normCode('abcd-efgh')==='ABCDEFGH'&&normCode('ABCD-EFG')===''&&normCode('ABCD-EF0H')===''&&normCode(null)==='','codes are cleaned up; wrong ones are refused');
ok(parseInvite('https://x.github.io/DUFF/?invite=abcd-efgh')==='ABCDEFGH'&&parseInvite('abcdefgh')==='ABCDEFGH'&&parseInvite('<script>')==='','invite links and typed codes are both understood');
ok(pairId('b','a')===pairId('a','b'),'a friendship has the same id from either side');
// ---- what comes back from other people is checked ----
const bad=cleanFriend('u2',{name:'<b>'+'x'.repeat(500),streak:'lots',week:9999,doneDate:'yesterday',areas:['Social confidence','<img>','x']});
ok(bad.name.length<=40&&bad.streak===0&&bad.week===70&&!bad.doneToday&&bad.areas.join()==='Social confidence','a friend\'s data is clamped and unknown values dropped');
ok(cleanFriend('u',{name:'A',streak:9,week:3,doneDate:ago(5)}).streak===0,'a streak that ended days ago is shown as 0');
ok(cleanFriend('u',{name:'A',streak:9,week:3,doneDate:ago(1)}).streak===9,'a streak from yesterday is still alive');
ok(cleanFriend('u',null).name==='A friend','missing friend data does not break anything');

// ---- the whole flow, with two people and a pretend database ----
function fakeStore(){
  const data=new Map(),snap=(p,v)=>({id:p.split('/').pop(),ref:{path:p},exists:()=>v!==undefined,data:()=>structuredClone(v)});
  const kids=c=>[...data.keys()].filter(k=>k.startsWith(c+'/')&&!k.slice(c.length+1).includes('/'));
  const get=(c,f)=>kids(c).filter(k=>!f||(f.op==='=='?data.get(k)[f.f]===f.v:data.get(k)[f.f].includes(f.v))).map(k=>snap(k,data.get(k)));
  return{data,store:{
    doc:(db,...p)=>({path:p.join('/')}),collection:(db,...p)=>({col:p.join('/')}),where:(f,op,v)=>({f,op,v}),query:(c,w)=>({...c,w}),
    getDoc:async r=>snap(r.path,data.get(r.path)),setDoc:async(r,v)=>{data.set(r.path,structuredClone(v))},deleteDoc:async r=>{data.delete(r.path)},
    getDocs:async q=>({docs:get(q.col,q.w)})},db:{}};
}
ui.view='profile';ui.modal=null;
const fs=fakeStore();setFB({store:fs.store,db:fs.db});
const reset=()=>Object.assign(social,{on:false,code:'',friends:[],requests:[],cheers:[],cheered:{},input:'',msg:'',busy:false,loaded:false});
const as=(u,history,streak)=>{reset();account.status='ready';account.user=u;const s=T.fresh();s.path='challenger';s.ready=true;s.history=history;s.streak=streak;s.lastDone=history.length?history[0].date:null;s.sets.challenger={a:[1,1,1,1,1],focus:[],pace:1,time:3,done:true};T.S=s};
const ana={uid:'ana1',displayName:'Ana',email:'ana@x.co'},ben={uid:'ben2',displayName:'Ben',email:'ben@x.co'};
const docsFor=uid=>[...fs.data.keys()].filter(k=>k.includes(uid)||JSON.stringify(fs.data.get(k)).includes(uid));

as(ana,[hist(today)],3);await refreshFriends();
ok(social.on===false&&fs.data.size===0,'nothing is shared until Friends is turned on');
await enableSharing();const anaCode=social.code;
ok(social.on&&/^[A-Z2-9]{8}$/.test(anaCode)&&fs.data.get('codes/'+anaCode).uid==='ana1'&&fs.data.get('profiles/ana1').code===anaCode,'turning on makes a code and publishes a profile');
ok(!JSON.stringify([...fs.data.values()]).includes('SECRET')&&!JSON.stringify([...fs.data.values()]).includes('ana@x.co'),'the database holds no notes, titles or email addresses');
as(ben,[hist(ago(1))],2);await enableSharing();
await addFriend('zzzzzzzz');ok(/doesn’t look right|No one/.test(social.msg),'a wrong code gets a clear message');
await addFriend('ABCDEFGH');ok(/No one has that code/.test(social.msg),'a code nobody has is reported');
await addFriend(social.code);ok(/your own code/.test(social.msg),'your own code is refused');
await addFriend(anaCode.toLowerCase().slice(0,4)+'-'+anaCode.slice(4));
ok(/Request sent to Ana/.test(social.msg)&&fs.data.has('requests/ana1_ben2'),'entering a friend\'s code sends a request (it is not a friendship yet)');
ok(!fs.data.has('links/'+pairId('ana1','ben2')),'nothing is visible to each other before it is accepted');
as(ana,[hist(today)],3);social.on=true;social.code=anaCode;await refreshFriends();
ok(social.requests.length===1&&social.requests[0].name==='Ben'&&social.requests[0].from==='ben2','Ana sees Ben\'s request');
await answerRequest('ben2',true);
ok(social.friends.length===1&&social.friends[0].name==='Ben'&&social.friends[0].streak===2&&!social.friends[0].doneToday&&social.requests.length===0,'after accepting: Ben shows with his streak, not done today, and the request is gone');
as(ben,[hist(ago(1))],2);social.on=true;social.code=(fs.data.get('profiles/ben2')||{}).code;await refreshFriends();
ok(social.friends.length===1&&social.friends[0].name==='Ana'&&social.friends[0].doneToday,'Ben sees Ana as done today');
await cheerFriend('ana1');await cheerFriend('ana1');
ok(fs.data.get('profiles/ana1/cheers/ben2').date===today&&social.cheered.ana1===today,'Ben can cheer a friend who is done today');
as(ana,[hist(today)],3);social.on=true;social.code=anaCode;await refreshFriends();
ok(social.cheers.join()==='Ben','Ana sees that Ben cheered her today');
// the screens
account.status='ready';reset();account.user=ana;social.on=true;social.code=anaCode;social.friends=[cleanFriend('x9',{name:'<img src=x onerror=alert(1)>',streak:3,week:2,doneDate:today,areas:['Discipline']})];
el.innerHTML=T.V.friends();
ok(el.innerHTML.includes('Your invite code')&&el.innerHTML.includes(anaCode.slice(0,4)+'-'+anaCode.slice(4)),'the Friends screen shows your invite code');
ok(!el.innerHTML.includes('<img src=x'),'a friend\'s name can\'t inject anything into the page');
ok(el.innerHTML.includes('Cheer them on')&&el.innerHTML.includes('Done today'),'a friend who is done today can be cheered');
social.on=false;social.friends=[];el.innerHTML=T.V.friends();
ok(el.innerHTML.includes('Turn on Friends')&&el.innerHTML.includes('never see your reflections')||el.innerHTML.includes('They never see'),'before turning on, the screen says exactly what friends can and cannot see');
account.user=null;el.innerHTML=T.V.friends();ok(el.innerHTML.includes('Create account or sign in'),'signed out, the Friends screen asks you to sign in');account.user=ana;
// removing, turning off, deleting
await removeFriend('ben2');
ok(!fs.data.has('links/'+pairId('ana1','ben2'))&&!fs.data.has('profiles/ana1/cheers/ben2'),'removing a friend ends the link on both sides and removes that cheer');
social.on=true;await newCode();
ok(social.code!==anaCode&&!fs.data.has('codes/'+anaCode)&&fs.data.get('profiles/ana1').code===social.code,'a new code replaces the old one, and the old one stops working');
await answerRequest('nobody',false);
await disableSharing();
ok(!social.on&&docsFor('ana1').filter(k=>!k.includes('ben2')).length===0,'turning Friends off deletes the profile and the code');
ok(docsFor('ana1').length===0,'nothing that mentions Ana is left in the database');
account.user=null;account.status='off';setFB(null);reset();
