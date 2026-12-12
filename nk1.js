// nk1 — 13 Dec 2026 (Maddie): Fretboard Explorer "Real neck": a black ebony neck with frets, nut, inlays, string gauges and a 3D tilt,
// on the same buttons (tap, labels, analysis unchanged); Like tab / As you look down at it; Show every note name; Diagram. Desktop + phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1300);const H=(f,a)=>p.evaluate(f,a);
 const open=async()=>{await H(()=>window.GuitarLabStudio.navigate('fretExplorer'));await p.waitForTimeout(600)};await open();
 await H(()=>{window.__plucks=0;const C=window.GuitarLabCore,o=C.pluck;C.pluck=function(){window.__plucks++;return o.apply(this,arguments)}});
 const st=()=>H(()=>{const sc=document.querySelector('.fx-neck-scroll'),pr=[...document.querySelectorAll('[data-nk]')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.textContent);return {cls:sc.className,pressed:pr,undo:document.querySelector('[data-fx-action="undo"]').disabled,store:localStorage.getItem('guitarlab-fret-explorer-v1')}});
 let s=await st();ok(/nk-real/.test(s.cls)&&s.pressed.join('|')==='Real neck|Like tab',`${nm}: opens on the real neck, high e on top like tab (${s.pressed.join(' · ')})`);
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
 ok(/nk-flip/.test(fl.cls)&&fl.lowTop,`${nm}: As you look down at it puts the low E string on top`);
 if(nm==='d'){await p.focus('[data-fx-point="2:5"]');await p.keyboard.press('ArrowUp');ok(await H(()=>document.activeElement.dataset.fxPoint)==='1:5',`${nm}: the up arrow still moves up on the screen (to the A string)`)}
 await H(()=>document.querySelector('[data-nk="flip:0"]').click());await p.waitForTimeout(250);
 ok(await H(()=>document.querySelector('[data-fx-point="5:5"]').getBoundingClientRect().top<document.querySelector('[data-fx-point="0:5"]').getBoundingClientRect().top),`${nm}: Like tab puts the high e back on top`);
 // switches never touch the Explorer's saved notes or its undo
 const before=await st();await H(()=>{document.querySelector('[data-nk="flip:1"]').click()});await p.waitForTimeout(150);await H(()=>{document.querySelector('[data-nk="look:diagram"]').click()});await p.waitForTimeout(250);
 const after=await st();ok(after.store===before.store&&after.undo===before.undo,`${nm}: the look switches leave your notes, saved discoveries and Undo alone`);
 ok(!/nk-real/.test(after.cls)&&await H(()=>getComputedStyle(document.querySelector('[data-fx-point="2:5"]')).backgroundColor!=='rgb(26, 20, 17)'),`${nm}: Diagram brings back the old view`);
 await p.reload();await p.waitForTimeout(1300);await open();s=await st();ok(!/nk-real/.test(s.cls)&&s.pressed.join('|')==='Diagram',`${nm}: the choice is remembered after reloading (${s.pressed.join(' · ')})`);
 await H(()=>document.querySelector('[data-nk="look:real"]').click());await p.waitForTimeout(250);s=await st();ok(/nk-real/.test(s.cls)&&/nk-flip/.test(s.cls)&&/nk-names/.test(s.cls),`${nm}: back to Real neck keeps As you look down at it and note names`);
 ok(await H(()=>document.querySelector('[data-fx-point="2:2"]').classList.contains('selected')),`${nm}: your selected note is still there`);
 ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
