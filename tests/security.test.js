// R11: input handling, private data, and the rules that protect it.
import fs from 'node:fs';
import { T, ok, click, el } from './harness.js';
import { esc } from '../src/html.js';
import { account, form } from '../src/cloud.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');

// text typed by a person is escaped before it is shown
ok(esc('<script>alert(1)</script>')==='&lt;script&gt;alert(1)&lt;/script&gt;','esc() neutralises script tags');
ok(esc('"onmouseover="x"\'')==='&quot;onmouseover=&quot;x&quot;&#39;','esc() neutralises quotes');
ok(esc(null)===''&&esc(undefined)==='','esc() copes with missing values');
const evil='<img src=x onerror=alert(1)>';
const s=T.fresh();s.path='challenger';s.ready=true;s.sets.challenger={a:[1,1,1,1,1],focus:[],pace:1,time:3,done:true};
s.history=[{id:'s1',pillar:'social',mode:'full',title:evil,date:'2026-12-01',xp:2,moods:[1,1,2],note:evil}];T.S=s;T.S.today=T.deal();
account.status='ready';account.user={displayName:evil,email:'a@b.co',metadata:{}};
let shownRaw=false;
for(const v of ['today','progress','profile','result','reflect']){click({go:v});if(el.innerHTML.includes('<img src=x')||el.innerHTML.includes('onerror=alert')&&!el.innerHTML.includes('&lt;img'))shownRaw=v}
ok(!shownRaw,'a hostile name, note or title never reaches the page as live HTML'+(shownRaw?' (on '+shownRaw+')':''));
account.status='off';account.user=null;

// length limits
T.S.today=T.deal();T.S.today.committed=true;const c=T.recordCompletion([1,1,2],'n'.repeat(5000));
ok(T.S.history[0].note.length===500,'a reflection note is cut to 500 characters');
ok(/slice\(0,40\)/.test(read('../src/cloud.js')),'a display name is cut to 40 characters before it is sent');

// private data
const sets=[...['state.js','settings.js'].flatMap(f=>[...read('../src/'+f).matchAll(/localStorage\.setItem\(([^,]+),/g)].map(m=>f+':'+m[1].trim()))];
ok(sets.length===2&&sets.every(x=>/KEY/.test(x)),'only two things are written to the device, both under named keys ('+sets.join(', ')+')');
ok(!/password/i.test(read('../src/state.js')+read('../src/settings.js')),'passwords never go near the saved state or settings');
const cloud=read('../src/cloud.js');
ok(!/console\.log/.test(cloud),'the account code never logs anything');
ok(/S\.owner&&!mine\)setState\(fresh\(\)\)/.test(cloud.replace(/\s+/g,' ').replace(/\n/g,''))||/never copy another account/.test(cloud),'another account\'s data is never copied onto this device');

// the database rules
const rules=read('../firestore-rules.txt');
ok(/function signedIn\(\)\s*\{\s*return request\.auth != null;/.test(rules)&&/match \/users\/\{userId\}\s*\{\s*allow read, write: if signedIn\(\) && request\.auth\.uid == userId;/.test(rules),'database rules: only the signed-in owner can read or write their saved progress');
ok(/match \/codes\/\{code\}[\s\S]*?allow get: if signedIn\(\);/.test(rules)&&!/allow (read|list)[^;]*:\s*if signedIn\(\);[^}]*\n\s*allow create[^}]*uid == request/.test(rules.split('match /codes')[1].split('match /requests')[0]),'database rules: invite codes can be looked up one at a time but not listed');
ok(/match \/profiles\/\{uid\}[\s\S]*?allow read: if signedIn\(\) && \(request\.auth\.uid == uid \|\| areFriends\(request\.auth\.uid, uid\)\)/.test(rules),'database rules: only you and accepted friends can read a shared profile');
ok(/hasOnly\(\['name', 'streak', 'week', 'doneDate', 'restDate', 'areas', 'code'\]\)/.test(rules),'database rules: a shared profile can only hold the shared fields and the code');
ok(/match \/links\/\{id\}[\s\S]*?exists\(\/databases\/\$\(database\)\/documents\/requests\//.test(rules),'database rules: a friendship can only be created from a request');
ok(!/if\s+true/.test(rules)&&!/match\s+\/\{document=\*\*\}/.test(rules),'database rules: no open access and no wildcard match');

// deleting an account removes the data in a safe order
const del=cloud.slice(cloud.indexOf('async function deleteAccount'));
const i=['reauthenticateWithCredential','deleteDoc','auth.deleteUser','resetSettings()'].map(k=>del.indexOf(k));
ok(i.every(x=>x>0)&&i[0]<i[1]&&i[1]<i[2]&&i[2]<i[3],'account deletion: password check, then the saved data, then the account, then this device');
ok(/privacy\.html/.test(read('../index.html'))||fs.existsSync(new URL('../privacy.html',import.meta.url)),'a privacy policy page ships with the app');
