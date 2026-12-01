const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
await p.click('#hzClear');await p.waitForTimeout(150);
const N=()=>p.evaluate(()=>GuitarLabHzDebug().hz.notes.map(n=>`${n.m}s${n.s}f${n.f}`+(n.with?'{'+n.with.map(e=>`${e.m}s${e.s}f${e.f}${e.len!==n.len?'L'+e.len:''}`).join(',')+'}':'')+(n.len!==1?':'+n.len:'')).join(' | '));
const S=()=>p.evaluate(()=>document.getElementById('hzStatus').textContent);
const neck=async(s,f)=>{await p.locator('#hzNeck').scrollIntoViewIfNeeded();const bb=await p.locator('#hzNeck').boundingBox();const g=await p.evaluate(()=>JSON.parse(document.getElementById('hzNeck').dataset.geo));const vb=await p.evaluate(()=>{const v=document.getElementById('hzNeck').getAttribute('viewBox').split(' ').map(Number);return {width:v[2],height:v[3]}});const sx=bb.width/vb.width,sy=bb.height/vb.height;const x=f===0?g.L-17:g.L+(f-.5)*g.FW,y=g.TP+(5-s)*g.SG;await p.mouse.click(bb.x+x*sx,bb.y+y*sy);await p.waitForTimeout(120)};
const box=async(sel)=>{await p.locator('#hzTLSvg').scrollIntoViewIfNeeded();const bb=await p.locator(`#hzTLSvg ${sel} .tl-box`).first().boundingBox();await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(120)};
const pick=k=>box(`.tl-note[data-i="${k}"]:not(.x)`);
await neck(4,5);await pick(0);await p.click('#hzStackBtn');await p.waitForTimeout(100);console.log('armed:',await p.evaluate(()=>document.getElementById('hzStackBtn').textContent),'|',await p.evaluate(()=>document.getElementById('hzNeckHint').textContent));
await neck(3,4);console.log('add G4:',await S());console.log('  ',await N());
await neck(5,7);console.log('add e7 (higher):',await S());console.log('  ',await N());
console.log('tab:',await p.evaluate(()=>({x:document.querySelectorAll('#hzTLSvg .tl-note.x').length,stem:document.querySelectorAll('#hzTLSvg .tl-stem').length,mel:document.querySelectorAll('#hzTLSvg .tl-note.mel').length,title:document.getElementById('hzLineTitle').textContent,info:document.querySelector('.hzStackInfo').textContent})));
await p.click('#hzStackBtn');await p.waitForTimeout(100);
// next notes normally: click empty spot after the first note
await p.locator('#hzTLSvg').scrollIntoViewIfNeeded();const tlbb=await p.locator('#hzTLSvg').boundingBox();const ppb=await p.evaluate(()=>GuitarLabHzDebug().hz.ppb);console.log('hit:',await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.tagName+'.'+e.getAttribute('class')},[tlbb.x+46+1*ppb+8,tlbb.y+68+1*22]));await p.mouse.click(tlbb.x+46+1*ppb+8,tlbb.y+68+1*22);await p.waitForTimeout(100);console.log('sel after bg click:',await p.evaluate(()=>GuitarLabHzDebug().hz.sel));
await neck(5,5);await neck(5,3);await neck(4,5);console.log('line:',await N());
// cursor stacking: put cursor on note 2 start, tap D string fret 7 -> stacked
await p.locator('#hzTLSvg').scrollIntoViewIfNeeded();const tlbb2=await p.locator('#hzTLSvg').boundingBox();await p.mouse.click(tlbb2.x+46+1*ppb+8,tlbb2.y+68+3*22);await p.waitForTimeout(100);await neck(2,7);console.log('cursor stack:',await S());console.log('  ',await N());
// keyboard: cursor still on note 2 time; down to A string, type 7
await p.keyboard.press('ArrowDown');await p.keyboard.press('7');await p.waitForTimeout(900);console.log('typed 7 on A:',await N());
// select an extra -> panel
await box('.tl-note.x[data-i="0"][data-x="0"]');console.log('extra selected:',await p.evaluate(()=>[document.getElementById('hzNoteTools').className,document.getElementById('hzSelLabel').textContent,getComputedStyle(document.getElementById('hzXRow')).display,getComputedStyle(document.getElementById('hzArtRow')).display].join(' :: ')));
await p.selectOption('#hzXLen','3');await p.waitForTimeout(150);console.log('ring 3 beats:',await S());console.log('  ',await N());
// arrangement: every shape keeps your notes, including the ringing one
const check=()=>p.evaluate(()=>{const {hz,ensure}=GuitarLabHzDebug(),A=window.GuitarLabArrange;const tm=[];let t=hz.lead||0;hz.notes.forEach(n=>{tm.push(t);t+=n.len+(n.gap||0)});let tot=0,bad=0,ringT=0,ringBad=0;const kinds={};const probs=[];
 Object.values(hz.opts).forEach(l=>(l||[]).forEach(o=>{ensure(o);const notes=o.segs.flatMap(s=>s.notes),shapes=o.slots.flatMap(s=>s.shapes||[]);if(!shapes.length)return;notes.forEach((n,i)=>{const sh=shapes[i];kinds[sh.kind]=(kinds[sh.kind]||0)+1;const ti=hz.notes.indexOf(n);
  if(n.with){tot++;const ok=sh.frets[n.s]===n.f&&n.with.every(e=>sh.frets[e.s]===e.f);if(!ok){bad++;probs.push(sh.frets.join(',')+' vs '+n.s+':'+n.f)}}
  hz.notes.forEach((q,qi)=>{if(qi>=ti||!q.with)return;q.with.forEach(e=>{const end=tm[qi]+(e.len||q.len);if(end>tm[ti]+1e-6&&n.s!==e.s&&!(n.with||[]).some(x=>x.s===e.s)&&!hz.notes.slice(qi+1,ti).some(z=>z.s===e.s||(z.with||[]).some(x=>x.s===e.s))){ringT++;if(sh.frets[e.s]!==e.f||!(sh.held||[]).includes(e.s))ringBad++}})})})}));return `stacked ${tot-bad}/${tot} keep your notes · ringing ${ringT-ringBad}/${ringT} · kinds ${JSON.stringify(kinds)} ${probs.slice(0,3).join(' ; ')}`});
await p.click('#hzGo');await p.waitForTimeout(800);
for(const tex of ['Smart mix','Full chords','Triads','Shells','3rds & 6ths','Fragments','Bass + melody']){await p.evaluate(t=>[...document.querySelectorAll('.hzArrChip')].find(c=>c.textContent===t).click(),tex);await p.waitForTimeout(120);console.log(tex.padEnd(13),await check())}
for(const v of ['Middle','Bottom','Top']){await p.evaluate(t=>[...document.querySelectorAll('.hzVoiceRow .hzSegBtn')].find(c=>c.textContent===t).click(),v);await p.waitForTimeout(120);console.log('voice',v.padEnd(7),await check())}
await p.evaluate(()=>[...document.querySelectorAll('.hzArrChip')].find(c=>c.textContent==='Smart mix').click());await p.waitForTimeout(100);
console.log('tab:\n'+await p.evaluate(()=>document.querySelector('.hzTabPre').textContent));
console.log('descs:',await p.evaluate(()=>[...document.querySelectorAll('#hzResults .hzDesc')].slice(0,3).map(d=>d.textContent).join(' | ')));
// make melody, delete
await box('.tl-note.x[data-i="1"][data-x="0"]');await p.click('#hzXRow button:has-text("Make this the melody")');await p.waitForTimeout(120);console.log('make melody:',await S());console.log('  ',await N());
await box('.tl-note.x[data-i="1"][data-x="0"]');await p.click('#hzXRow button:has-text("Delete this note")');await p.waitForTimeout(120);console.log('delete extra:',await N());
await pick(0);await p.click('#hzNoteDel');await p.waitForTimeout(120);console.log('delete stacked melody:',await S());console.log('  ',await N());
await p.keyboard.press('Control+z');await p.waitForTimeout(100);console.log('undo:',await N());
// text round trip
const txt=await p.evaluate(()=>{const d=document.querySelector('details.hzTypeIt');if(d)d.open=true;return document.getElementById('hzText').value});console.log('text:',txt);
const before=await N();await p.evaluate(()=>document.getElementById('hzApply').click());await p.waitForTimeout(200);const after=await N();const nz=x=>x.replace(/s\d+f\d+/g,'').replace(/L[\d.]+/g,'').replace(/\{([^}]*)\}/g,(m,q)=>'{'+q.split(',').sort().join(',')+'}');console.log('text round trip pitches same:',nz(before)===nz(after),'\n  ',after);
await p.evaluate(()=>{document.getElementById('hzText').value="5+3+1:2 4+2,+6, 3+1 2+7, 1+5+3:2";document.getElementById('hzApply').click()});await p.waitForTimeout(200);console.log('typed stacks:',await N(),'|',await p.evaluate(()=>document.getElementById('hzLineTitle').textContent));
// octave
await p.click('#hzAllUp');await p.waitForTimeout(150);console.log('line up 8ve:',await N());await p.click('#hzAllDown');await p.waitForTimeout(150);
// save/load
await p.click('#hzGo');await p.waitForTimeout(600);await p.click('#hzResults button:has-text("☆ Save")');await p.waitForTimeout(150);const sv=await N();await p.click('#hzClear');await p.evaluate(()=>document.querySelector('#hzSaves .savedRow button').click());await p.waitForTimeout(250);console.log('save/load same:',sv===await N());
await p.click('#hzPlayMel');await p.waitForTimeout(1500);await p.click('#hzResults .hzCtrl .btn.primary');await p.waitForTimeout(2500);
// visuals
await pick(0);await p.locator('#hzTLSvg').scrollIntoViewIfNeeded();await p.evaluate(()=>window.scrollBy(0,-120));await p.screenshot({path:'shots/h7_stack.png'});
await box('.tl-note.x[data-i="0"][data-x="0"]');await p.locator('#hzNoteTools').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h7_extra.png'});
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('M '+e.message));await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1600);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);
await m.evaluate(()=>{document.getElementById('hzText').value="5+3+1:2 4+2,+6, 3+1 2+7, 1+5+3:2";document.getElementById('hzApply').click();const {hz}=GuitarLabHzDebug();hz.sel=0;document.getElementById('hzRhythm').dispatchEvent(new Event('change'))});await m.waitForTimeout(300);await m.locator('#hzTLScroll').scrollIntoViewIfNeeded();await m.screenshot({path:'shots/h7_phone.png'});console.log('phone sideways:',await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
