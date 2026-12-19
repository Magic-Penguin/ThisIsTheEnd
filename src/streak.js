// The streak, and rest days. A rest day keeps your streak alive without doing a challenge:
// you get up to 2 in any 7 days, and you can use them on the day itself or to cover days you missed (up to 2 back).
import { S, dstr, save } from './state.js';

export const REST_MAX=2;
const DATE=/^\d{4}-\d\d-\d\d$/;
const plus=(ds,n)=>{const [y,m,d]=ds.split('-').map(Number);return dstr(new Date(y,m-1,d+n))};
const isRest=d=>S.rests.includes(d);

// days after your last challenge and before today that were neither done nor rested
export function missedDays(){
  if(!S.lastDone||!DATE.test(S.lastDone))return S.lastDone?['?']:[];
  const today=dstr(),out=[];
  for(let d=plus(S.lastDone,1),i=0;d<today&&i<400;d=plus(d,1),i++)if(!isRest(d))out.push(d);
  return out;
}
export const streakNow=()=>{
  if(!S.lastDone||!DATE.test(S.lastDone))return 0;
  return S.lastDone===dstr()||missedDays().length===0?S.streak:0;
};
export function bumpStreak(){
  S.rests=S.rests.filter(d=>d!==dstr());   // you did a challenge today, so today's rest day wasn't needed and isn't used up
  if(S.lastDone!==dstr()){S.streak=S.lastDone&&missedDays().length===0?S.streak+1:1;S.lastDone=dstr()}
}

// rest days used in the 7 days up to and including today
export const restsLeft=()=>{const lo=plus(dstr(),-6);return Math.max(0,REST_MAX-S.rests.filter(d=>d>=lo&&d<=dstr()).length)};
export const restingToday=()=>isRest(dstr());
export function takeRest(){
  if(restsLeft()<1||S.lastDone===dstr()||isRest(dstr()))return false;
  S.rests=[dstr(),...S.rests].slice(0,30);save();return true;
}
// Missed 1 or 2 days and have enough rest days left? Then the streak can still be saved.
export function catchUpDays(){
  const miss=missedDays();
  return S.streak>0&&S.lastDone&&miss.length>=1&&miss.length<=2&&miss[0]!=='?'&&restsLeft()>=miss.length?miss:[];
}
export function catchUp(){
  const miss=catchUpDays();if(!miss.length)return 0;
  S.rests=[...miss,...S.rests].slice(0,30);save();return miss.length;
}
export function undoRest(){ if(!restingToday()||S.lastDone===dstr())return false; S.rests=S.rests.filter(d=>d!==dstr());save();return true; }
