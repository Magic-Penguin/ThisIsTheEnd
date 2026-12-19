// The screen's own working state (which view is open, the question number, the reflection in progress).
// It is one shared object so every module can read it and none has to reassign an imported variable.
import { S } from './state.js';
export const ui={view:S.ready?'today':'welcome',qi:0,reflect:{moods:[null,null,null],note:''},coach:null,mine:{title:'',small:'',doing:null,mode:'full',moods:[null,null,null],note:'',msg:'',err:''},modal:null,undo:null,msg:'',installEvt:null,render(){}};
// Which screens come back after a refresh. The address keeps the name (#progress), so no extra storage is needed.
// Screens that depend on something in progress (the questions, a reflection, the result) always fall back to Today.
export const RESTORABLE=['today','progress','friends','profile','mine'];
export const viewFromHash=(hash,ready)=>{const v=String(hash||'').replace(/^#/,'');return ready&&RESTORABLE.includes(v)?v:null};
