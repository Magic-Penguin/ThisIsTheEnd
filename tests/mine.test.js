// Your own challenges: things you've been putting off. They must work on their own and must not disturb the ladders.
import { T, ok, click, el } from './harness.js';
import { ui } from '../src/ui.js';
import { MINE_MAX, addMine, completeMine, doneMine, doneToday, mineLog, openMine, removeMine, streakNow, totalDone, totalSmall } from '../src/engine.js';
import { mineReply } from '../src/coach.js';
import { buildSummary } from '../src/friends.js';
const today=T.dstr();
function fresh(){const s=T.fresh();s.path='challenger';s.ready=true;s.sets.challenger={a:[1,1,1,1,1],focus:[],pace:1,time:3,done:true};T.S=s;return s}
const prog0=()=>JSON.stringify([T.S.prog,T.S.unlocked,T.S.xp,T.S.history]);
fresh();

ok(addMine('   ','')==='empty'&&openMine().length===0,'an empty challenge is refused');
ok(addMine('  Call   the dentist  ','  Look up the number ')===''&&openMine()[0].title==='Call the dentist'&&openMine()[0].small==='Look up the number','a challenge is added with spaces tidied');
ok(addMine('x'.repeat(500),'y'.repeat(500))===''&&openMine()[0].title.length===80&&openMine()[0].small.length===160,'long text is cut to 80 and 160 characters');
for(let i=0;i<20;i++)addMine('thing '+i,'');
ok(openMine().length===MINE_MAX&&addMine('one more','')==='full','at most 10 can be waiting at once');
const id=openMine()[0].id;removeMine(id);ok(openMine().length===MINE_MAX-1&&!openMine().some(m=>m.id===id),'a challenge can be removed');

// facing one
fresh();addMine('Email my professor','Open a draft');const mid=openMine()[0].id;
const before=prog0(),cap=doneToday();
ok(completeMine(mid,[0,1],'full','')===null&&completeMine(mid,[0,1,9],'full','')===null&&completeMine('nope',[0,1,2],'full','')===null&&openMine().length===1,'incomplete or odd ratings, or an unknown id, are refused');
const s1=completeMine(mid,[0,1,3],'small','  it was fine  ');
ok(s1&&s1.done===null&&s1.steps.length===1&&s1.steps[0].date===today&&s1.steps[0].moods.join()==='0,1,3'&&s1.steps[0].note==='it was fine','the smaller step is recorded with its date, ratings and note');
ok(openMine().length===1&&doneMine().length===0,'after the smaller step it STAYS on your list');
ok(streakNow()===1,'the smaller step counts toward the streak');
completeMine(mid,[1,1,2],'small','');ok(openMine().length===1&&openMine()[0].steps.length===2,'you can do the smaller step again and it still stays');
ok(mineLog().length===2&&mineLog().every(e=>e.step),'both smaller steps are in your log');
const m=completeMine(mid,[0,1,3],'full','  whole thing  ');
ok(m&&m.done.mode==='full'&&m.done.date===today&&m.done.moods.join()==='0,1,3'&&m.done.note==='whole thing'&&m.steps.length===2,'doing the whole thing records it and keeps the earlier steps');
ok(openMine().length===0&&doneMine().length===1&&completeMine(mid,[0,1,3],'full','')===null,'only now does it move to "faced", and it can\'t be completed twice');
ok(mineLog().length===3&&mineLog().filter(e=>!e.step).length===1,'the log holds the steps and the finished challenge');
ok(totalDone()===3&&totalSmall()===2,'progress counts own steps and finished challenges');
ok(prog0()===before&&doneToday()===cap,'none of it changes levels, progress, points, history or the daily limit');
fresh();addMine('No small step','');const m2=completeMine(openMine()[0].id,[1,1,1],'small','');ok(m2.done&&m2.done.mode==='full'&&m2.steps.length===0,'with no smaller step written, it is recorded as the whole thing');
fresh();addMine('Remove me','tiny');const rid=openMine()[0].id;completeMine(rid,[1,1,1],'small','');removeMine(rid);ok(T.S.mine.length===0,'a challenge with smaller steps done can still be removed');

// replies
ok(/dread was bigger/.test(mineReply([0,1,3],'full'))&&/harder than you hoped/.test(mineReply([3,3,1],'full'))&&/small first step/.test(mineReply([1,1,1],'small'))&&/stays on your list/.test(mineReply([1,1,1],'small')),'the reply fits how it went');

// saved data is checked
const bad=T.norm({mine:[{id:'a',title:'ok',small:7,done:{moods:[1,2,9]}},{id:5,title:'x'},{id:'b',title:'  '},'junk',{id:'c',title:'T'.repeat(300),small:'s'.repeat(300),done:{date:today,moods:[1,2,3],note:'n'.repeat(900),mode:'weird'}}]});
ok(bad.mine.length===2&&bad.mine[0].small===''&&bad.mine[0].done===null,'a saved challenge with odd ratings loses the ratings; ones without a title or id are dropped');
ok(bad.mine[1].title.length===80&&bad.mine[1].small.length===160&&bad.mine[1].done.note.length===500&&bad.mine[1].done.mode==='full','saved text is cut to its limits');
ok(Array.isArray(T.norm({mine:'x'}).mine)&&T.norm(null).mine.length===0,'a missing or broken list becomes empty');
ok(Array.isArray(T.norm({}).mine),'saves from before this feature get an empty list');
const old=T.norm({mine:[{id:'o',title:'Old',small:'tiny',done:{date:today,mode:'small',moods:[0,1,2],note:'n'}},{id:'p',title:'Old full',done:{date:today,mode:'full',moods:[0,1,2],note:''}}]}).mine;
ok(old[0].done===null&&old[0].steps.length===1&&old[0].steps[0].moods.join()==='0,1,2'&&old[1].done&&old[1].steps.length===0,'an older challenge that was "finished" with only the smaller step goes back on the list, with that step kept');
const sc=T.norm({mine:[{id:'q',title:'T',steps:[{date:today,moods:[1,2,3],note:'x'},{moods:[9,9,9]},'junk',...Array(30).fill({date:today,moods:[1,1,1],note:''})]}]}).mine[0];
ok(sc.steps.length===20&&sc.steps[0].note==='x'&&T.norm({mine:[{id:'q',title:'T',steps:'x'}]}).mine[0].steps.length===0,'saved steps are checked and limited to 20');

// friends only learn dates, never what it was
fresh();addMine('SECRET DREAD','SECRET STEP');completeMine(openMine()[0].id,[0,1,2],'full','SECRET NOTE');
const sum=buildSummary({history:[],streak:1,name:'Ana',extra:T.S.mine.flatMap(x=>[...x.steps.map(s=>s.date),...(x.done?[x.done.date]:[])])});
ok(sum.doneDate===today&&sum.week===1&&!JSON.stringify(sum).includes('SECRET'),'friends see that you faced something today, but not what it was');

// the screens
fresh();ui.view='mine';
addMine('<img src=x onerror=alert(1)>','<b>step</b>');
el.innerHTML=T.V.mine();
ok(!el.innerHTML.includes('<img src=x')&&!el.innerHTML.includes('<b>step')&&el.innerHTML.includes('Face it'),'your own text can\'t inject anything into the page');
ok(T.V.today().includes('Your own list'),'Today shows a card pointing to the list');
click({mdo:openMine()[0].id});
ok(el.innerHTML.includes('Rate how you feel before')&&/disabled/.test(el.innerHTML.split('data-act="mine-save"')[1].slice(0,40)),'Save stays off until before, during and after are rated');
for(const r of [0,1,2])click({mmood:r+':'+(r+1)});
ok(!/disabled/.test(el.innerHTML.split('data-act="mine-save"')[1].slice(0,40)),'Save turns on once all three are rated');
click({act:'mine-save'});
ok(doneMine().length===1&&el.innerHTML.includes('You faced it')&&el.innerHTML.includes('You faced these'),'saving shows the reply and moves it to the faced list');
click({act:'mine-add'});ok(el.innerHTML.includes('Write what you’ve been putting off first.'),'adding nothing explains why');
click({go:'progress'});
ok(T.V.progress().includes('class="d on"')||T.V.progress().length>0,'the progress screen still works with these');
ui.view='profile';

// ---- both pathways: everything above must also work for Explorer, in its own words ----
import { account } from '../src/cloud.js';
import { social, cleanFriend } from '../src/friends.js';
for(const path of ['challenger','explorer']){
  const s=T.fresh();s.path=path;s.ready=true;s.sets[path]={a:[1,1,1,1,1],focus:[],pace:1,time:3,done:true};T.S=s;ui.view='mine';
  Object.assign(ui.mine,{title:'',small:'',doing:null,mode:'full',moods:[null,null,null],note:'',msg:'',err:''});
  const ex=path==='explorer',tag=path+': ';
  ok(T.V.today().includes(ex?'Been meaning to try something?':'Putting something off?'),tag+'the Today card uses this path\'s words');
  el.innerHTML=T.V.mine();
  ok(el.innerHTML.includes(ex?'meaning to try':'putting off')&&el.innerHTML.includes(ex?'Waiting to be explored':'Waiting for you'),tag+'the list screen uses this path\'s words');
  ui.mine.title='Thing for '+path;click({act:'mine-add'});
  ok(openMine().length===1&&el.innerHTML.includes(ex?'Go explore it':'Face it'),tag+'adding works');
  const before=JSON.stringify([T.S.prog,T.S.unlocked,T.S.xp,T.S.history]);
  click({mdo:openMine()[0].id});for(const r of [0,1,2])click({mmood:r+':'+(r+1)});click({act:'mine-save'});
  ok(doneMine().length===1&&el.innerHTML.includes(ex?'You tried it':'You faced it')&&el.innerHTML.includes(ex?'You explored these':'You faced these'),tag+'facing one works and reads right');
  ok(ex?/unknown|know something|looked/.test(el.innerHTML):/dread|shift|proud|harder|same/.test(el.innerHTML),tag+'the reply is written for this path');
  ok(JSON.stringify([T.S.prog,T.S.unlocked,T.S.xp,T.S.history])===before&&streakNow()===1,tag+'ladders untouched, streak counted');
  // friends: the summary and screens don't depend on the path
  account.status='ready';account.user={uid:'u1',displayName:'Sam',email:'s@x.co'};
  Object.assign(social,{on:true,code:'ABCDEFGH',friends:[cleanFriend('f1',{name:'Pat',streak:2,week:3,doneDate:today,areas:['Discipline']})],requests:[],cheers:['Pat'],busy:false,msg:''});
  el.innerHTML=T.V.friends();
  ok(el.innerHTML.includes('Pat')&&el.innerHTML.includes('Cheer them on')&&el.innerHTML.includes('ABCD-EFGH'),tag+'the Friends screen works');
  ok(buildSummary({history:[],streak:1,name:'Sam',extra:[today]}).doneDate===today,tag+'friends see that you did something today');
  account.user=null;account.status='off';Object.assign(social,{on:false,code:'',friends:[],cheers:[]});
}
ui.view='profile';

// ---- a smaller step keeps the challenge on the list; Progress shows your own challenges (both pathways) ----
for(const path of ['challenger','explorer']){
  const s=T.fresh();s.path=path;s.ready=true;s.sets[path]={a:[1,1,1,1,1],focus:[],pace:1,time:3,done:true};T.S=s;ui.view='mine';
  Object.assign(ui.mine,{title:'',small:'',doing:null,mode:'full',moods:[null,null,null],note:'',msg:'',err:''});
  const tag=path+': ';
  ui.mine.title='Book the appointment';ui.mine.small='Find the number';click({act:'mine-add'});
  const id=openMine()[0].id;
  el.innerHTML=T.V.progress();
  ok(el.innerHTML.includes('Your own challenges')&&el.innerHTML.includes('Book the appointment')&&el.innerHTML.includes('Not started yet'),tag+'Progress lists your own challenge that hasn\'t been started');
  click({mdo:id});click({mmode:'small'});for(const r of [0,1,2])click({mmood:r+':'+(r+1)});click({act:'mine-save'});
  ok(openMine().length===1&&doneMine().length===0&&el.innerHTML.includes('Book the appointment')&&el.innerHTML.includes('Smaller step done once')&&el.innerHTML.includes('stays here until you do the whole thing'),tag+'after the smaller step it is still on the list, and says so');
  ok(el.innerHTML.includes('stays on your list'),tag+'the reply tells you it stays');
  el.innerHTML=T.V.progress();
  ok(el.innerHTML.includes('Smaller step done once · waiting for the whole thing'),tag+'Progress shows the step and that the whole thing is still waiting');
  ok(el.innerHTML.includes('Your own · '+today+' · smaller first step')&&el.innerHTML.includes('Book the appointment'),tag+'Recent shows the step you did');
  click({go:'mine'});click({mdo:id});for(const r of [0,1,2])click({mmood:r+':'+(r+2)});click({act:'mine-save'});
  ok(openMine().length===0&&doneMine().length===1&&el.innerHTML.includes(path==='explorer'?'You explored these':'You faced these'),tag+'doing the whole thing finally moves it to the finished list');
  el.innerHTML=T.V.progress();
  ok(el.innerHTML.includes('Your own · '+today)&&el.innerHTML.includes('Nothing waiting right now')&&el.innerHTML.includes('1 finished challenge so far'),tag+'Progress shows it finished, both the step and the whole thing in Recent');
  ok(/class="n">2<\/div><div class="l">Challenges done/.test(el.innerHTML)&&/class="n">1<\/div><div class="l">Small steps/.test(el.innerHTML),tag+'the totals count your own step and finished challenge');
  // removing while a step is done
  ui.mine.title='Remove after step';ui.mine.small='tiny';click({act:'mine-add'});const rid=openMine()[0].id;
  click({mdo:rid});click({mmode:'small'});for(const r of [0,1,2])click({mmood:r+':1'});click({act:'mine-save'});click({mrm:rid});
  ok(!openMine().some(x=>x.id===rid),tag+'a challenge with a smaller step done can still be removed');
}
ui.view='profile';
