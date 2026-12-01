// tk1 — v75 Riff Vault ✦ Turn into…: ↻ Another (takes) and ♡ Keep (kept takes), desktop + phone
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});const H=(f,a)=>p.evaluate(f,a);
await H(()=>{const V=window.GuitarLabVault,orig=V.playExt;window.__cr=[];V.playExt=(cr,o)=>{window.__cr.push(cr);return orig(cr,o)}});
const id=await H(()=>window.GuitarLabVault.importCreation(window.GL_RIFF_CORPUS.find(x=>x.tag==='bass')));
const open=async()=>{await p.addScriptTag({path:__dirname+'/riff/corpus.js'});await H(()=>{const V=window.GuitarLabVault;if(V.__w)return;const orig=V.playExt;V.__w=1;window.__cr=[];V.playExt=(cr,o)=>{window.__cr.push(cr);return orig(cr,o)}});await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(400);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(400);await H(()=>document.getElementById('rvTurn').click());await p.waitForTimeout(400)};
await open();
const card=id=>H(id=>{const b=document.querySelector(`#rvTurnHost .rtAnother[data-take="${id}"]`)||document.querySelector(`#rvTurnHost .rtDev [data-k="dev${id}"]`);const c=b&&b.closest('.rtDev');return c?{name:c.querySelector('b').textContent,head:c.querySelector('.rtDevHead span').textContent,why:c.querySelector('.rtDevWhy').textContent,stop:/Stop/.test(c.querySelector('[data-rt=hear]').textContent),another:!!c.querySelector('.rtAnother')}:null},id);
const another=async id=>{await H(id=>document.querySelector(`#rvTurnHost .rtAnother[data-take="${id}"]`).click(),id);await p.waitForTimeout(500)};
// Answer it: every card with more than one take has ↻ Another
const nA=await H(()=>document.querySelectorAll('#rvTurnHost .rtDev').length),nAn=await H(()=>document.querySelectorAll('#rvTurnHost .rtAnother').length);
ok(nA>=4&&nAn>=3,`${nm}: Answer it: ${nA} cards, ${nAn} with ↻ Another`);
const c0=await card('ans-home');await another('ans-home');const c1=await card('ans-home');
ok(c1&&c1.why!==c0.why&&/take 2 of \d/.test(c1.head),`${nm}: ↻ Another gives another take · ${c1&&c1.head} · ${c1&&c1.why.slice(0,70)}`);
ok(c1&&c1.stop,`${nm}: and plays it straight away`);const st=await H(()=>document.querySelector('#rvTurnHost .rtStatus').textContent);console.log('   '+st);
// cycle back round to the first take
const n=+(c1.head.match(/of (\d+)/)||[])[1];for(let i=1;i<n;i++)await another('ans-home');const c2=await card('ans-home');
ok(c2&&/take 1 of/.test(c2.head)&&c2.why===c0.why,`${nm}: after ${n} takes it comes back round to the first · ${c2&&c2.head}`);
await another('ans-home');const c3=await card('ans-home');
// remembered after reload (a setting per riff)
await p.reload();await p.waitForTimeout(1500);await open();const c4=await card('ans-home');
ok(c4&&c4.why===c3.why,`${nm}: the take is remembered after reload`);
// ♡ Keep → ♥ Kept row at the top
await H(()=>document.querySelector('#rvTurnHost .rtDev:not(.rtKeptCard) [data-k="devans-short"]').closest('.rtDev').querySelector('.rtKeep').click());await p.waitForTimeout(300);
const kr=await H(()=>({row:document.querySelectorAll('#rvTurnHost .rtKeptRow .rtDev').length,t:document.querySelector('#rvTurnHost .rtKeptT')?.textContent,first:document.querySelector('#rvTurnHost .rtDevs')?.classList.contains('rtKeptRow'),btn:document.querySelector('#rvTurnHost .rtDev:not(.rtKeptCard) [data-k="devans-short"]').closest('.rtDev').querySelector('.rtKeep').textContent,store:JSON.parse(localStorage.getItem('guitarlab-riff-kept-v1')||'{}')}));
const stored=Object.values(kr.store)[0]||[];
ok(kr.row===1&&kr.first&&/Kept \(1\)/.test(kr.t)&&/♥/.test(kr.btn)&&stored.length===1&&stored[0].notes.length>0,`${nm}: ♡ Keep puts the take in “${kr.t}” at the top and saves it with its notes`);
// kept ▶ plays the kept notes; Add after my riff from the kept card works
await H(()=>{window.__cr=[];document.querySelector('#rvTurnHost .rtKeptRow [data-rt=hear]').click()});await p.waitForTimeout(500);
const kp=await H(()=>({n:window.__cr.length,notes:window.__cr[0]&&window.__cr[0].notes.length}));ok(kp.n===1&&kp.notes>=stored[0].notes.length,`${nm}: ▶ on a kept take plays it (${kp.notes} notes)`);
await H(()=>{const b=document.querySelector('#rvTurnHost .rtKeptRow [data-rt=hear]');if(/Stop/.test(b.textContent))b.click()});
const before=await H(id=>window.GuitarLabVault.get(id).notes.length,id);await H(()=>document.querySelector('#rvTurnHost .rtKeptRow .rtAdd').click());await p.waitForTimeout(400);const after=await H(id=>window.GuitarLabVault.get(id).notes.length,id);
ok(after>before,`${nm}: Add after my riff from a kept take (${before} → ${after} notes)`);
// the riff changed: the kept take is still there; survives reload
await p.reload();await p.waitForTimeout(1500);await open();const kr2=await H(()=>document.querySelectorAll('#rvTurnHost .rtKeptRow .rtDev').length);
ok(kr2===1,`${nm}: the kept take survives changing the riff and a reload`);
// Vary it and Build a section: takes there too
await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=vary]').click());await p.waitForTimeout(400);
const vo=await card('var-orn');if(vo){await another('var-orn');const vo2=await card('var-orn');ok(vo2&&vo2.name!==vo.name,`${nm}: Vary it → ornaments: “${vo.name}” → “${vo2&&vo2.name}”`)}
const vs=await card('var-step');await another('var-step');const vs2=await card('var-step');ok(vs2&&vs2.name!==vs.name,`${nm}: Vary it → “${vs.name}” → “${vs2&&vs2.name}”`);
const vr=await card('var-rhythm'),vn=await card('var-notes');ok(vr&&vn,`${nm}: Vary it has the rhythm moves: “${vr&&vr.name}” and “${vn&&vn.name}”`);
if(vr){const seen=[vr.name];for(let i=0;i<4;i++){await another('var-rhythm');const x=await card('var-rhythm');if(x&&!seen.includes(x.name))seen.push(x.name)}ok(seen.length>=3,`${nm}: ↻ on the new rhythm: ${seen.join(' · ')}`)}
if(vn){const seen=[vn.name];for(let i=0;i<3;i++){await another('var-notes');const x=await card('var-notes');if(x&&!seen.includes(x.name))seen.push(x.name)}ok(seen.length>=3,`${nm}: ↻ on your rhythm, new notes: ${seen.join(' · ')}`)}
await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=section]').click());await p.waitForTimeout(400);
const sb=await card('sec-build');await another('sec-build');const sb2=await card('sec-build');ok(sb2&&sb2.why!==sb.why,`${nm}: Build a section → build-up take 2: ${sb2&&sb2.why.slice(0,60)}`);
const kr3=await H(()=>document.querySelectorAll('#rvTurnHost .rtKeptRow').length);ok(kr3===0,`${nm}: kept answers only show on the Answer tab`);
// unkeep from the kept row
await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=answer]').click());await p.waitForTimeout(400);
await H(()=>document.querySelector('#rvTurnHost .rtKeptRow .rtKeep').click());await p.waitForTimeout(300);
const kr4=await H(()=>({row:document.querySelectorAll('#rvTurnHost .rtKeptRow').length,store:(Object.values(JSON.parse(localStorage.getItem('guitarlab-riff-kept-v1')||'{}'))[0]||[]).length}));
ok(kr4.row===0&&kr4.store===0,`${nm}: unkeep removes it (row gone, store empty)`);
await H(()=>document.querySelector('#rvTurnHost .rtDev:not(.rtKeptCard) [data-k="devans-short"]').closest('.rtDev').querySelector('.rtKeep').click());await p.waitForTimeout(300);
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
await H(()=>document.querySelector('#rvTurnHost .rtKeptRow')?.scrollIntoView({block:'start'}));await p.waitForTimeout(200);await p.screenshot({path:SHOT+'tk1-'+nm+'.png'});await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
