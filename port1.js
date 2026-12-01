// Port of the 19 Nov additions: progression generator, chord tray, fill studio composer
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(2000);
const H=(f,a)=>p.evaluate(f,a);
ok(await H(()=>!!document.getElementById('nav-progGen')&&/Progression generator/.test(document.getElementById('nav-progGen').textContent)),nm+': sidebar has Progression generator');
await H(()=>document.querySelector('[data-tab=progGen]').click());await p.waitForTimeout(400);
const g=await H(()=>({vis:document.getElementById('progGen').classList.contains('active'),chords:document.querySelectorAll('#hpResult .hpChord').length,fam:document.getElementById('hpFamily').options.length,title:document.getElementById('studio-title')?.textContent||document.querySelector('.studio-topbar strong')?.textContent}));
ok(g.vis&&g.chords>=2&&g.fam>=20,nm+': generator shows a progression '+JSON.stringify(g));
await H(()=>document.getElementById('hpGenerate').click());await p.waitForTimeout(200);
const sw=await H(()=>{const before=[...document.querySelectorAll('#hpResult .hpChord strong')].map(x=>x.textContent).join(' ');document.querySelector('#hpResult .hpSwap').click();const use=document.querySelector('#hpSwapEd .hpSwUse');if(use)use.click();const after=[...document.querySelectorAll('#hpResult .hpChord strong')].map(x=>x.textContent).join(' ');return {before,after,st:document.getElementById('hpStatus').textContent}});
ok(sw.before!==sw.after,nm+': ↻ Swap → Use changes a chord: '+sw.before+' → '+sw.after);
await H(()=>{const c=document.getElementById('hpGrips');if(c&&!c.checked)c.click()});await p.waitForTimeout(200);
ok(await H(()=>document.querySelectorAll('#hpResult .hpGrip svg').length>=2),nm+': voice-led grips show');
await p.screenshot({path:`shots/port_gen_${nm}.png`,fullPage:false});
// chord tray
await H(()=>document.querySelector('[data-tab=explorer]').click());await p.waitForTimeout(500);
const tr=await H(()=>{const add=document.getElementById('exProgressionAdd');const r={dis:add.disabled,txt:add.textContent};add.click();add.click();return {...r,n:document.querySelectorAll('#exProgressionList li').length,count:document.getElementById('exProgressionCount').textContent}});
ok(!tr.dis&&tr.n===2,nm+': chord tray adds shapes '+JSON.stringify(tr));
const xtra=await H(()=>[...document.querySelectorAll('#exProgression button, .exProgression ~ * button')].map(b=>b.textContent.trim()).filter(t=>/Play the tray|Smooth|Connect them/.test(t)));ok(xtra.length>=2,nm+': tray tools: '+xtra.join(' | '));
// fills studio
await H(()=>document.querySelector('[data-tab=transLab]').click());await p.waitForTimeout(600);
const fs=await H(()=>({mood:document.getElementById('mfMood')?.options.length,artist:document.getElementById('mfArtist')?.options.length,tech:document.getElementById('mfTechnique')?.options.length,chain:!!document.getElementById('mfChain')}));
ok(fs.mood>=20&&fs.artist>=50&&fs.tech>=40&&fs.chain,nm+': fill studio vocabulary + chain panel '+JSON.stringify(fs));
const gen=await H(async()=>{const bt=document.getElementById('tsGenerate');bt&&bt.click();await new Promise(r=>setTimeout(r,600));return {status:document.getElementById('tsGenerateStatus')?.textContent.slice(0,120),cells:document.querySelectorAll('#tsTab .tabCell.hasNote, #tsTab .tabFret').length}});
ok(gen.cells>0,nm+': generate writes a phrase: '+gen.status);
await p.screenshot({path:`shots/port_fill_${nm}.png`});
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await p.close()}
ok(errs.length===0,'no errors '+errs.slice(0,6).join(' | '));await b.close()})();
