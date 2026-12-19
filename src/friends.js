// Friends: what is shared with friends, invite codes, and checking what comes back from other people. No page and no network.
import { PNAME } from './data.js';
import { dstr, yest } from './state.js';

// What the Friends screen is showing right now (filled in by cloud.js, read by views.js)
export const social={on:false,code:'',friends:[],requests:[],cheers:[],cheered:{},input:'',msg:'',busy:false,loaded:false,invited:false,target:null};

// ---------- invite codes: 8 letters and numbers, no look-alikes (no 0/O or 1/I) ----------
const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function makeCode(rand=Math.random){let c='';for(let i=0;i<8;i++)c+=ALPHA[Math.floor(rand()*ALPHA.length)];return c}
export function normCode(s){const c=String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return c.length===8&&[...c].every(ch=>ALPHA.includes(ch))?c:''}
export const showCode=c=>c?c.slice(0,4)+'-'+c.slice(4):'';
export const inviteLink=(code,base)=>base+'?invite='+code;
// accepts a whole invite link, or just the code, typed with or without a dash
export function parseInvite(text){const t=String(text||'');const m=t.match(/[?&]invite=([A-Za-z0-9-]+)/);return normCode(m?m[1]:t)}
// the same two people always get the same id, whoever is first
export const pairId=(a,b)=>a<b?a+'_'+b:b+'_'+a;

// ---------- what a friend can see about you ----------
// Only these five things. Never notes, feelings, challenge titles or your email.
const DATE=/^\d{4}-\d\d-\d\d$/;
export const SHARED=['name','streak','week','doneDate','restDate','areas'];
export function weekCount(history,now=new Date(),extra=[]){
  const days=new Set();for(let i=0;i<7;i++){const d=new Date(now);d.setDate(d.getDate()-i);days.add(dstr(d))}
  return history.filter(h=>days.has(h.date)).length+extra.filter(d=>days.has(d)).length}
// 'extra' = the dates you faced one of your own challenges (only the dates, never what they were)
export function buildSummary({history,streak,name,extra=[],rests=[]},now=new Date()){
  const days=new Set();for(let i=0;i<7;i++){const d=new Date(now);d.setDate(d.getDate()-i);days.add(dstr(d))}
  const areas=[];for(const h of history)if(days.has(h.date)&&PNAME[h.pillar]&&!areas.includes(PNAME[h.pillar]))areas.push(PNAME[h.pillar]);
  return{name:String(name||'').trim().slice(0,40)||'Someone',streak:Math.max(0,Math.min(9999,Math.floor(streak)||0)),week:Math.min(70,weekCount(history,now,extra)),
    restDate:[...rests].filter(d=>typeof d==='string'&&DATE.test(d)).sort().pop()||'',
    doneDate:[history.length&&typeof history[0].date==='string'?history[0].date:'',...extra].filter(d=>typeof d==='string').sort().pop()||'',areas:areas.slice(0,5)}}

// Anything that arrives from another person is checked before it is used.
export function cleanFriend(uid,d){
  d=d&&typeof d==='object'?d:{};
  const doneDate=typeof d.doneDate==='string'&&DATE.test(d.doneDate)?d.doneDate:'';
  const restDate=typeof d.restDate==='string'&&DATE.test(d.restDate)?d.restDate:'';
  const today=dstr(),latest=doneDate>restDate?doneDate:restDate,live=latest===today||latest===yest();   // a streak that isn't from today or yesterday has ended
  const n=(v,max)=>Number.isInteger(v)?Math.max(0,Math.min(max,v)):0;
  const names=Object.values(PNAME);
  return{uid,name:typeof d.name==='string'&&d.name.trim()?d.name.trim().slice(0,40):'A friend',
    streak:live?n(d.streak,9999):0,week:n(d.week,70),doneToday:doneDate===today,restingToday:restDate===today&&doneDate!==today,
    areas:Array.isArray(d.areas)?d.areas.filter(a=>names.includes(a)).slice(0,5):[]}}
export const cleanRequest=(id,d)=>d&&typeof d==='object'&&typeof d.from==='string'?{id,from:d.from,name:typeof d.name==='string'&&d.name.trim()?d.name.trim().slice(0,40):'Someone'}:null;
