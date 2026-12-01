// H19: sequences, open endings, change the chord under a long note
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);
const names=st=>H(st=>{const C=window.GuitarLabCore,D=GuitarLabHzDebug();return (D.hz.opts[st]||[]).map(o=>(o.seq?'[SEQ] ':'')+o.slots.map(s=>C.chordName(s.ch.r,s.ch.q)+(s.ch.b!=null&&s.ch.b!==s.ch.r?'/'+C.ROOTS[s.ch.b]:'')).join(' '))},st);
await H(()=>{document.getElementById('hzText').value='5 4 3:2 4 3 2:2 3 2 1:2';document.getElementById('hzApply').click()});await p.waitForTimeout(300);
for(const st of ['diatonic','chromatic','jazz']){const n=await names(st);console.log(' ',st);n.slice(0,4).forEach(x=>console.log('    '+x))}
ok((await names('diatonic')).some(x=>x.startsWith('[SEQ]')),'a sequence option follows the repeated figure (diatonic)');
ok((await names('chromatic')).some(x=>x.startsWith('[SEQ]')),'a sequence option in chromatic');
// open ending
const endHome=(await names('diatonic'))[0].split(' ').at(-1);
await H(()=>{const e=document.getElementById('hzEnding');e.value='open';e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(300);
const openN=await names('diatonic');console.log('  open endings:',openN.slice(0,3).map(x=>x.split(' ').at(-1)).join(' | '));
ok(openN.slice(0,3).every(x=>x.split(' ').at(-1)!=='C'&&x.split(' ').at(-1)!=='Cmaj7'||/sus|add9|6\/9|maj7\//.test(x.split(' ').at(-1))),'open ending: the last chord stays open (was '+endHome+')');
await H(()=>{const e=document.getElementById('hzEnding');e.value='home';e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(300);
// split a long note
await H(()=>{document.getElementById('hzText').value='3 2 1:4';document.getElementById('hzApply').click()});await p.waitForTimeout(300);
const n0=await H(()=>GuitarLabHzDebug().hz.notes.length);
await H(()=>{const b=[...document.querySelectorAll('#hzResults .hzActs button')].filter(x=>/Swap chord/.test(x.textContent)).at(-1);b.click()});await p.waitForTimeout(200);
const has=await H(()=>!![...document.querySelectorAll('#hzResults .hzPal button')].find(x=>/halfway/.test(x.textContent)));ok(has,'long note: "Change the chord halfway" offered');
await H(()=>[...document.querySelectorAll('#hzResults .hzPal button')].find(x=>/halfway/.test(x.textContent)).click());await p.waitForTimeout(300);
const sp=await H(()=>{const h=GuitarLabHzDebug().hz;const a=h.notes.at(-2),b=h.notes.at(-1);return {n:h.notes.length,tie:a.conn,len:[a.len,b.len],same:a.m===b.m,slots:GuitarLabHzDebug().opt.slots.length,pal:!!document.querySelector('#hzResults .hzPal')}});
ok(sp.n===n0+1&&sp.tie==='tie'&&sp.same&&sp.len[0]===2&&sp.len[1]===2&&sp.pal,'the long note is now two tied halves with their own chords '+JSON.stringify(sp));
console.log('  chords now:',(await names('diatonic'))[0]);
ok(errs.length===0,'no errors '+errs.join(' | '));await b.close()})();
