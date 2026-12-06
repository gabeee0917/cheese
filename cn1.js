// cn1 — v98 Riff Vault ✦ Turn into… → your chain (riff plan R11): + Chain on any card (any tab) strings ideas together after your riff;
// ← → reorder, ✕ take out, ▶ Play the chain, Save as a new riff (parts marked), Use as my riff (↶ Undo). Desktop + phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});const H=(f,a)=>p.evaluate(f,a);
 await H(()=>{const V=window.GuitarLabVault,orig=V.playExt;window.__cr=[];V.playExt=(cr,o)=>{window.__cr.push(cr);return orig(cr,o)}});
 const id=await H(()=>window.GuitarLabVault.importCreation(window.GL_RIFF_CORPUS.find(x=>x.tag==='minor')));const get=i=>H(i=>window.GuitarLabVault.get(i),i||id);const before=await get();
 await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(300);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(300);await H(()=>document.getElementById('rvTurn').click());await p.waitForTimeout(400);
 const tab=async t=>{await H(t=>document.querySelector(`#rvTurnHost .rtTab[data-tab=${t}]`).click(),t);await p.waitForTimeout(500)};
 const chain=()=>H(()=>{const c=document.getElementById('rtChain');return c?{names:[...c.querySelectorAll('.rtChainName')].map(x=>x.textContent),head:c.querySelector('.rtChainHead').textContent}:null});
 const cards=()=>H(()=>[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].map(c=>({name:c.querySelector('b').textContent,ch:c.querySelector('.rtChainBtn')?.textContent})));
 const press=(name,sel)=>H(([name,sel])=>{const c=[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].find(x=>x.querySelector('b').textContent===name);c.querySelector(sel).click()},[name,sel]);
 await tab('answer');const c0=await cards();ok(c0.length>=4&&c0.every(x=>x.ch==='+ Chain')&&!(await chain()),`${nm}: every card has + Chain, no chain yet (${c0.length} cards)`);
 const a1=c0.find(x=>x.name==='A short reply')||c0[1];await press(a1.name,'.rtChainBtn');await p.waitForTimeout(300);let ch=await chain();
 ok(ch&&ch.names.join('|')===`Your riff|${a1.name}`&&/2 parts/.test(ch.head),`${nm}: the first idea starts the chain after your riff: ${ch&&ch.names.join(' → ')} (${ch&&ch.head})`);
 ok((await cards()).find(x=>x.name===a1.name).ch==='✓ Chain',`${nm}: its card says ✓ Chain`);
 await tab('vary');ch=await chain();ok(ch&&ch.names.length===2,`${nm}: the chain is there on Vary it too`);const v1=(await cards())[0];await press(v1.name,'.rtChainBtn');await p.waitForTimeout(300);
 await tab('section');const s1=(await cards()).find(x=>/Question/.test(x.name))||(await cards())[0];await press(s1.name,'.rtChainBtn');await p.waitForTimeout(300);ch=await chain();
 ok(ch.names.join('|')===['Your riff',a1.name,v1.name,s1.name].join('|'),`${nm}: ideas from three tabs, in the order you picked: ${ch.names.join(' → ')}`);
 // ▶ plays it all as one passage
 await H(()=>{window.__cr=[];document.querySelector('#rtChain .rtChainPlay').click()});await p.waitForTimeout(500);
 const pl=await H(()=>{const c=window.__cr[0];return c&&{n:c.notes.length,marks:c.marks.filter(x=>x.lane==='section').map(x=>x.text+'@'+x.t),bars:c.bars,first:Math.min(...c.notes.map(n=>n.t)),stop:document.querySelector('#rtChain .rtChainPlay').textContent}});
 await H(()=>{const b=document.querySelector('#rtChain .rtChainPlay');if(/Stop/.test(b.textContent))b.click()});
 const rL=await H(()=>{const D=window.GuitarLabMotif,c=window.GuitarLabVault.get(window.__rid=document.querySelector('#rvTurnHost')&&window.GuitarLabVault.list()[0].id);return 0});
 ok(pl&&pl.first<.01&&pl.marks.length===4&&pl.marks[0]==='Your riff@0'&&pl.stop==='■ Stop',`${nm}: ▶ Play the chain plays every part one after another (${pl&&pl.n} notes, ${pl&&pl.bars} bars: ${pl&&pl.marks.join(', ')})`);
 const tms=pl.marks.map(x=>+x.split('@')[1]);ok(tms.every((t,i)=>i===0||t>tms[i-1])&&tms.every(t=>Math.abs(t/4-Math.round(t/4))<1e-6),`${nm}: each part starts on a bar line (${tms.join(', ')})`);
 // reorder and take out
 await H(()=>document.querySelector('#rtChain .rtChainItem:nth-child(1) [data-mv="1"]').click());await p.waitForTimeout(200);ch=await chain();
 ok(ch.names[0]===a1.name&&ch.names[1]==='Your riff',`${nm}: → moves your riff later: ${ch.names.join(' → ')}`);
 await H(()=>document.querySelector('#rtChain .rtChainItem:nth-child(2) [data-mv="-1"]').click());await p.waitForTimeout(200);ch=await chain();ok(ch.names[0]==='Your riff',`${nm}: ← moves it back`);
 await H(()=>document.querySelector('#rtChain .rtChainItem:nth-child(3) .rtChainX').click());await p.waitForTimeout(200);ch=await chain();ok(ch.names.join('|')===['Your riff',a1.name,s1.name].join('|'),`${nm}: ✕ takes a part out: ${ch.names.join(' → ')}`);
 await tab('vary');ok((await cards()).find(x=>x.name===v1.name).ch==='+ Chain',`${nm}: its card says + Chain again`);
 // ↻ another take keeps the one in the chain
 await tab('answer');const before2=(await H(()=>{const c=window.__cr;return 0}));await press(a1.name,'.rtAnother');await p.waitForTimeout(500);await H(()=>document.querySelectorAll('#rvTurnHost [data-rt=hear]').forEach(b=>{if(/Stop/.test(b.textContent))b.click()}));
 ok((await cards()).find(x=>x.name===a1.name).ch==='+ Chain'&&(await chain()).names.includes(a1.name),`${nm}: ↻ another take: the chain keeps the take you added, the new take can be added too`);
 // Save as a new riff
 const listN=await H(()=>window.GuitarLabVault.list().length);await H(()=>document.querySelector('#rtChain .rtChainSave').click());await p.waitForTimeout(600);
 const sv=await H(()=>{const l=window.GuitarLabVault.list();const nw=l.find(x=>/· chain$/.test(x.name));const c=nw&&window.GuitarLabVault.get(nw.id);return {n:l.length,c:c&&{name:c.name,marks:c.marks.filter(x=>x.lane==='section').map(x=>x.text),bars:c.bars,notes:c.notes.length}}});
 ok(sv.n===listN+1&&sv.c&&sv.c.marks.join('|')===['Your riff',a1.name,s1.name].join('|'),`${nm}: Save as a new riff: “${sv.c&&sv.c.name}”, ${sv.c&&sv.c.bars} bars, parts marked (${sv.c&&sv.c.marks.join(', ')})`);
 let c=await get();ok(JSON.stringify(c.notes.map(n=>[n.s,n.f,n.t]))===JSON.stringify(before.notes.map(n=>[n.s,n.f,n.t])),`${nm}: your riff is unchanged`);
 // back to the riff: Use as my riff + Undo
 await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(300);await H(()=>{if(!document.querySelector('#rvTurnHost .rtTabs'))document.getElementById('rvTurn').click()});await p.waitForTimeout(400);await tab('answer');
 ch=await chain();ok(ch&&ch.names.length===3,`${nm}: the chain is still there when you come back to the riff`);
 await H(()=>document.querySelector('#rtChain .rtChainUse').click());await p.waitForTimeout(400);c=await get();
 const secs=c.marks.filter(x=>x.lane==='section').map(x=>x.text);ok(c.notes.length>before.notes.length&&secs.includes('Your riff')&&secs.includes(a1.name)&&secs.includes(s1.name),`${nm}: Use as my riff puts the chain on the tab, parts marked (${before.notes.length} → ${c.notes.length} notes; ${secs.join(', ')})`);
 await H(()=>document.getElementById('rvUndo').click());await p.waitForTimeout(300);c=await get();
 ok(JSON.stringify(c.notes.map(n=>[n.s,n.f,n.t]))===JSON.stringify(before.notes.map(n=>[n.s,n.f,n.t]))&&JSON.stringify(c.marks)===JSON.stringify(before.marks),`${nm}: ↶ Undo puts your riff back exactly`);
 // a new chain, then Clear
 await tab('answer');await press((await cards())[0].name,'.rtChainBtn');await p.waitForTimeout(200);ok((await chain()).names.length===2,`${nm}: + Chain starts a new chain`);
 await H(()=>document.querySelector('#rtChain .rtChainClear').click());await p.waitForTimeout(200);ok(!(await chain()),`${nm}: Clear empties it`);
 await tab('section');await press((await cards())[0].name,'.rtChainBtn');await p.waitForTimeout(200);ch=await chain();ok(ch.names.length===1&&!ch.names.includes('Your riff'),`${nm}: a section already has your riff in it, so it starts the chain on its own (${ch.names.join(' → ')}); + Your riff is offered`);
 await H(()=>[...document.querySelectorAll('#rtChain button')].find(b=>b.textContent==='+ Your riff').click());await p.waitForTimeout(200);ok((await chain()).names[0]==='Your riff',`${nm}: + Your riff puts it first`);
 ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
