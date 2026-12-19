// R04: settings are validated, saved apart from progress, and restored.
import { T, ok, click, store, css, el, settings } from './harness.js';
const { settings:S, setSetting, validate, SETTINGS_KEY, DEFAULTS, resetSettings } = settings;
const KEY=T.KEY;
const mk=()=>{const s=T.fresh();s.path='challenger';s.ready=true;s.sets.challenger={a:[1,1,1,1,1],focus:[0],pace:1,time:3,done:true};T.S=s};
const finish=()=>{click({act:'commit'});click({act:'reflect'});['0:2','1:2','2:3'].forEach(m=>click({mood:m}));click({act:'done'});click({go:'today'})};
resetSettings();

ok(S.dailyLimit===3&&S.textSize==='normal','defaults: 3 challenges a day, standard text');
ok(setSetting('dailyLimit','2')&&S.dailyLimit===2,'a valid change (sent as text, as a button would) is accepted');
ok(!setSetting('dailyLimit','9')&&S.dailyLimit===2,'a value that isn\'t allowed is refused and nothing changes');
ok(!setSetting('dailyLimit','0')&&!setSetting('dailyLimit','')&&!setSetting('dailyLimit',null)&&S.dailyLimit===2,'zero, empty and missing values are refused');
ok(!setSetting('textSize','huge')&&S.textSize==='normal','an unknown text size is refused');
ok(!setSetting('__proto__','x')&&!setSetting('constructor','x')&&!setSetting('theme','dark'),'unknown setting names are refused');

// stored apart from progress
setSetting('textSize','large');
ok(JSON.parse(store[SETTINGS_KEY]).textSize==='large'&&SETTINGS_KEY!==KEY,'settings are saved under their own key');
mk();T.S.today=T.deal();finish();
ok(!store[KEY].includes('dailyLimit')&&!store[KEY].includes('textSize'),'the progress save does not contain settings');
click({act:'reset'});click({act:'reset-yes'});
ok(S.dailyLimit===3&&S.textSize==='normal'&&JSON.parse(store[SETTINGS_KEY]).dailyLimit===3,'"Erase all my progress" also resets settings');

// restore after reopening
setSetting('dailyLimit',1);setSetting('textSize','large');
const re=await import('../src/settings.js?reopen');
ok(re.settings.dailyLimit===1&&re.settings.textSize==='large','reopen: both settings are restored');
store[SETTINGS_KEY]='{{{{';
const re2=await import('../src/settings.js?broken');
ok(re2.settings.dailyLimit===3&&re2.settings.textSize==='normal','reopen with unreadable settings: defaults');
store[SETTINGS_KEY]=JSON.stringify({dailyLimit:2,textSize:'gigantic',extra:'x'});
const re3=await import('../src/settings.js?mixed');
ok(re3.settings.dailyLimit===2&&re3.settings.textSize==='normal'&&!('extra' in re3.settings),'reopen with one good and one bad value: keeps the good one, defaults the bad one, drops unknown keys');
ok(JSON.stringify(validate([1,2]))===JSON.stringify(DEFAULTS)&&JSON.stringify(validate(null))===JSON.stringify(DEFAULTS),'validate() turns lists and null into defaults');
resetSettings();

// the settings actually change the app
mk();click({set:'dailyLimit:1'});T.S.today=T.deal();click({go:'today'});finish();
ok(el.innerHTML.includes('That’s 1 for today')&&!el.innerHTML.includes('data-act="bonus"'),'daily limit 1: after one challenge the app says you\'re done and offers no bonus');
click({set:'dailyLimit:2'});click({go:'today'});
ok(el.innerHTML.includes('(1 left today)'),'daily limit 2: one more is offered after the first');
click({set:'textSize:large'});ok(css['--zoom']==='1.15','larger text applies a 15% zoom');
click({set:'textSize:normal'});ok(css['--zoom']==='1','standard text removes it');
click({go:'profile'});ok(el.innerHTML.includes('data-set="dailyLimit:3"')&&el.innerHTML.includes('Settings are saved on this device'),'the profile screen shows the settings');
click({set:'dailyLimit:abc'});ok(S.dailyLimit===2,'a tampered button value changes nothing');
resetSettings();
