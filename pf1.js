// pf1 — 4 Dec 2026 (Maddie): fingerstyle percussion in the Riff Vault: a Perc. row under the tab (thumb slap / palm hit / body knock),
// and an index brush (down / up) for one or several selected notes. Desktop + phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};const OUT=(process.env.GL_SHOTS||require('os').tmpdir());
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});const H=(f,a)=>p.evaluate(f,a);
 const id=await H(()=>window.GuitarLabVault.importCreation(window.GL_RIFF_CORPUS.find(x=>x.tag==='chords')));
 await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(300);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(500);
 const get=()=>H(id=>JSON.parse(JSON.stringify(window.GuitarLabVault.get(id))),id);
 ok(await H(()=>[...document.querySelectorAll('#rvSvg .rv-lanelab')].some(t=>/Perc\./.test(t.textContent))&&!!document.querySelector('#rvSvg .rv-perclane')),`${nm}: a Perc. row under the tab`);
 // tap the Perc. row at beat 2 → a thumb slap, selected, with its panel
 await H(()=>document.querySelector('#rvSvg .rv-perclane').scrollIntoView({block:'center'}));await p.waitForTimeout(200);
 // where beat q sits on screen: scroll the tab sideways if needed (phone), then read the Perc. row and string positions
 // ...and wait until the page has stopped scrolling before reading positions (a smooth scroll still moving under the suite's load made the tap miss on the phone, 24 Dec 2026)
 const at=(q,s)=>H(async([q,s,id])=>{const sc=document.getElementById('rvScroll'),z=window.GuitarLabVault.get(id).view.zoom,want=80+q*z,r=sc.getBoundingClientRect();
  if(want-sc.scrollLeft<70||want-sc.scrollLeft>r.width-30)sc.scrollLeft=Math.max(0,want-r.width/2);
  const frame=()=>new Promise(res=>requestAnimationFrame(()=>res()));let last=null;
  for(let k=0;k<40;k++){await frame();const t=document.querySelector('#rvSvg .rv-perclane').getBoundingClientRect().top+'|'+sc.scrollLeft+'|'+scrollY;if(t===last)break;last=t}
  const svg=document.getElementById('rvSvg').getBoundingClientRect(),lane=document.querySelector('#rvSvg .rv-perclane').getBoundingClientRect();
  return {x:svg.left+want-sc.scrollLeft,y:s==null?lane.top+lane.height/2:svg.top+194+(5-s)*26}},[q,s,id]);
 let P=await at(1);await p.mouse.click(P.x,P.y);await p.waitForTimeout(250);
 let c=await get();ok(c.perc&&c.perc.length===1&&c.perc[0].k==='slap'&&Math.abs(c.perc[0].t-1)<.01,`${nm}: tapping the row adds a thumb slap on beat 2 (${JSON.stringify(c.perc)})`);
 ok(await H(()=>/Thumb slap/.test(document.getElementById('rvPanel').textContent)&&document.querySelectorAll('[data-perck]').length===3),`${nm}: its panel: Thumb slap · Palm hit · Body knock`);
 ok(await H(()=>!document.getElementById('rvDesel').disabled),`${nm}: ✕ Deselect lights up for a selected hit`);
 await H(()=>document.querySelector('[data-perck="palm"]').click());await p.waitForTimeout(200);c=await get();
 ok(c.perc[0].k==='palm'&&await H(()=>!!document.querySelector('#rvSvg .rv-ph.palm.on')),`${nm}: change it to a palm hit`);
 // next tap uses the last kind
 P=await at(3);await p.mouse.click(P.x,P.y);await p.waitForTimeout(250);c=await get();ok(c.perc.length===2&&c.perc[1].k==='palm',`${nm}: the next tap adds the kind you chose last (palm)`);
 const bars0=c.bars,music=await H(id=>{const c=window.GuitarLabVault.get(id);return Math.ceil((Math.max(...c.notes.map(n=>n.t+(n.d||0)))-1e-6)/4)},id);
 await H(()=>document.getElementById('rvPercBars').click());await p.waitForTimeout(250);c=await get();
 ok(c.perc.filter(h=>h.k==='palm'&&Math.abs((h.t%4)-3)<.01).length===music&&c.bars===bars0,`${nm}: Copy to every bar puts it in each of the ${music} bars with music, and adds no empty bars (${c.perc.length} hits, ${bars0} → ${c.bars} bars)`);
 const n1=c.perc.length;await H(()=>document.getElementById('rvScroll').focus());await p.keyboard.press('Delete');await p.waitForTimeout(200);c=await get();
 ok(c.perc.length===n1-1,`${nm}: Delete removes the selected hit (${n1} → ${c.perc.length})`);
 await H(()=>document.getElementById('rvUndo').click());await p.waitForTimeout(200);c=await get();ok(c.perc.length===n1,`${nm}: ↶ Undo brings it back`);
 // drag a hit half a beat later
 await p.waitForTimeout(450);const zh=await H(id=>window.GuitarLabVault.get(id).view.zoom/2,id);P=await at(1.25);
 await p.mouse.move(P.x-zh/2,P.y);await p.mouse.down();await p.mouse.move(P.x,P.y,{steps:4});await p.mouse.move(P.x+zh/2,P.y,{steps:4});await p.mouse.up();await p.waitForTimeout(250);c=await get();
 ok(c.perc.some(h=>Math.abs(h.t-1.5)<.01)&&!c.perc.some(h=>Math.abs(h.t-1)<.01),`${nm}: drag a hit to move it (beat 2 → 2&)`);
 // index brush on a chord: select all, Fingerstyle → Index brush down
 await H(()=>document.getElementById('rvScroll').focus());await p.keyboard.press('Control+a');await p.waitForTimeout(150);
 await H(()=>{const d=document.getElementById('rvTechD');if(d)d.open=true;document.querySelector('[data-pal="finger"]').click()});await p.waitForTimeout(200);
 const pal=await H(()=>[...document.querySelectorAll('#rvPalette button')].map(b=>b.textContent.trim()).join(' | '));
 ok(/brush/i.test(pal)&&/Percussive/i.test(pal),`${nm}: Techniques → Fingerstyle: ${pal.slice(0,120)}`);
 await H(()=>[...document.querySelectorAll('#rvPalette button')].find(b=>/brush down/i.test(b.textContent+b.title+(b.getAttribute('aria-label')||''))).click());await p.waitForTimeout(250);c=await get();
 ok(c.notes.length>3&&c.notes.every(n=>n.x&&n.x.brush==='d'),`${nm}: Index brush down on every selected note (${c.notes.length})`);
 ok(await H(()=>document.querySelectorAll('#rvSvg .rv-brush').length>0&&[...document.querySelectorAll('#rvSvg .rv-brushlab')].every(t=>t.textContent==='i')),`${nm}: drawn on the tab as a brush arrow marked i`);
 // a single note: brush up
 await H(()=>document.getElementById('rvScroll').focus());await p.keyboard.press('Escape');
 const one=await H(id=>{const c=window.GuitarLabVault.get(id);return c.notes[0]},id);
 P=await at(one.t,one.s);await p.mouse.click(P.x+1,P.y);await p.waitForTimeout(200);
 await H(()=>[...document.querySelectorAll('#rvPalette button')].find(b=>/brush up/i.test(b.textContent+b.title+(b.getAttribute('aria-label')||''))).click());await p.waitForTimeout(200);c=await get();
 ok(c.notes.filter(n=>n.x&&n.x.brush==='u').length===1,`${nm}: brush up on just one selected note`);
 // the i key brushes down (the one-key shortcut), and again takes it off
 const cnt=(c,v)=>c.notes.filter(n=>n.x&&n.x.brush===v).length;
 await H(()=>document.getElementById('rvScroll').focus());await p.keyboard.press('i');await p.waitForTimeout(150);c=await get();const u1=cnt(c,'u'),d1=cnt(c,'d');
 await p.keyboard.press('i');await p.waitForTimeout(150);c=await get();const d2=cnt(c,'d');
 ok(u1===0&&d1===c.notes.length&&d2===d1-1,`${nm}: the i key brushes the selected note down, and again takes it off (${d1} → ${d2} brushed down)`);
 // plays (no errors), and the text tab has a Perc line
 await H(()=>document.getElementById('rvPlay').click());await p.waitForTimeout(1200);await H(()=>document.getElementById('rvPlay').click());
 const tab=await H(id=>window.GuitarLabVault.tabOf(window.GuitarLabVault.get(id)),id);
 ok(/^P\s+.*X/m.test(tab)&&/P row \(percussion\)/.test(tab)&&/i↓/.test(tab),`${nm}: the text tab has a P row, brush marks and a key: “${(tab.split('\n').find(l=>/^P\s/.test(l))||'').slice(0,60)}”`);
 await p.waitForTimeout(1200);await p.reload();await p.waitForTimeout(1500);c=await H(id=>JSON.parse(localStorage.getItem('guitarlab-vault-v1')).items.find(x=>x.id===id),id);ok(c.perc.length===n1&&c.notes.some(n=>n.x&&n.x.brush),`${nm}: hits and brushes are still there after reloading`);
 await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(300);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(400);
 ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
 await H(()=>document.querySelector('#rvSvg .rv-perclane').scrollIntoView({block:'center'}));await p.screenshot({path:OUT+'/pf1-'+nm+'.png'});
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
