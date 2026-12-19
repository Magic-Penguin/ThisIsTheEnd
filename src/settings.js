// Preferences, kept apart from progress. They live under their own storage key, are checked on the way in,
// and an invalid or damaged value falls back to the default instead of breaking the app.
export const SETTINGS_KEY='duff-settings-v1';
export const DEFAULTS={textSize:'normal',dailyLimit:3,contrast:'normal'};
// every setting and the only values it may hold
export const CHOICES={textSize:['normal','large','xl'],dailyLimit:[1,2,3],contrast:['normal','high']};
export const settings={...DEFAULTS};

// Return a clean settings object from anything: unknown keys are dropped and bad values become the default.
export function validate(o){
  const out={...DEFAULTS};
  if(o&&typeof o==='object'&&!Array.isArray(o))for(const k of Object.keys(CHOICES))if(CHOICES[k].includes(o[k]))out[k]=o[k];
  return out;
}
function persist(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings))}catch(e){}}
// Change one setting. `raw` may be a string (from a button's data attribute). Returns false and changes nothing if it isn't allowed.
export function setSetting(key,raw){
  if(!Object.prototype.hasOwnProperty.call(CHOICES,key))return false;
  const v=CHOICES[key].find(x=>String(x)===String(raw));
  if(v===undefined)return false;
  settings[key]=v;persist();return true;
}
export function loadSettings(){
  let o=null;
  try{const raw=localStorage.getItem(SETTINGS_KEY);if(raw)o=JSON.parse(raw)}catch(e){}   // unreadable data counts as "nothing saved"
  Object.assign(settings,validate(o));
  return settings;
}
export function resetSettings(){Object.assign(settings,DEFAULTS);persist()}
loadSettings();
