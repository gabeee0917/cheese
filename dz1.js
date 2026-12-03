// dz1 — 4 Dec 2026 (Maddie): a visible control to deselect everything wherever there is a fretboard / tab editor:
// Riff Vault (✕ Deselect), Melody harmonizer (✕ Deselect + More → Deselect all), Fills Build my own grip (Clear all, Undo grip),
// Progression generator ✎ Shape (Clear the neck). Desktop + phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 await p.addInitScript(()=>{try{if(!localStorage.getItem('guitarlab-fill-view'))localStorage.setItem('guitarlab-fill-view','detailed')}catch(e){}});
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});const H=(f,a)=>p.evaluate(f,a);
 const vis=sel=>H(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0},sel);
 // 1 Riff Vault
 const id=await H(()=>window.GuitarLabVault.importCreation(window.GL_RIFF_CORPUS.find(x=>x.tag==='four')));
 await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(300);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(400);
 ok(await vis('#rvDesel')&&await H(()=>document.getElementById('rvDesel').disabled),`${nm}: Riff Vault: ✕ Deselect is there, greyed out with nothing selected`);
 await H(()=>document.getElementById('rvScroll').focus());await p.keyboard.press('Control+a');await p.waitForTimeout(200);
 const sel1=await H(()=>({n:document.querySelectorAll('#rvSvg .rv-n.sel').length,dis:document.getElementById('rvDesel').disabled,t:document.getElementById('rvDesel').textContent}));
 ok(sel1.n>3&&!sel1.dis&&sel1.t==='✕ Deselect all',`${nm}: select all (${sel1.n} notes) turns it on: “${sel1.t}”`);
 await p.click('#rvDesel');await p.waitForTimeout(200);
 const sel2=await H(()=>({n:document.querySelectorAll('#rvSvg .rv-n.sel').length,dis:document.getElementById('rvDesel').disabled,st:document.getElementById('rvStatus').textContent}));
 ok(sel2.n===0&&sel2.dis&&/Deselected \d+ notes/.test(sel2.st),`${nm}: one tap selects nothing: “${sel2.st}”`);
 const nn=await H(id=>window.GuitarLabVault.get(id).notes.length,id);ok(nn>3,`${nm}: the notes themselves are untouched (${nn})`);
 // 2 Melody harmonizer
 await H(()=>document.querySelector('#lab nav button[data-tab=harmonizer]').click());await p.waitForTimeout(800);
 ok(await vis('#hzEdDesel')&&await H(()=>document.getElementById('hzEdDesel').disabled),`${nm}: Melody harmonizer: ✕ Deselect beside ↶ ↷, greyed out`);
 await H(()=>{const D=GuitarLabHzDebug();D.sel(D.hz.notes.slice());window.hzRenderMel&&hzRenderMel()});await p.waitForTimeout(200);
 await H(()=>{const D=GuitarLabHzDebug();D.sel(D.hz.notes.slice())});await H(()=>document.querySelector('#hzEdUndo')&&document.dispatchEvent(new Event('glNoop')));
 // re-render through a normal edit path so the toolbar syncs
 await H(()=>{const b=[...document.querySelectorAll('#hzEdMore,button')].find(x=>/^⋯/.test(x.textContent));b&&b.click()});await p.waitForTimeout(200);
 const hasMenu=await H(()=>[...document.querySelectorAll('button')].some(x=>x.textContent==='Deselect all'&&x.offsetParent));
 ok(hasMenu,`${nm}: ⋯ More → Edit has Deselect all`);
 await H(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='Select all'&&x.offsetParent);b&&b.click()});await p.waitForTimeout(200);
 const h1=await H(()=>({n:GuitarLabHzDebug().hz.notes.length,dis:document.getElementById('hzEdDesel').disabled,t:document.getElementById('hzEdDesel').textContent}));
 ok(!h1.dis&&h1.t==='✕ Deselect all',`${nm}: Select all turns it on (“${h1.t}”, ${h1.n} notes)`);
 await H(()=>document.getElementById('hzEdDesel').click());await p.waitForTimeout(200);
 const h2=await H(()=>({dis:document.getElementById('hzEdDesel').disabled,sel:GuitarLabHzDebug().hz.sel,n:GuitarLabHzDebug().hz.notes.length,st:document.getElementById('hzStatus')?.textContent||''}));
 ok(h2.dis&&h2.sel===-1&&h2.n===h1.n,`${nm}: ✕ Deselect selects nothing and keeps every note (${h2.n})`);
 // 3 Fills: Build my own grip → Clear all, Undo grip
 await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(800);
 await H(()=>document.querySelector('[data-mf-mode="custom"][data-side="From"]').click());await p.waitForTimeout(300);
 const f0=await H(()=>[...document.querySelectorAll('#mfGripInputsFrom input')].map(i=>i.value).join(','));
 ok(await vis('[data-mf-grip="clear"][data-side="From"]'),`${nm}: Fills, Build my own: Clear all is there (A = ${f0})`);
 await H(()=>document.querySelector('[data-mf-grip="clear"][data-side="From"]').click());await p.waitForTimeout(300);
 const f1=await H(()=>[...document.querySelectorAll('#mfGripInputsFrom input')].map(i=>i.value).join(','));
 ok(/^,*$/.test(f1),`${nm}: Clear all mutes every string (“${f1}”)`);
 const lab=await H(()=>document.querySelector('[data-mf-grip="clear"][data-side="From"]').textContent);ok(lab==='↶ Bring it back',`${nm}: the button now offers it back: “${lab}”`);await H(()=>document.querySelector('[data-mf-grip="clear"][data-side="From"]').click());await p.waitForTimeout(300);
 const f2=await H(()=>[...document.querySelectorAll('#mfGripInputsFrom input')].map(i=>i.value).join(','));
 ok(f2===f0&&await H(()=>document.querySelector('[data-mf-grip="clear"][data-side="From"]').textContent==='Clear all'),`${nm}: ↶ Bring it back restores the grip (${f2})`);
 await H(()=>document.querySelector('[data-mf-mode="preset"][data-side="From"]').click());
 // 4 Progression generator: ✎ Shape → Clear the neck
 await H(()=>document.querySelector('#lab nav button[data-tab=progGen]').click());await p.waitForTimeout(800);
 await H(()=>document.querySelector('.hpShapeBtn')?.click());await p.waitForTimeout(300);
 const on0=await H(()=>document.querySelectorAll('.hpShapeNeck .hpSN-c.on').length);
 await H(()=>[...document.querySelectorAll('.hpShapeActs button')].find(x=>x.textContent==='Clear the neck').click());await p.waitForTimeout(200);
 const g=await H(()=>({on:document.querySelectorAll('.hpShapeNeck .hpSN-c.on').length,muted:document.querySelectorAll('.hpShapeNeck .hpSN-s.muted').length,st:document.getElementById('hpStatus').textContent}));
 ok(on0>=3&&g.on===0&&g.muted===6&&/Neck cleared/.test(g.st),`${nm}: Progression generator ✎ Shape: Clear the neck (${on0} → ${g.on} notes, 6 strings muted)`);
 ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
