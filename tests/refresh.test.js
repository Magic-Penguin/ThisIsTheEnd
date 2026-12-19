// Refreshing the page keeps you on the screen you were on.
import { T, ok, click, el } from './harness.js';
import { RESTORABLE, ui, viewFromHash } from '../src/ui.js';
const mk=()=>{const s=T.fresh();s.path='challenger';s.ready=true;s.sets.challenger={a:[1,1,1,1,1],focus:[0],pace:1,time:3,done:true};T.S=s;ui.undo=null};
mk();
for(const v of ['progress','friends','profile','today']){click({go:v});ok(location.hash==='#'+v,'opening '+v+' puts #'+v+' in the address')}
click({go:'progress'});ok(viewFromHash(location.hash,true)==='progress','after a refresh the address brings you back to Progress');
ok(viewFromHash('#friends',true)==='friends'&&viewFromHash('#profile',true)==='profile'&&viewFromHash('#today',true)==='today'&&viewFromHash('#mine',true)==='mine','Friends, Profile, Today and your own list all come back');
ok(viewFromHash('#reflect',true)===null&&viewFromHash('#result',true)===null&&viewFromHash('#assess',true)===null&&viewFromHash('#auth',true)===null&&viewFromHash('#welcome',true)===null,'screens that depend on something in progress fall back to Today');
ok(viewFromHash('#progress',false)===null,'before you\'ve finished setting up, a leftover address is ignored');
ok(viewFromHash('#__proto__',true)===null&&viewFromHash('#<script>',true)===null&&viewFromHash('',true)===null&&viewFromHash(undefined,true)===null&&viewFromHash('#constructor',true)===null,'odd or hostile addresses are ignored');
ok(RESTORABLE.every(v=>typeof T.V[v]==='function'),'every restorable screen exists');
// starting a reflection and finishing: the address never points at an unrestorable screen
click({go:'today'});click({act:'commit'});click({act:'reflect'});ok(ui.view==='reflect'&&location.hash==='#today','during a reflection the address stays on Today, so a refresh returns to Today');
ui.view='profile';
