// md1 — v84 Riff Vault ✦ Turn into… → Key & mode (R7): your riff moved to the 4 / the 5, in the relative key, the parallel
// key and the modes (Dorian, Mixolydian, Lydian; Phrygian, harmonic minor for minor riffs). Each card says which notes change
// and why it feels different; ▶, ↻, ♡ Keep and Add after my riff work; desktop + phone.
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);const OUT=(process.env.GL_SHOTS||require('os').tmpdir());
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});const H=(f,a)=>p.evaluate(f,a);
await H(()=>{const V=window.GuitarLabVault,orig=V.playExt;window.__cr=[];V.playExt=(cr,o)=>{window.__cr.push(cr);return orig(cr,o)}});
const ids=await H(()=>['his','minor'].map(t=>window.GuitarLabVault.importCreation(window.GL_RIFF_CORPUS.find(x=>x.tag===t))));
const open=async id=>{await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(300);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(300);await H(()=>document.getElementById('rvTurn').click());await p.waitForTimeout(400);
 await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=mood]').click());await p.waitForTimeout(500)};
const cards=()=>H(()=>[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].map(c=>({name:c.querySelector('b').textContent,why:c.querySelector('.rtDevWhy').textContent,k:c.querySelector('[data-rt=hear]').dataset.k})));
for(const [i,id] of ids.entries()){await open(id);const cs=await cards();const names=cs.map(c=>c.name).join(' · ');
 const tab=await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=mood]').textContent);
 if(i===0){ok(tab==='Key & mode'&&/Moved to the 4 \(B♭\)/.test(names)&&/Moved to the 5 \(C\)/.test(names)&&/D minor \(relative\)/.test(names)&&/F minor \(parallel\)/.test(names)&&/F Mixolydian/.test(names),`${nm}: F spread triad → ${names}`);
  const mix=cs.find(c=>/Mixolydian/.test(c.name));ok(mix&&/7 → ♭7 \(E → E♭\)/.test(mix.why)&&/bluesy/.test(mix.why),`${nm}: it says what changes and why: “${mix&&mix.why}”`)}
 else{ok(/Moved to the 4 \(A\)/.test(names)&&/G major \(relative\)/.test(names)&&/E major \(parallel\)/.test(names)&&/E Phrygian/.test(names)&&/E harmonic minor/.test(names),`${nm}: E minor line → ${names}`);
  const ph=cs.find(c=>/Phrygian/.test(c.name));ok(ph&&/2 → ♭2 \(F♯ → F\)/.test(ph.why),`${nm}: “${ph&&ph.why}”`)}
 ok(cs.every(c=>/→/.test(c.why)||/Moved|relative/.test(c.name)),`${nm}: every card explains itself`)}
// ▶ plays it; ↻ on Moved to the 4 tries the other direction; Add after my riff; ♡ Keep stays on this tab
const k4=(await cards()).find(c=>/Moved to the 4/.test(c.name)).k;
await H(k=>{window.__cr=[];document.querySelector(`#rvTurnHost .rtDevs:not(.rtKeptRow) [data-k="${k}"]`).click()},k4);await p.waitForTimeout(500);
const pl=await H(()=>window.__cr.length);ok(pl===1,`${nm}: ▶ plays the moved riff`);await H(k=>{const b=document.querySelector(`#rvTurnHost [data-k="${k}"]`);if(b&&/Stop/.test(b.textContent))b.click()},k4);
const w0=(await cards()).find(c=>/Moved to the 4/.test(c.name)).why;await H(()=>document.querySelector('#rvTurnHost .rtAnother[data-take="mood-4"]')?.click());await p.waitForTimeout(500);
const w1=(await cards()).find(c=>/Moved to the 4/.test(c.name)).why;ok(w0!==w1&&/(up a 4th|down a 5th)/.test(w1),`${nm}: ↻ moves it the other way: “${w0.match(/up a 4th|down a 5th/)} → ${w1.match(/up a 4th|down a 5th/)}”`);
await H(()=>{const s=document.querySelector('#rvTurnHost .rtTab[data-tab=mood]');s&&s.click()});await p.waitForTimeout(200);
await H(()=>[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].find(c=>/Phrygian/.test(c.querySelector('b').textContent)).querySelector('.rtKeep').click());await p.waitForTimeout(300);
const kr=await H(()=>({row:document.querySelectorAll('#rvTurnHost .rtKeptRow .rtDev').length}));await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=answer]').click());await p.waitForTimeout(300);
const kr2=await H(()=>[...document.querySelectorAll('#rvTurnHost .rtKeptRow .rtDev b')].map(x=>x.textContent).join(','));ok(kr.row===1&&!/Phrygian/.test(kr2),`${nm}: ♡ Keep puts it in Kept on Key & mode only`);
await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=mood]').click());await p.waitForTimeout(300);
const before=await H(id=>window.GuitarLabVault.get(id).notes.length,ids[1]);
await H(()=>[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].find(c=>/parallel/.test(c.querySelector('b').textContent)).querySelector('.rtAdd').click());await p.waitForTimeout(400);
const after=await H(id=>window.GuitarLabVault.get(id).notes.length,ids[1]);ok(after>before,`${nm}: Add after my riff (${before} → ${after} notes)`);
await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=mood]').click());await p.waitForTimeout(300);
const tabsFit=await H(()=>{const t=[...document.querySelectorAll('#rvTurnHost .rtTab')],r=t.map(x=>x.getBoundingClientRect()),row=document.querySelector('#rvTurnHost .rtTabs').getBoundingClientRect(),on=document.querySelector('#rvTurnHost .rtTab.on').getBoundingClientRect();/* no tab squeezed over the next; the open one is in view (the row scrolls sideways on phones) */return t.every(x=>x.scrollWidth<=x.clientWidth+1)&&r.every((x,i)=>i===0||x.left>=r[i-1].right-1)&&on.left>=row.left-1&&on.right<=row.right+1});
ok(tabsFit&&!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: the five tabs don’t overlap, the open one is in view, no sideways scroll`);
await H(()=>document.querySelector('#rvTurnHost .rtTabs').scrollIntoView({block:'start'}));await p.waitForTimeout(200);await p.screenshot({path:OUT+'/md1-'+nm+'.png'});await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
