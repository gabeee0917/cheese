const {chromium}=require('playwright');
const STD=[40,45,50,55,59,64];
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const notes=()=>p.evaluate(()=>{const {hz}=GuitarLabHzDebug();return {lead:hz.lead||0,notes:hz.notes.map(n=>`${n.m}:${+n.len.toFixed(3)}${n.gap?'+r'+n.gap:''}${n.tie?'-':''}${n.leg?'~':''}${n.st?'!':''}${n.acc?'>':''}`).join(' '),text:document.getElementById('hzText').value,chips:document.querySelectorAll('#hzMelody .hzRestChip').length}});
const setLine=async(txt,rhythm)=>{await p.evaluate(t=>{document.getElementById('hzText').value=t;document.getElementById('hzApply').click()},txt);if(rhythm)await p.selectOption('#hzRhythm',rhythm);await p.waitForTimeout(250)};
await setLine('5:2- 5 3~ 2 r 1:2>','bar');console.log('parse:',JSON.stringify(await notes()));
console.log('status:',await p.evaluate(()=>document.getElementById('hzStatus').textContent));
await setLine('r:3 5 3 1:2 5:1/3 6:1/3 5:1/3 3:2','bar');console.log('lead+triplets:',JSON.stringify(await notes()));
console.log('segments:',await p.evaluate(()=>{const {opt}=GuitarLabHzDebug();return opt.segs.map(s=>`@${+s.beat.toFixed(2)}:${s.notes.length}n/${+s.beats.toFixed(2)}b`).join(' ')}));
console.log('bad syntax:',await (async()=>{await p.evaluate(()=>{document.getElementById('hzText').value='5 x 3';document.getElementById('hzApply').click()});return p.evaluate(()=>document.getElementById('hzStatus').textContent)})());
// select notes on the tab + toggles
const pick=async k=>{await p.locator('#hzTLSvg').scrollIntoViewIfNeeded();const bb=await p.locator(`#hzTLSvg .tl-note[data-i="${k}"] .tl-box`).boundingBox();await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(120)};
await setLine('5 6 6 3 2 1:2','note');
await pick(1);console.log('tools:',await p.evaluate(()=>[...document.querySelectorAll('#hzArtRow button')].map(b=>b.textContent+(b.disabled?'(off)':'')).join(' | ')));
await p.click('#hzArtRow [data-conn="tie"]');await pick(2);await p.click('#hzArtRow [data-conn="h"]');await p.click('#hzArtRow [data-art="acc"]');await pick(3);await p.click('#hzArtRow [data-art="st"]');
await p.evaluate(()=>{const {hz}=GuitarLabHzDebug();hz.sel=-1;hz.cur={t:5,s:4}});await p.click('.hzRestBtn');await p.waitForTimeout(120);
console.log('after toggles:',JSON.stringify(await notes()));
console.log('tab:\n'+await p.evaluate(()=>document.querySelector('.hzTabPre').textContent));
await p.click('#hzResults .hzCtrl .btn.primary');await p.waitForTimeout(1500);await p.click('#hzPlayMel');await p.waitForTimeout(800);
// voices: invariants
const check=(voice)=>p.evaluate(([STD,voice])=>{const {hz,ensure}=GuitarLabHzDebug();Object.values(hz.opts).forEach(l=>(l||[]).forEach(ensure));const bad=[];let shapes=0,match=0,singles=0;
 for(const st of Object.keys(hz.opts))for(const [oi,o] of (hz.opts[st]||[]).entries()){const ns=o.segs.flatMap(s=>s.notes);let ni=0;o.slots.forEach(s=>(s.shapes||[]).forEach(sh=>{const n=ns[ni++];shapes++;const mel=STD[sh.mel]+sh.frets[sh.mel];if(mel!==n.m)bad.push(`${st}#${oi}: melody pitch`);
   let lo=0,hi=0;sh.frets.forEach((f,s)=>{if(f==null||s===sh.mel)return;const q=STD[s]+f;if(q<mel)lo++;else if(q>mel)hi++;else bad.push('unison with melody')});const v=!lo&&!hi?'single':!hi?'top':!lo?'low':'mid';if(v==='single')singles++;else if(v===voice)match++;
   if(v!=='single'&&v!==sh.voice)bad.push(`voice label ${sh.voice}≠${v}`);const fr=sh.frets.filter(f=>f!=null&&f>0);if(fr.length&&Math.max(...fr)-Math.min(...fr)>4&&o.pedal===undefined)bad.push('span')}))}
 return {shapes,match,singles,bad:[...new Set(bad)].slice(0,5)}},[STD,voice]);
for(const v of [['mid','Middle'],['low','Bottom'],['top','Top']]){await p.evaluate(n=>[...document.querySelectorAll('.hzVoiceRow .hzSegBtn')].find(b=>b.textContent===n).click(),v[1]);await p.waitForTimeout(150);
 for(const tex of ['Smart mix','Full chords','Triads','3rds & 6ths']){await p.evaluate(t=>[...document.querySelectorAll('.hzArrChip')].find(c=>c.textContent===t).click(),tex);await p.waitForTimeout(80);
  let tot={shapes:0,match:0,singles:0,bad:[]};for(const [l,r,oct] of [['5 6 5 3 2 1:2','note'],['3 2 1:2 5 4 3 2 1:2','bar'],['1 3 5 6 5 3 2 1:2','beat2']]){await setLine(l,r);if(v[0]==='low'&&oct)await p.click('#hzAllDown');await p.waitForTimeout(80);const c=await check(v[0]);tot.shapes+=c.shapes;tot.match+=c.match;tot.singles+=c.singles;tot.bad.push(...c.bad)}
  console.log(`voice ${v[0].padEnd(4)} ${tex.padEnd(12)} shapes ${tot.shapes} in that position ${Math.round(100*tot.match/tot.shapes)}% singles ${tot.singles} problems: ${[...new Set(tot.bad)].join('; ')||'none'}`)}
 if(v[0]==='low')console.log('low tip shown:',await p.evaluate(()=>!!document.querySelector('.hzVoiceTip')))}
await p.evaluate(()=>[...document.querySelectorAll('.hzArrChip')].find(c=>c.textContent==='Smart mix').click());
// per-note voice
await setLine('5 6 5 3 2 1:2','bar');await p.click('#hzRow .hzCard:nth-child(1) .hzShape:nth-child(2)');await p.waitForTimeout(150);
await p.evaluate(()=>[...document.querySelectorAll('#hzRow .hzCard.on .hzVoiceOne .hzSegBtn')].find(b=>b.textContent==='Middle').click());await p.waitForTimeout(200);
console.log('per-note middle:',await p.evaluate(()=>{const {opt}=GuitarLabHzDebug();return opt.slots[0].shapes.map(s=>s.voice+'/'+s.kind).join(' ')+' | locks '+JSON.stringify(opt.voiceLocks)}),'| status:',await p.evaluate(()=>document.getElementById('hzStatus').textContent));
await p.locator('#hzResults').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h2_cards.png'});
// save/load
await setLine('r 5:2- 5 3~ 2 r:1/2 1:2>','bar');await p.click('#hzResults button:has-text("☆ Save")');await p.waitForTimeout(150);
await p.click('#hzClear');await p.waitForTimeout(100);await p.evaluate(()=>document.querySelector('#hzSaves .savedRow button').click());await p.waitForTimeout(250);console.log('after load:',JSON.stringify(await notes()));
await p.locator('#hzMelody').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h2_editor.png'});
// phone
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('M '+e.message));
await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);
await m.evaluate(()=>{document.getElementById('hzText').value='r 5:2- 5 3~ 2 r 1:2>';document.getElementById('hzApply').click()});await m.waitForTimeout(300);await m.evaluate(()=>{const g=document.querySelector('#hzTLSvg .tl-note[data-i="1"]');g&&g.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:0,clientY:0}))});await m.waitForTimeout(100);
await m.locator('#hzMelody').scrollIntoViewIfNeeded();await m.screenshot({path:'shots/h2_phone_editor.png'});await m.locator('.hzVoiceRow').scrollIntoViewIfNeeded();await m.screenshot({path:'shots/h2_phone_voice.png'});
console.log('phone sideways:',await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
