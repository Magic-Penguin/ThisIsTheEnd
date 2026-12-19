// A long, random run of real taps over many simulated days, on both paths.
// After every tap the saved data must still be valid, no screen may crash, and the rules must hold.
import { T, ok, click, el, rnd } from './harness.js';
import { ui } from '../src/ui.js';
import { settings } from './harness.js';
const RealDate=Date;let off=0;
globalThis.Date=class extends RealDate{constructor(...a){if(a.length)super(...a);else{super();this.setDate(this.getDate()+off)}}static now(){return RealDate.now()+off*864e5}};
const pickOne=a=>a[Math.floor(rnd()*a.length)];
const views=['today','progress','mine','friends','profile'];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

for(const path of ['challenger','explorer']){
  const s=T.fresh();s.path=path;s.ready=true;s.sets[path]={a:[1,2,1,2,1],focus:[0,3],pace:pickOne([0,1,2]),time:3,done:true};T.S=s;ui.undo=null;ui.view='today';off=0;el.innerHTML=T.V.today();
  let crashes=0,invalid=0,capBreaks=0,streakBad=0,steps=0,lastErr='';
  const acts=[
    ()=>click({act:'commit'}),()=>click({act:'swap'}),()=>click({act:'undo'}),()=>click({act:'rest'}),()=>click({act:'unrest'}),()=>click({act:'catchup'}),
    ()=>click({pre:String(Math.floor(rnd()*5))}),()=>click({act:'bonus'}),()=>click({mode:pickOne(['full','small'])}),()=>click({act:'upgrade'}),
    ()=>{if(T.S.today&&T.S.today.committed&&!T.S.today.done){click({act:'reflect'});for(let r=0;r<3;r++)if(ui.reflect.moods[r]==null)click({mood:r+':'+Math.floor(rnd()*5)});click({act:'done'});click({go:'today'})}},
    ()=>{if(T.S.today)click({fav:T.S.today.id})},()=>{if(T.S.favs.length)click({again:pickOne(T.S.favs)})},
    ()=>click({go:pickOne(views)}),()=>{off++},()=>{off+=Math.floor(rnd()*4)},
    ()=>{click({go:'mine'});ui.mine.title='Thing '+steps;click({act:'mine-add'})},
    ()=>{const m=T.S.mine.find(x=>!x.done);if(m){click({mdo:m.id});['0:1','1:2','2:3'].forEach(x=>click({mmood:x}));click({act:'mine-save'})}},
    ()=>click({set:'dailyLimit:'+pickOne([1,2,3])}),
  ];
  for(let i=0;i<1500;i++){
    steps=i;
    try{pickOne(acts)();el.innerHTML=T.V[ui.view]?T.V[ui.view]():''}catch(e){crashes++;lastErr=e.message+' @'+ui.view}
    // rules that must always hold
    const snap=JSON.parse(JSON.stringify(T.S));
    if(!same(T.norm(snap),snap)&&!(()=>{const n=T.norm(snap);return same({...n,savedAt:0},{...snap,savedAt:0})})())invalid++;
    const done=new Set(T.S.history.filter(h=>h.date===T.dstr()).map(h=>h.id)).size;
    if(done>3)capBreaks++;
    if(T.S.streak<0||!Number.isInteger(T.S.streak)||T.S.history.length>100||T.S.rests.length>30||T.S.favs.length>30||T.S.mine.length>30)streakBad++;
  }
  ok(crashes===0,path+': 1500 random taps over '+off+' days: no screen crashed '+lastErr);
  ok(invalid===0,path+': the saved data stayed valid after every tap ('+invalid+' bad)');
  ok(capBreaks===0,path+': the daily limit was never exceeded');
  ok(streakBad===0,path+': streak, history, rest days, saved and own lists stayed within their limits');
  ok(T.S.history.length>3,path+': the run actually completed challenges ('+T.S.history.length+')');
}
globalThis.Date=RealDate;ui.undo=null;ui.view='profile';settings.resetSettings&&settings.resetSettings();
