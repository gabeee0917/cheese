const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
await p.evaluate(()=>{document.getElementById('hzText').value='5 6 5 3 2 1:2';document.getElementById('hzApply').click()});await p.waitForTimeout(300);
const N=()=>p.evaluate(()=>GuitarLabHzDebug().hz.notes.map(n=>`${n.m}s${n.s}f${n.f}${n.conn?'['+n.conn+']':''}${n.slin?' in'+n.slin:''}${n.slout?' out'+n.slout:''}${n.bend?' b'+n.bend:''}${n.vib?' vib':''}`).join(' | '));
console.log('no selection hint:',await p.evaluate(()=>document.getElementById('hzNoteTools').className+' :: '+document.getElementById('hzSelLabel').textContent));
const pick=async k=>{await p.locator('#hzTLSvg').scrollIntoViewIfNeeded();const bb=await p.locator(`#hzTLSvg .tl-note[data-i="${k}"] .tl-box`).boundingBox();await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(120)};
const conn=async k=>{await p.click(`#hzArtRow [data-conn="${k}"]`);await p.waitForTimeout(120);return p.evaluate(()=>document.getElementById('hzStatus').textContent)};
const labels=()=>p.evaluate(()=>[...document.querySelectorAll('#hzArtRow [data-conn]')].map(b=>b.textContent+(b.disabled?'(off)':'')+(b.classList.contains('on')?'*':'')).join(' | '));
console.log('before:',await N());
await pick(0);console.log('note 1 buttons:',await labels());console.log(' ->',await conn('h'));
await pick(1);console.log('note 2 buttons:',await labels());console.log(' ->',await conn('h'));
await pick(2);console.log(' slide ->',await conn('sl'));
await pick(3);console.log(' shift ->',await conn('ss'));
await pick(4);console.log('note 5 buttons:',await labels());await p.evaluate(()=>{const b=document.querySelector('#hzArtRow [data-conn="tie"]');b.disabled=false;b.click()});await p.waitForTimeout(100);console.log(' tie on different notes ->',await p.evaluate(()=>document.getElementById('hzStatus').textContent));
await pick(5);console.log('last note buttons:',await labels());
// techniques
await pick(0);await p.click('#hzArtRow [data-art="slin"]');await pick(5);await p.click('#hzArtRow [data-art="slout"]');await p.click('#hzArtRow [data-art="vib"]');
await pick(3);await p.click('#hzArtRow [data-art="bend"]');await p.waitForTimeout(80);console.log('bend label:',await p.evaluate(()=>document.querySelector('#hzArtRow [data-art="bend"]').textContent));await p.click('#hzArtRow [data-art="bend"]');await p.waitForTimeout(80);console.log('bend label 2:',await p.evaluate(()=>document.querySelector('#hzArtRow [data-art="bend"]').textContent));
// keyboard shortcuts
await pick(4);await p.keyboard.press('v');await p.waitForTimeout(80);await p.keyboard.press('v');await p.waitForTimeout(80);await p.keyboard.press('s');await p.waitForTimeout(120);
console.log('after:',await N());
console.log('drawn:',await p.evaluate(()=>({arcs:document.querySelectorAll('#hzTLSvg .tl-arc').length,slides:document.querySelectorAll('#hzTLSvg .tl-slide').length,vib:document.querySelectorAll('#hzTLSvg .tl-vib').length,bend:document.querySelectorAll('#hzTLSvg .tl-bend').length,labels:[...document.querySelectorAll('#hzTLSvg .tl-hp')].map(t=>t.textContent).join(','),frets:[...document.querySelectorAll('#hzTLSvg .tl-fret')].map(t=>t.textContent).join(',')})));
// arrangement keeps hammer/slide notes on one string
for(const tex of ['Smart mix','Full chords','Triads','Shells','3rds & 6ths']){await p.evaluate(t=>[...document.querySelectorAll('.hzArrChip')].find(c=>c.textContent===t).click(),tex);await p.waitForTimeout(100);
 console.log(tex.padEnd(12),await p.evaluate(()=>{const {hz,ensure}=GuitarLabHzDebug();let bad=0,tot=0;Object.values(hz.opts).forEach(l=>(l||[]).forEach(o=>{ensure(o);const notes=o.segs.flatMap(s=>s.notes),shapes=o.slots.flatMap(s=>s.shapes||[]);for(let i=1;i<notes.length;i++){const c=notes[i-1].conn;if(['h','sl','ss'].includes(c)){tot++;if(shapes[i]&&shapes[i-1]&&shapes[i].mel!==shapes[i-1].mel)bad++}}}));return `same-string connections kept: ${tot-bad}/${tot}`}))}
await p.evaluate(()=>[...document.querySelectorAll('.hzArrChip')].find(c=>c.textContent==='Smart mix').click());await p.waitForTimeout(100);
console.log('tab:\n'+await p.evaluate(()=>document.querySelector('.hzTabPre').textContent));
await p.click('#hzPlayMel');await p.waitForTimeout(2600);await p.click('#hzResults .hzCtrl .btn.primary');await p.waitForTimeout(1500);
await p.click('#hzResults button:has-text("☆ Save")');await p.waitForTimeout(150);const before=await N();await p.click('#hzClear');await p.evaluate(()=>document.querySelector('#hzSaves .savedRow button').click());await p.waitForTimeout(250);console.log('save/load same:',before===await N());
await pick(2);await p.locator('#hzNoteTools').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h4_tools.png'});
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('M '+e.message));
await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);
await m.evaluate(()=>{const {hz}=GuitarLabHzDebug();hz.sel=1;document.getElementById('hzRhythm').dispatchEvent(new Event('change'))});await m.waitForTimeout(200);await m.locator('#hzNoteTools').scrollIntoViewIfNeeded();await m.screenshot({path:'shots/h4_phone.png'});console.log('phone sideways:',await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
