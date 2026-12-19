// Stand-ins for the browser, so the real app modules run under plain Node with no installs.
// Randomness is seeded, so every run of the suite deals the same challenges.
export const store={};
export const css={};
export const bodyClasses={};
export const htmlClasses={};
export const el={addEventListener(t,f){this['on'+t]=f},innerHTML:''};
globalThis.document={addEventListener(t,f){this['on'+t]=f},getElementById:i=>i==='app'?el:null,body:{classList:{toggle(c,on){bodyClasses[c]=!!on}}},documentElement:{classList:{toggle(c,on){htmlClasses[c]=!!on}},style:{setProperty(k,v){css[k]=v}}}};
globalThis.window={scrollTo(){},addEventListener(){},matchMedia:()=>({matches:false})};
Object.defineProperty(globalThis,'navigator',{value:{},configurable:true});
globalThis.location={protocol:'file:',pathname:'/',search:'',hash:''};
globalThis.history={replaceState(a,b,u){if(String(u).startsWith('#'))location.hash=u;else location.hash=''}};
globalThis.localStorage={getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
let seed=12345;
export const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
Math.random=rnd;

const state=await import('../src/state.js');
const data=await import('../src/data.js');
const engine=await import('../src/engine.js');
const views=await import('../src/views.js');
const settingsMod=await import('../src/settings.js');
await import('../src/main.js');               // wires the tap handler onto the stand-in page

// One object with everything the tests want, and a settable S that replaces the saved state in place.
export const T={...data,...state,...engine,...views};
Object.defineProperty(T,'S',{get:()=>state.S,set:v=>state.setState(v),enumerable:true});
export const settings=settingsMod;

let fails=0,passes=0;
export const ok=(c,m)=>{if(!c){fails++;console.log('FAIL:',m)}else{passes++;console.log('ok  :',m)}};
export const click=d=>el.onclick({target:{closest:()=>({dataset:d})}});
export const report=()=>({fails,passes});
