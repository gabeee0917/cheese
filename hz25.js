// Changing the key: stacked notes move too, shortest way, message, undo/redo of key and scale
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);
const st=()=>H(()=>{const D=GuitarLabHzDebug(),T=[40,45,50,55,59,64];return {key:document.getElementById('hzKey').value,mode:document.getElementById('hzMode').value,text:document.getElementById('hzText').value,ms:D.hz.notes.map(n=>[n.m,...(n.with||[]).map(e=>e.m)].join('+')).join(' '),pos:D.hz.notes.every(n=>T[n.s]+n.f===n.m&&(n.with||[]).every(e=>T[e.s]+e.f===e.m)),say:(document.getElementById('hzStatus')||{}).textContent||''}});
const setSel=(id,v)=>H(([id,v])=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);
const undo=()=>H(()=>{const b=[...document.querySelectorAll('#hzMelody button')].find(x=>x.textContent.trim()==='↶');b.click()});
const redo=()=>H(()=>{const b=[...document.querySelectorAll('#hzMelody button')].find(x=>x.textContent.trim()==='↷');b.click()});
await setSel('hzKey','0');await setSel('hzMode','major');
await H(()=>{document.getElementById('hzText').value='5+3+1 4 3 2+7 1:2';document.getElementById('hzApply').click()});
const s0=await st();ok(s0.text==='5+3+1 4 3 2+7 1:2',nm+': line typed in C '+s0.ms);
// 1 C → D: everything up 2, stacked notes included
await setSel('hzKey','2');let s=await st();
ok(s.text==='5+3+1 4 3 2+7 1:2',nm+': in D the line still reads 5+3+1 … 2+7 (stacks moved too): '+s.text);
ok(s.ms==='69+66+62 67 66 64+61 62',nm+': every pitch up 2 ('+s.ms+')');ok(s.pos,nm+': every note and stacked note sits on a real string/fret');
ok(/up 2 semitones into D/.test(s.say),nm+': says what happened · '+s.say.slice(0,90));
await p.waitForTimeout(400);const msg=await H(()=>{const m=document.querySelector('#hzKeyFind .hzKFMsg');return m?m.innerText:''});
ok(/Moved your line up 2 semitones into D/.test(msg)&&/Undo/.test(msg),nm+': the note under Key says it, with Undo · '+msg.replace(/\s+/g,' ').slice(0,80));
// 2 undo / redo the key change (first with the Undo in that note)
await H(()=>document.querySelector('#hzKeyFind .hzKFMsg button').click());s=await st();ok(s.key==='0'&&s.ms===s0.ms&&!(await H(()=>!!document.querySelector('#hzKeyFind .hzKFMsg'))),nm+': its Undo puts key + notes back and the note goes');
await redo();await undo();s=await st();ok(s.key==='0'&&s.ms===s0.ms,nm+': Undo puts the key and the notes back ('+s.key+' '+s.ms+')');
await redo();s=await st();ok(s.key==='2'&&s.ms==='69+66+62 67 66 64+61 62',nm+': Redo moves it again');
await undo();
// 3 C → B goes down a semitone, not up a 7th
await setSel('hzKey','11');s=await st();ok(s.ms==='66+63+59 64 63 61+58 59'&&/down 1 semitone/.test(s.say),nm+': C → B moves down 1 ('+s.ms+')');
await undo();s=await st();ok(s.key==='0'&&s.ms===s0.ms,nm+': undo again');
// 4 scale change can be undone
await setSel('hzMode','dorian');s=await st();ok(s.mode==='dorian',nm+': Scale set to Dorian');
await undo();s=await st();ok(s.mode==='major'&&s.ms===s0.ms,nm+': Undo brings Major back ('+s.mode+')');
// 5 Find my key → Use can be undone
await H(()=>{document.getElementById('hzText').value='2 3 #4 5 6 7 #8 9 #8 7 6 5 #4 3 2:2';document.getElementById('hzApply').click()});
const before=(await st()).ms;await H(()=>[...document.querySelectorAll('#hzKeyFind button')].find(b=>/^Use D major/.test(b.textContent)).click());
s=await st();ok(s.key==='2'&&s.ms===before,nm+': Use D major keeps the notes');
ok(/Key set to D major/.test(await H(()=>document.querySelector('#hzKeyFind .hzKFMsg')?.innerText||'')),nm+': Use shows its note with Undo');
await undo();s=await st();ok(s.key==='0'&&s.ms===before,nm+': Undo puts C major back, notes unchanged');
// 6 harmony still computes, no sideways scroll
ok(await H(()=>{const D=GuitarLabHzDebug();D.compute();return (D.hz.opts.diatonic||[]).length>0}),nm+': harmonizes after all that');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await p.close()}
ok(!errs.length,'no errors '+errs.join(' | '));await b.close()})();
