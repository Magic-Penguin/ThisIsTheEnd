// Accessibility: every screen is checked for the basics a screen reader or keyboard user relies on,
// and the display options (text size, contrast) are validated, saved and applied.
import { T, ok, click, el, css, bodyClasses, settings } from './harness.js';
import { ui } from '../src/ui.js';
const { settings:S, setSetting, validate, resetSettings } = settings;
resetSettings();

const mk=path=>{const s=T.fresh();s.path=path;s.ready=true;s.sets[path]={a:[1,1,1,1,1],focus:[0],pace:1,time:3,done:true};T.S=s};
const names=html=>{ // every button's accessible name: its aria-label, or its visible text
  const bad=[];for(const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)){
    const label=(m[1].match(/aria-label="([^"]*)"/)||[])[1];
    const text=m[2].replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,'').replace(/&[a-z]+;/g,'x').trim();
    if(!(label&&label.trim())&&!text)bad.push(m[0].slice(0,80));}
  return bad};
const fields=html=>{const bad=[];for(const m of html.matchAll(/<(input|textarea)\b([^>]*)>/g)){
  const a=m[2],id=(a.match(/\bid="([^"]*)"/)||[])[1];
  if(/type="hidden"/.test(a))continue;
  const wrapped=[...html.matchAll(/<label\b[^>]*>[\s\S]*?<\/label>/g)].some(l=>l[0].includes(m[0]));
  if(!/aria-label="[^"]+"|aria-labelledby="/.test(a)&&!wrapped&&!(id&&new RegExp('<label[^>]*for="'+id+'"').test(html)))bad.push(m[0].slice(0,80))}return bad};
const pictures=html=>[...html.matchAll(/<svg\b([^>]*)>/g)].filter(m=>!/aria-hidden="true"|role="img"/.test(m[1])).length+[...html.matchAll(/<img\b([^>]*)>/g)].filter(m=>!/\balt="/.test(m[1])).length;

for(const path of ['challenger','explorer']){
  mk(path);ui.view='today';T.S.today=null;
  const views=['welcome','assess','focus','today','progress','mine','friends','profile'];
  for(const v of views){ui.view=v;let h;try{h=T.V[v]()}catch(e){h='';ok(false,path+' '+v+' renders: '+e.message)}
    ok(/<h1|<h2/.test(h),path+' '+v+': has a heading to announce');
    const nb=names(h);ok(nb.length===0,path+' '+v+': every button has a name'+(nb.length?' (missing: '+nb[0]+')':''));
    const nf=fields(h);ok(nf.length===0,path+' '+v+': every text field has a label'+(nf.length?' (missing: '+nf[0]+')':''));
    ok(pictures(h)===0,path+' '+v+': icons are hidden from screen readers and images have alt text');
    if(/class="tabs"/.test(h))ok(/aria-current="page"/.test(h)&&/<nav class="tabs" aria-label=/.test(h),path+' '+v+': the tab bar names itself and marks the current tab');
  }
  // the challenge flow: reflect and result screens
  ui.view='today';T.S.today=null;el.innerHTML=T.V.today();click({act:'commit'});click({act:'reflect'});
  let h=T.V.reflect();ok(names(h).length===0&&fields(h).length===0&&/role="radiogroup"/.test(h),path+' reflect: buttons and rating groups are labelled');
  ['0:2','1:2','2:3'].forEach(m=>click({mood:m}));click({act:'done'});
  h=T.V.result();ok(names(h).length===0&&pictures(h)===0,path+' result: buttons are named');
  // dialogs
  ui.view='profile';click({act:'reset'});ok(/role="dialog"[^>]*aria-modal="true"[^>]*aria-labelledby/.test(ui.modal||''),path+': dialogs are marked as dialogs and named');
  const had=!!ui.modal;document.onkeydown&&document.onkeydown({key:'Escape'});ok(had&&ui.modal===null,path+': Escape closes a dialog');
}

// display options: checked, saved, applied
ok(S.textSize==='normal'&&S.contrast==='normal','defaults: standard text and standard contrast');
ok(setSetting('textSize','xl')&&!setSetting('textSize','huge')&&S.textSize==='xl','a largest text size exists and unknown sizes are refused');
ok(setSetting('contrast','high')&&!setSetting('contrast','max')&&S.contrast==='high','higher contrast can be chosen; unknown values are refused');
ok(!('motion' in validate({motion:'reduce',textSize:'xl'})),'an old saved motion option is quietly dropped');
ok(validate({motion:'wild',contrast:7,textSize:'xl'}).contrast==='normal'&&validate({textSize:'xl'}).textSize==='xl','damaged saved options fall back to the defaults, good ones are kept');
mk('challenger');ui.view='profile';el.innerHTML='';click({set:'textSize:xl'});
ok(css['--zoom']==='1.3','largest text applies a 30% zoom');
click({set:'contrast:high'});
ok(bodyClasses.hc===true,'higher contrast switches its style on');
let h=T.V.profile();
ok(/aria-pressed="true"[^>]*data-set="contrast:high"/.test(h)&&/aria-pressed="true"[^>]*data-set="textSize:xl"/.test(h),'the settings screen shows each chosen option as pressed');
click({set:'contrast:normal'});click({set:'textSize:normal'});
ok(bodyClasses.hc===false&&css['--zoom']==='1','switching them back turns the styles off');
resetSettings();
ui.view='profile';
