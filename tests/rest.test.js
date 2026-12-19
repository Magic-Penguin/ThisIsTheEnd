// Rest days: they keep the streak alive without a challenge, with a fair limit, and without touching anything else.
import { T, ok, click, el } from './harness.js';
import { ui } from '../src/ui.js';
import { REST_MAX, bumpStreak, catchUp, catchUpDays, missedDays, restsLeft, restingToday, streakNow, takeRest } from '../src/streak.js';
import { buildSummary, cleanFriend } from '../src/friends.js';
import { doneToday } from '../src/engine.js';
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return T.dstr(d)};
function setup(lastDoneOffset,streak,rests=[]){const s=T.fresh();s.path='challenger';s.ready=true;s.sets.challenger={a:[1,1,1,1,1],focus:[],pace:1,time:3,done:true};
  s.lastDone=lastDoneOffset===null?null:day(lastDoneOffset);s.streak=streak;s.rests=rests.map(day);T.S=s;return s}

// the streak, with and without rest days
setup(0,5);ok(streakNow()===5,'done today: the streak stands');
setup(-1,5);ok(streakNow()===5,'last done yesterday: the streak stands');
setup(-2,5);ok(streakNow()===0&&missedDays().length===1,'a missed day with no rest day ends the streak');
setup(-2,5,[-1]);ok(streakNow()===5&&missedDays().length===0,'a rest day on the missed day keeps it');
setup(-3,5,[-1,-2]);ok(streakNow()===5,'two rest days in a row keep it');
setup(-3,5,[-1]);ok(streakNow()===0,'one rest day does not cover two missed days');
setup(null,0);ok(streakNow()===0,'no streak yet: nothing to keep');
{setup(-1,5);T.S.lastDone='garbage';ok(streakNow()===0,'a damaged date is treated as no streak');}

// completing a challenge afterwards
setup(-2,5,[-1]);bumpStreak();ok(T.S.streak===6&&T.S.lastDone===day(0),'after a rest day, the next challenge continues the streak (6)');
setup(-2,5);bumpStreak();ok(T.S.streak===1,'without a rest day it starts again at 1');
setup(-1,5);bumpStreak();ok(T.S.streak===6,'normal days still add one');
setup(0,5);bumpStreak();ok(T.S.streak===5,'a second challenge on the same day does not add');

// taking a rest day today
setup(-1,5);ok(restsLeft()===REST_MAX&&takeRest()===true&&restingToday()&&restsLeft()===REST_MAX-1,'you can rest today, and it uses one of your two');
ok(takeRest()===false,'you can\'t rest twice on the same day');
setup(-1,5,[-3,-5]);ok(restsLeft()===0&&takeRest()===false,'with two rest days used in the last week there are none left');
setup(-1,5,[-3,-8]);ok(restsLeft()===1,'rest days older than a week don\'t count against you');
setup(0,5);ok(takeRest()===false,'if you already did a challenge today there is nothing to rest from');
setup(-1,5);takeRest();T.S.today=null;bumpStreak();ok(!T.S.rests.includes(day(0))&&restsLeft()===REST_MAX,'doing a challenge after resting gives the rest day back');
{setup(-1,5);const left=restsLeft();const before=JSON.stringify([T.S.prog,T.S.unlocked,T.S.xp,T.S.history]);const cap=doneToday();takeRest();ok(JSON.stringify([T.S.prog,T.S.unlocked,T.S.xp,T.S.history])===before&&doneToday()===cap&&left===REST_MAX,'resting never changes levels, points, history or the daily limit');}

// saving a streak after missing a day or two
setup(-2,5);ok(catchUpDays().length===1,'missed one day: you are offered a rest day for it');
ok(catchUp()===1&&streakNow()===5&&restsLeft()===REST_MAX-1,'accepting keeps the streak and uses one rest day');
setup(-3,5);ok(catchUpDays().length===2&&catchUp()===2&&streakNow()===5&&restsLeft()===0,'missed two days: both can be covered');
setup(-4,5);ok(catchUpDays().length===0&&catchUp()===0&&streakNow()===0,'missed three days: too long to save, it starts again');
setup(-3,5,[-5]);ok(catchUpDays().length===0,'two missed days but only one rest day left: not offered');
setup(-2,0);ok(catchUpDays().length===0,'nothing to save when there is no streak');
setup(-2,5,[-1]);ok(catchUpDays().length===0,'nothing is offered when nothing was missed');

// saved data is checked
ok(T.norm({rests:[day(-1),day(-1),'junk',5,'2026-13']}).rests.length===1&&T.norm({}).rests.length===0&&T.norm({rests:'x'}).rests.length===0,'saved rest days are checked, de-duplicated and default to none');

// friends: only the date, and a resting friend keeps their streak
const sum=buildSummary({history:[],streak:4,name:'Ana',rests:[day(-2),day(0)]});
ok(sum.restDate===day(0)&&Object.keys(sum).includes('restDate'),'friends learn the latest rest date');
ok(cleanFriend('u',{name:'A',streak:6,week:2,doneDate:day(-3),restDate:day(-1)}).streak===6,'a friend who rested yesterday keeps their streak on your screen');
ok(cleanFriend('u',{name:'A',streak:6,week:2,doneDate:day(-3),restDate:'bad'}).streak===0,'a bad rest date is ignored');
ok(cleanFriend('u',{name:'A',streak:6,week:2,doneDate:day(-1),restDate:day(0)}).restingToday===true&&cleanFriend('u',{name:'A',streak:6,week:2,doneDate:day(0),restDate:day(0)}).restingToday===false,'a friend shows as resting only if they haven\'t done a challenge today');

// the screens, on both paths
for(const path of ['challenger','explorer']){
  setup(-1,5);T.S.path=path;T.S.sets[path]={a:[1,1,1,1,1],focus:[],pace:1,time:3,done:true};ui.view='today';T.S.today=null;
  el.innerHTML=T.V.today();
  ok(el.innerHTML.includes('Rest today')&&el.innerHTML.includes('keeps your 5-day streak')&&el.innerHTML.includes('2 left this week'),path+': Today offers a rest day');
  click({act:'rest'});
  ok(el.innerHTML.includes('Resting today')&&!el.innerHTML.includes('data-act="rest"')&&el.innerHTML.includes('5-day streak'),path+': resting shows your streak is safe');
  setup(-2,5);T.S.path=path;T.S.sets[path]={a:[1,1,1,1,1],focus:[],pace:1,time:3,done:true};T.S.today=null;
  el.innerHTML=T.V.today();
  ok(el.innerHTML.includes('You missed a day')&&el.innerHTML.includes('Keep my streak'),path+': after a missed day Today offers to save the streak');
  click({act:'catchup'});
  ok(!el.innerHTML.includes('Keep my streak')&&streakNow()===5,path+': accepting saves it');
  setup(0,0);T.S.path=path;T.S.sets[path]={a:[1,1,1,1,1],focus:[],pace:1,time:3,done:true};T.S.today=null;
  el.innerHTML=T.V.today();ok(!el.innerHTML.includes('data-act="rest"'),path+': no rest button when there is no streak to protect');
}
ui.view='profile';
