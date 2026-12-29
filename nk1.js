// nk1 — 13 Dec 2026 (Maddie): Fretboard Explorer "Real neck": a black ebony neck with frets, nut, inlays, string gauges and a 3D tilt,
// on the same buttons (tap, labels, analysis unchanged); Like tab / As you look down at it; Show every note name; Diagram. Desktop + phone.
const {chromium,devices}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1300);const H=(f,a)=>p.evaluate(f,a);
 const open=async()=>{await H(()=>window.GuitarLabStudio.navigate('fretExplorer'));await p.waitForTimeout(600)};await open();
 await H(()=>{window.__plucks=0;const C=window.GuitarLabCore,o=C.pluck;C.pluck=function(){window.__plucks++;return o.apply(this,arguments)}});
 const st=()=>H(()=>{const sc=document.querySelector('.fx-neck-scroll'),pr=[...document.querySelectorAll('[data-nk]')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.textContent);return {cls:sc.className,pressed:pr,undo:document.querySelector('[data-fx-action="undo"]').disabled,store:localStorage.getItem('guitarlab-fret-explorer-v1')}});
 let s=await st();ok(/rn-real/.test(s.cls)&&s.pressed.join('|')==='Real neck|Like tab|Mark',`${nm}: opens on the real neck, high e on top like tab (${s.pressed.join(' · ')})`);
 const look=await H(()=>{const c=document.querySelector('[data-fx-point="2:5"]'),cs=getComputedStyle(c),n=document.querySelector('.fx-neck'),wd=f=>document.querySelector(`[data-fx-point="0:${f}"]`).getBoundingClientRect().width;
  return {bg:cs.backgroundImage.split('gradient').length-1,base:cs.backgroundColor,tf:getComputedStyle(n).transform,w1:wd(1),w12:wd(12),w24:wd(24),cells:document.querySelectorAll('.fx-cell').length,inlay:getComputedStyle(document.querySelector('[data-fx-point="3:5"]')).backgroundImage.includes('radial')}});
 ok(look.cells===150&&look.bg>=8&&look.base==='rgb(26, 20, 17)'&&look.tf!=='none'&&look.inlay,`${nm}: ebony board with strings, frets, grain and a pearl dot at the 5th, tilted in 3D (${look.bg} layers, ${look.base})`);
 ok(look.w1>look.w12&&look.w12>look.w24&&look.w24>=36,`${nm}: frets get narrower up the neck (${look.w1.toFixed(0)} → ${look.w12.toFixed(0)} → ${look.w24.toFixed(0)} px), still easy to tap`);
 // tap a note: it plays, gets a bead, the string rings from that fret to the bridge
 await H(()=>document.querySelector('[data-fx-action="clear"]').click());await p.waitForTimeout(200);
 const cell=await p.$('[data-fx-point="2:2"]');await cell.scrollIntoViewIfNeeded();await cell.click();await p.waitForTimeout(80);
 const t=await H(()=>{const c=document.querySelector('[data-fx-point="2:2"]'),sp=c.querySelector('span'),o=document.querySelector('[data-fx-point="2:9"] span');
  return {sel:c.classList.contains('selected'),txt:sp.textContent,op:+getComputedStyle(sp).opacity,other:+getComputedStyle(o).opacity,ring:[...document.querySelectorAll('.nkx-ring')].map(x=>x.dataset.fxPoint),hit:document.querySelectorAll('.nkx-hit').length,pl:window.__plucks,insp:document.body.textContent.includes('E3')}});
 ok(t.sel&&t.txt==='E'&&t.op===1&&t.pl>=1&&t.insp,`${nm}: tapping the D string at fret 2 plays it and shows an E bead (inspector shows E3)`);
 ok(t.ring.length===22&&t.ring.every(k=>k.startsWith("2:"))&&t.hit===1,`${nm}: the D string rings from fret 2 to the bridge (${t.ring.length} frets${t.ring.length!==22?": "+t.ring.join(" "):""})`);
 ok(t.other===0,`${nm}: other note names stay hidden until you mark them, like a real neck`);
 // show every note name
 await H(()=>{const c=document.getElementById('nkNames');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(250);
 ok(await H(()=>+getComputedStyle(document.querySelector('[data-fx-point="2:9"] span')).opacity)>.5,`${nm}: Show every note name shows them all`);
 // As you look down at it: low E on top
 await H(()=>document.querySelector('[data-nk="flip:1"]').click());await p.waitForTimeout(250);
 const fl=await H(()=>({cls:document.querySelector('.fx-neck-scroll').className,lowTop:document.querySelector('[data-fx-point="0:5"]').getBoundingClientRect().top<document.querySelector('[data-fx-point="5:5"]').getBoundingClientRect().top}));
 ok(/rn-flip/.test(fl.cls)&&fl.lowTop,`${nm}: As you look down at it puts the low E string on top`);
 if(nm==='d'){await p.focus('[data-fx-point="2:5"]');await p.keyboard.press('ArrowUp');ok(await H(()=>document.activeElement.dataset.fxPoint)==='1:5',`${nm}: the up arrow still moves up on the screen (to the A string)`)}
 await H(()=>document.querySelector('[data-nk="flip:0"]').click());await p.waitForTimeout(250);
 ok(await H(()=>document.querySelector('[data-fx-point="5:5"]').getBoundingClientRect().top<document.querySelector('[data-fx-point="0:5"]').getBoundingClientRect().top),`${nm}: Like tab puts the high e back on top`);
 // switches never touch the Explorer's saved notes or its undo
 const before=await st();await H(()=>{document.querySelector('[data-nk="flip:1"]').click()});await p.waitForTimeout(150);await H(()=>{document.querySelector('[data-nk="look:diagram"]').click()});await p.waitForTimeout(250);
 const after=await st();ok(after.store===before.store&&after.undo===before.undo,`${nm}: the look switches leave your notes, saved discoveries and Undo alone`);
 ok(!/rn-real/.test(after.cls)&&await H(()=>getComputedStyle(document.querySelector('[data-fx-point="2:5"]')).backgroundColor!=='rgb(26, 20, 17)'),`${nm}: Diagram brings back the old view`);
 await p.reload();await p.waitForTimeout(1300);await open();s=await st();ok(!/rn-real/.test(s.cls)&&s.pressed.join('|')==='Diagram',`${nm}: the choice is remembered after reloading (${s.pressed.join(' · ')})`);
 await H(()=>document.querySelector('[data-nk="look:real"]').click());await p.waitForTimeout(250);s=await st();ok(/rn-real/.test(s.cls)&&/rn-flip/.test(s.cls)&&/rn-names/.test(s.cls),`${nm}: back to Real neck keeps As you look down at it and note names`);
 ok(await H(()=>document.querySelector('[data-fx-point="2:2"]').classList.contains('selected')),`${nm}: your selected note is still there`);
 ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
 await ctx.close()}
// ---- full screen, sound and drone; then an iPhone 14 held sideways and upright ----
{const ctx=await b.newContext({viewport:{width:1440,height:1000}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('fs PAGEERR '+e.message));
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1300);const H=(f,a)=>p.evaluate(f,a);await H(()=>window.GuitarLabStudio.navigate('fretExplorer'));await p.waitForTimeout(600);
 await H(()=>{window.__pl=[];const C=window.GuitarLabCore,o=C.pluck;C.pluck=function(){window.__pl.push([...arguments]);return o.apply(this,arguments)}});
 // Sound panel: volume, let ring, echo, reverb reach the notes you tap
 await H(()=>document.querySelector('[data-nk="panel:sound"]').click());await p.waitForTimeout(200);
 ok(await H(()=>document.querySelectorAll('.rn-sound input[type=range]').length)===5,'Sound: volume, tone, echo, reverb and drone volume sliders');
 await H(()=>{const set=(k,v)=>{const r=document.querySelector(`[data-nks="${k}"]`);r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}))};set('vol',.5);set('echo',.6);set('verb',.5)});
 await H(()=>document.querySelector('[data-nk="sus:long"]').click());await p.waitForTimeout(150);
 await H(()=>document.querySelector('[data-fx-action="clear"]').click());await p.waitForTimeout(150);
 await H(()=>{window.__pl=[];document.querySelector('[data-fx-point="1:3"]').click()});await p.waitForTimeout(150);
 const pl=await H(()=>window.__pl.map(a=>({m:a[0],dur:a[2],g:a[3],dest:!!(a[4]&&a[4].connect)})));
 ok(pl.length===1&&pl[0].m===48&&Math.abs(pl[0].g-.11)<.001&&pl[0].dur>3&&pl[0].dest,`a tapped note plays at half volume, rings long and goes through the echo and reverb (${JSON.stringify(pl[0]||{})})`);
 // drone on the root, follows the root, stops with Stop all
 await H(()=>{const s=document.getElementById('fx-root');s.value='9';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(250);
 await H(()=>document.querySelector('[data-nk="drone"]').click());await p.waitForTimeout(300);
 ok(await H(()=>window.GuitarLabNeckLook.get().drone)===9,'▶ Drone plays on the root (A)');
 await H(()=>{const s=document.getElementById('fx-root');s.value='2';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(300);
 ok(await H(()=>window.GuitarLabNeckLook.get().drone)===2,'the drone follows when you change the root (D)');
 await H(()=>document.getElementById('stop-all').click());await p.waitForTimeout(300);ok(await H(()=>window.GuitarLabNeckLook.get().drone)===null,'Stop all stops the drone');
 // zoom and Play in the normal view (mouse)
 const w0=await H(()=>document.querySelector('[data-fx-point="0:5"]').getBoundingClientRect().width);await H(()=>document.querySelector('[data-nk="zoom:1"]').click());await p.waitForTimeout(200);
 const w1=await H(()=>document.querySelector('[data-fx-point="0:5"]').getBoundingClientRect().width);ok(w1>w0*1.1,`+ makes the neck bigger (${w0.toFixed(0)} → ${w1.toFixed(0)} px a fret)`);
 await H(()=>document.querySelector('[data-nk="zoom:-1"]').click());await p.waitForTimeout(150);
 await H(()=>document.querySelector('[data-nk="mode:play"]').click());await p.waitForTimeout(150);await H(()=>{window.__pl=[]});
 const pc=await p.$('[data-fx-point="4:5"]');await pc.scrollIntoViewIfNeeded();await pc.click();await p.waitForTimeout(200);
 ok(await H(()=>window.__pl.length===1&&!document.querySelector('[data-fx-point="4:5"]').classList.contains('selected')),'Play with a mouse: a click plays the note without marking it');
 await H(()=>document.querySelector('[data-nk="mode:mark"]').click());await p.waitForTimeout(150);
 // full screen on a desktop
 await H(()=>document.querySelector('[data-nk="full:1"]').click());await p.waitForTimeout(400);
 let fs=await H(()=>{const r=document.querySelector('#fretExplorer.rn-fs .fl-neck-column').getBoundingClientRect(),g=window.GuitarLabNeckLook.get();return {r:[r.x,r.y,r.width,r.height].map(Math.round),n:g.n,win:g.win,lock:document.documentElement.classList.contains('rn-fs-on')}});
 ok(fs.r.join()==='0,0,1440,1000'&&fs.lock&&fs.n>=12,`⤢ Full screen fills the window (${fs.r.join(' ')}, frets open–${fs.n})`);
 await H(()=>document.querySelector('[data-nk="win:1"]').click());await p.waitForTimeout(200);fs=await H(()=>window.GuitarLabNeckLook.get());ok(fs.win>0,`› moves up the neck (from fret ${fs.win})`);
 // the info window (15 Dec 2026): Enter lays the Explorer's note inspector and analysis over the neck; Backspace goes back; typing a name is not a shortcut
 {const st=()=>H(()=>({info:!!document.querySelector('#fretExplorer .rn-info'),ins:!!document.querySelector('.rn-info .fl-inspector'),ws:!!document.querySelector('.rn-info .fx-workspace'),fs:!!document.querySelector('#fretExplorer.rn-fs'),sel:document.querySelectorAll('#fretExplorer .fx-cell.selected').length,root:document.getElementById('fx-root').value}));
  await H(()=>document.querySelector('[data-fx-point="1:3"]').click());await H(()=>document.querySelector('[data-fx-point="2:2"]').click());await p.waitForTimeout(150);const s0=await st();
  await p.keyboard.press('Enter');await p.waitForTimeout(300);const s1=await st();
  ok(s1.info&&s1.ins&&s1.ws&&s1.fs&&s1.sel===s0.sel,`Enter in full screen opens what your notes can be over the neck (inspector ${s1.ins}, analysis ${s1.ws}), the focused fret is not toggled (${s0.sel} → ${s1.sel})`);
  await H(()=>document.querySelector('.rn-info [data-fx-root="9"]').click());await p.waitForTimeout(250);const s2=await st();ok(s2.info&&s2.root==='9','its buttons work and it stays open (twelve ways → root A)');
  await p.click('.rn-info [data-flearn-open="chords"]');await p.waitForTimeout(400);const dl=await H(()=>!!document.querySelector('dialog[open]'));await p.keyboard.press('Escape');await p.waitForTimeout(250);const s3=await st();
  ok(dl&&s3.info&&s3.fs,'the chord browser opens over it and Esc closes only the browser');
  await p.focus('#fx-save-name');await p.keyboard.type('ab');await p.keyboard.press('Backspace');const nmv=await H(()=>document.getElementById('fx-save-name').value);ok(nmv==='a'&&(await st()).info,'Backspace while typing a name just deletes a letter');
  await H(()=>document.activeElement.blur());await p.keyboard.press('Backspace');await p.waitForTimeout(250);const s4=await st();ok(!s4.info&&s4.fs&&s4.sel===s0.sel,'Backspace goes back to the neck, still full screen, notes kept');
  await p.keyboard.press('Enter');await p.waitForTimeout(250);await p.keyboard.press('Escape');await p.waitForTimeout(250);const s5=await st();ok(!s5.info&&s5.fs,'Esc closes the info window first');}
 await p.keyboard.press('Escape');await p.waitForTimeout(250);ok(await H(()=>!document.querySelector('#fretExplorer.rn-fs')&&!document.documentElement.classList.contains('rn-fs-on')),'Esc leaves full screen');
 await p.reload();await p.waitForTimeout(1300);ok(await H(()=>JSON.parse(localStorage.getItem('guitarlab-neck-look-v1')).fx.vol)===.5,'sound settings are remembered');
 await ctx.close()}
for(const dev of ['iPhone 14 landscape','iPhone 14']){const ctx=await b.newContext({...devices[dev]});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(dev+' PAGEERR '+e.message));
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1300);const H=(f,a)=>p.evaluate(f,a);await H(()=>window.GuitarLabStudio.navigate('fretExplorer'));await p.waitForTimeout(600);
 await H(()=>document.querySelector('[data-fx-action="clear"]').click());await p.waitForTimeout(150);
 await H(()=>document.querySelector('[data-nk="full:1"]').click());await p.waitForTimeout(400);
 const g=await H(()=>{const col=document.querySelector('#fretExplorer.rn-fs .fl-neck-column'),r=col.getBoundingClientRect(),cells=[...document.querySelectorAll('.fx-cell')].filter(c=>c.offsetParent).map(c=>c.getBoundingClientRect()),bar=document.querySelector('.rn-fsbar');
  return {r:[r.x,r.y,r.width,r.height].map(Math.round),vw:innerWidth,vh:innerHeight,rot:getComputedStyle(col).transform!=='none',n:window.GuitarLabNeckLook.get().n,cells:cells.length,min:Math.round(Math.min(...cells.map(c=>Math.min(c.width,c.height)))),barFits:bar.scrollWidth<=bar.clientWidth+1,sw:document.documentElement.scrollWidth}});
 ok(g.r.join()===[0,0,g.vw,g.vh].join()&&g.sw<=g.vw+1,`${dev}: full screen covers the whole screen (${g.vw}×${g.vh}), no sideways scroll`);
 ok(g.n>=8&&g.cells===(g.n+1)*6&&g.min>=33,`${dev}: open to fret ${g.n} on screen, every fret at least ${g.min} px to tap`);
 ok(g.barFits,`${dev}: the controls fit in one row`);
 ok(dev==='iPhone 14'?g.rot:!g.rot,`${dev}: ${dev==='iPhone 14'?'held upright it turns sideways, so it works even with the screen locked':'sideways it sits straight'}`);
 await H(()=>{window.__n=0;const C=window.GuitarLabCore,o=C.pluck;C.pluck=function(){window.__n++;return o.apply(this,arguments)}});
 await (await p.$('[data-fx-point="3:4"]')).tap();await p.waitForTimeout(200);
 const t=await H(()=>({n:window.__n,read:document.querySelector('.rn-read').textContent,sel:document.querySelector('[data-fx-point="3:4"]').classList.contains('selected')}));
 ok(t.n===1&&t.sel&&/^B3 · string 3, fret 4/.test(t.read),`${dev}: tapping the G string at fret 4 plays B3 and says so (${t.read})`);
 await H(()=>document.querySelector('[data-nk="panel:root"]').click());await p.waitForTimeout(150);await H(()=>document.querySelector('[data-nk="root:7"]').click());await p.waitForTimeout(250);
 ok(await H(()=>document.getElementById('fx-root').value)==='7'&&/3 of G/.test(await H(()=>document.querySelector('.rn-read').textContent)),`${dev}: Root: G from full screen (B is the 3 of G)`);
 // the scale overlay from full screen (15 Dec 2026): Scale opens the Explorer's scales, the pick shows on the neck and full screen stays
 await H(()=>document.querySelector('[data-nk="panel:scale"]').click());await p.waitForTimeout(150);
 const sp=await H(()=>({n:document.querySelectorAll('.rn-scalepop [data-nk^="scale:"]').length,first:document.querySelector('.rn-scalepop [data-nk^="scale:"]')?.textContent}));
 await H(()=>[...document.querySelectorAll('.rn-scalepop [data-nk^="scale:"]')].find(b=>b.textContent==='Minor pentatonic').click());await p.waitForTimeout(300);
 const sc=await H(()=>{const ins=[...document.querySelectorAll('#fretExplorer .fx-cell.in-scale')],ok=new Set([7,10,0,2,5]),N=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],T=[40,45,50,55,59,64];
  const bar=document.querySelector('.rn-fsbar');return {v:document.getElementById('fx-overlay').value,fs:document.getElementById('fretExplorer').classList.contains('rn-fs'),lab:document.querySelector('[data-nk="panel:scale"]').textContent,n:ins.length,bad:ins.filter(c=>{const [st,f]=c.dataset.fxPoint.split(':').map(Number);return !ok.has((T[st]+f)%12)}).length,fits:bar.scrollWidth<=bar.clientWidth+1,pop:!!document.querySelector('.rn-scalepop')}});
 ok(sp.n===14&&sp.first==='No overlay'&&sc.v==='Minor pentatonic'&&sc.fs&&sc.lab==='Scale: Min. pent.'&&sc.n>0&&!sc.bad&&!sc.pop&&sc.fits,`${dev}: Scale from full screen: ${sp.n} choices, G minor pentatonic glows on ${sc.n} frets (${sc.bad} wrong), still full screen, ${sc.lab}, the bar still fits`);
 // ⓘ opens the info window on a phone (no Enter key) and Back to the neck closes it
 await H(()=>document.querySelector('[data-nk="info:1"]').click());await p.waitForTimeout(300);
 const inf=await H(()=>{const b=document.querySelector('.rn-info');if(!b)return null;const r=b.getBoundingClientRect(),body=b.querySelector('.rn-info-body');return {cover:Math.round(r.width)===innerWidth&&Math.round(r.height)===innerHeight,ins:!!b.querySelector('.fl-inspector'),scroll:body.scrollHeight>body.clientHeight,side:document.documentElement.scrollWidth<=innerWidth+1}});
 await H(()=>document.querySelector('.rn-info [data-nk="info:0"]').click());await p.waitForTimeout(250);const gone=await H(()=>!document.querySelector('.rn-info')&&!!document.querySelector('#fretExplorer.rn-fs'));
 ok(inf&&inf.cover&&inf.ins&&inf.scroll&&inf.side&&gone,`${dev}: ⓘ lays what your notes can be over the whole screen (scrolls, no sideways scroll), Back to the neck closes it`);
 // several fingers at once mark several notes (Mark)
 const tp=(sel,id,type='pointerdown')=>H(([sel,id,type])=>{const c=document.querySelector(sel),r=c.getBoundingClientRect();const ev=new PointerEvent(type,{pointerId:id,pointerType:'touch',isPrimary:id===1,clientX:r.x+r.width/2,clientY:r.y+r.height/2,bubbles:true,cancelable:true});(type==='pointermove'?document:c).dispatchEvent(ev)},[sel,id,type]);
 await H(()=>document.querySelector('[data-fx-action="clear"]').click());await p.waitForTimeout(150);
 await tp('[data-fx-point="1:3"]',1);await tp('[data-fx-point="2:2"]',2);await tp('[data-fx-point="3:0"]',3);await p.waitForTimeout(200);
 ok(await H(()=>['1:3','2:2','3:0'].every(k=>document.querySelector(`[data-fx-point="${k}"]`).classList.contains('selected'))),`${dev}: three fingers at once mark three notes`);
 // Play: a touch guitar
 await H(()=>document.querySelector('[data-nk="mode:play"]').click());await p.waitForTimeout(200);
 await H(()=>document.querySelector('[data-fx-action="clear"]').click());await p.waitForTimeout(150);
 await H(()=>{window.__n=0});const before=await H(()=>localStorage.getItem('guitarlab-fret-explorer-v1'));
 // These fingers are simultaneous: separate driver round trips can outlive
 // the neck's 480 ms flash and 1.2 s recent-note readout under browser load.
 const pl=await H(async()=>{window.__n=0;
  for(const[k,id]of[['1:3',11],['2:2',12],['3:0',13]]){const c=document.querySelector(`[data-fx-point="${k}"]`),r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:id,pointerType:'touch',isPrimary:false,clientX:r.x+r.width/2,clientY:r.y+r.height/2,bubbles:true,cancelable:true}))}
  await new Promise(resolve=>setTimeout(resolve,250));
  return {n:window.__n,read:document.querySelector('.rn-read').textContent,press:document.querySelectorAll('.nkx-press').length,sel:document.querySelectorAll('.fx-cell.selected').length}});
 ok(pl.n===3&&pl.press===3&&pl.sel===0&&/C3/.test(pl.read)&&/E3/.test(pl.read)&&/G3/.test(pl.read)&&/· C\b/.test(pl.read),`${dev}: Play: three fingers sound a C chord together and it says so, nothing gets marked (${pl.read})`);
 ok(await H(()=>localStorage.getItem('guitarlab-fret-explorer-v1'))===before,`${dev}: Play leaves your marked notes and saved discoveries alone`);
 ['pointerup'].forEach(()=>{});await tp('[data-fx-point="1:3"]',11,'pointerup');await tp('[data-fx-point="2:2"]',12,'pointerup');await tp('[data-fx-point="3:0"]',13,'pointerup');
 await H(()=>{window.__n=0});await tp('[data-fx-point="0:3"]',21);for(const k of ['1:3','2:2','3:0','4:1','5:0'])await tp(`[data-fx-point="${k}"]`,21,'pointermove');await tp('[data-fx-point="5:0"]',21,'pointerup');await p.waitForTimeout(150);
 ok(await H(()=>window.__n)===6,`${dev}: dragging across the strings strums all six (${await H(()=>window.__n)})`);
 // zoom
 const n0=await H(()=>window.GuitarLabNeckLook.get().n);await H(()=>document.querySelector('[data-nk="zoom:1"]').click());await p.waitForTimeout(200);const n1=await H(()=>window.GuitarLabNeckLook.get().n);
 await H(()=>document.querySelector('[data-nk="zoom:-1"]').click());await p.waitForTimeout(100);await H(()=>document.querySelector('[data-nk="zoom:-1"]').click());await p.waitForTimeout(200);const n2=await H(()=>window.GuitarLabNeckLook.get().n);
 ok(n1<n0&&n2>n0,`${dev}: + zooms in (${n0} → ${n1} frets), − zooms out (${n2} frets)`);
 await H(()=>document.querySelector('[data-nk="zoom:1"]').click());await H(()=>document.querySelector('[data-nk="mode:mark"]').click());await p.waitForTimeout(150);
 await H(()=>document.querySelector('[data-nk="full:0"]').click());await p.waitForTimeout(250);ok(await H(()=>!document.querySelector('#fretExplorer.rn-fs')),`${dev}: ✕ closes full screen`);
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
