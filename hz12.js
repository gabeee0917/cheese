const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
await p.evaluate(()=>{document.getElementById('hzText').value='5 3 1 5 6 5';document.getElementById('hzApply').click()});await p.waitForTimeout(300);
const N=()=>p.evaluate(()=>{const {hz}=GuitarLabHzDebug();let t=hz.lead||0;return hz.notes.map(n=>{const s=`${n.m}s${n.s}f${n.f}@${+t.toFixed(3)}x${n.len}${n.ring?'r'+n.ring:''}`;t+=n.len+(n.gap||0);return s}).join(' | ')});
const S=()=>p.evaluate(()=>document.getElementById('hzStatus').textContent);
// 1 stretch note 1 over the next two (different strings) -> rings
await p.locator('#hzTLScroll').scrollIntoViewIfNeeded();const box=await p.locator('#hzTLSvg .tl-note:not(.x)[data-i="0"] .tl-box').boundingBox();await p.mouse.click(box.x+6,box.y+6);await p.waitForTimeout(100);
let h=await p.locator('#hzTLSvg .tl-note:not(.x)[data-i="0"] .tl-handle[data-side="r"]').boundingBox();const ppb=await p.evaluate(()=>GuitarLabHzDebug().hz.ppbNow);
await p.mouse.move(h.x+5,h.y+9);await p.mouse.down();await p.mouse.move(h.x+5+ppb,h.y+9,{steps:4});await p.mouse.move(h.x+5+ppb*2,h.y+9,{steps:4});await p.mouse.up();await p.waitForTimeout(150);
console.log('1 ring over:',await N(),'|',await S());console.log('  ring tail drawn:',await p.evaluate(()=>document.querySelectorAll('#hzTLSvg .tl-ringtail').length));
// 2 shift-stretch pushes instead
await p.keyboard.press('Control+z');await p.waitForTimeout(100);await p.mouse.click(box.x+6,box.y+6);h=await p.locator('#hzTLSvg .tl-note:not(.x)[data-i="0"] .tl-handle[data-side="r"]').boundingBox();await p.keyboard.down('Shift');await p.mouse.move(h.x+5,h.y+9);await p.mouse.down();await p.mouse.move(h.x+5+ppb,h.y+9,{steps:5});await p.mouse.up();await p.keyboard.up('Shift');await p.waitForTimeout(150);console.log('2 shift = push:',await N());
await p.keyboard.press('Control+z');await p.waitForTimeout(100);
// 3 the playback creation: ring lengths and let-ring
console.log('3 creation durations (let ring on):',await p.evaluate(()=>{const c=hzCreationProbe();return c}).catch(async()=>await p.evaluate(()=>{return 'n/a'})));
// 4 move a note earlier into the previous note's sound -> previous rings
const b4=await p.locator('#hzTLSvg .tl-note:not(.x)[data-i="4"] .tl-box').boundingBox();await p.mouse.move(b4.x+6,b4.y+6);await p.mouse.down();await p.mouse.move(b4.x+6-ppb*.5,b4.y+6,{steps:5});await p.mouse.up();await p.waitForTimeout(150);console.log('4 moved note 5 half a beat earlier:',await N());
// 5 engine holds the ringing note under the next shapes
await p.keyboard.press('Control+z');await p.evaluate(()=>{const {hz}=GuitarLabHzDebug();hz.notes[0].ring=3;document.getElementById('hzRhythm').dispatchEvent(new Event('change'))});await p.click('#hzGo');await p.waitForTimeout(500);
console.log('5 shapes hold the ringing string:',await p.evaluate(()=>{const {hz,opt,ensure}=GuitarLabHzDebug();ensure(opt);const sh=opt.slots.flatMap(s=>s.shapes);const n0=hz.notes[0];return sh.slice(0,4).map((x,i)=>i+':'+x.kind+':'+(x.frets[n0.s]===n0.f?'held':'no')+(x.held||[]).join('')).join(' ')}));
console.log('  tab:\n'+await p.evaluate(()=>document.querySelector('.hzTabPre').textContent));
// 6 slide-in handle
await p.locator('#hzTLSvg .tl-note:not(.x)[data-i="2"] .tl-box').scrollIntoViewIfNeeded();const bb=await p.locator('#hzTLSvg .tl-note:not(.x)[data-i="2"] .tl-box').boundingBox();await p.mouse.click(bb.x+6,bb.y+6);await p.click('#hzArtRow .hzTechTab[data-tg="common"]');await p.click('#hzTechRow [data-art="slin"]');await p.waitForTimeout(100);
console.log('6 slide-in handles:',await p.evaluate(()=>[...document.querySelectorAll('#hzGestSvg .gs-h')].map(h=>h.dataset.k).join(',')),'| rows:',await p.evaluate(()=>[...document.querySelectorAll('#hzTechExtra .hzExRow>span')].map(s=>s.textContent).join(', ')));
await p.locator('#hzGestSvg').scrollIntoViewIfNeeded();const c=await p.locator('#hzGestSvg .gs-h[data-k="si"] circle').boundingBox();await p.mouse.move(c.x+c.width/2,c.y+c.height/2);await p.mouse.down();await p.mouse.move(c.x+c.width/2+60,c.y+c.height/2,{steps:5});await p.mouse.up();await p.waitForTimeout(120);
await p.click('#hzTechExtra button:has-text("7 frets")');await p.waitForTimeout(80);console.log('  slide-in timing:',await p.evaluate(()=>JSON.stringify(GuitarLabHzDebug().hz.notes[2].x)));
// 7 real acoustic samples load and play
await p.click('#hzEdPlay');await p.waitForTimeout(2500);console.log('7 samples:',await p.evaluate(()=>{const st=window.GuitarLabVault._state();return 'playing '+window.GuitarLabVault.isPlayingExt()}),await p.evaluate(()=>{const B=window.GL_BAND;return Object.keys(B.meta).filter(k=>B.meta[k].grp==='ga').map(k=>B.meta[k].root).join(',')}));await p.click('#hzEdPlay');
console.log('  let ring button:',await p.evaluate(()=>document.getElementById('hzEdRing').className));
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
