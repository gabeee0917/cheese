// H31: option summary, 3-part chord notes, generated notes don't steer chords
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);
await H(()=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};set('hzKey','0');set('hzMode','major');set('hzRhythm','note');document.getElementById('hzText').value='5 6 5 3:2 5 6 5 3:2 1 2 3:2';document.getElementById('hzApply').click()});await p.waitForTimeout(300);
const sums=[];for(let k=0;k<6;k++){sums.push(await H(()=>{const e=document.querySelector('#hzResults .hzWhy .hzWhySum');return e?e.textContent:''}));await H(()=>[...document.querySelectorAll('.hzOptNav button')].pop().click());await p.waitForTimeout(80)}
console.log('   '+sums.join('\n   '));
ok(sums.every(t=>/^In short: Starts .+, then (lands home|stops on the 5|ends).+\.$/.test(t)),'every option has an In short sentence');
ok(sums[0]!==sums[1],'the sentences differ between options');
ok(sums.some(t=>/landing/.test(t)),'it names the landing');
const wk=sums.find(t=>/walks (down|up)/.test(t));ok(!!wk,'the walking-bass option says the bass walks');
// 3-part chord notes
await H(()=>{document.getElementById('hzText').value='3 2 1 2 3 3 3:2 2 2 2:2 3 5 5:2';document.getElementById('hzApply').click();GuitarLabHzDebug().compute();document.getElementById('hzHL').open=true});
const click=(id,v)=>H(([id,v])=>document.querySelector(`#${id} .hzSegBtn[data-v="${v}"]`).click(),[id,v]);
await click('hzHLVoices','2');await click('hzHLMode','key');ok(await H(()=>document.getElementById('hzHLPick').closest('.hzHLRow').hidden),'Chord notes hides outside From the chord');
await click('hzHLMode','chord');ok(await H(()=>!document.getElementById('hzHLPick').closest('.hzHLRow').hidden),'Chord notes shows with From the chord');
await click('hzHLSide3','below');await click('hzHLSpace','close');
const dump=()=>H(()=>{const D=GuitarLabHzDebug(),C=window.GuitarLabCore,T=C.TUNING,mod=x=>((x%12)+12)%12;return D.hz.notes.map(n=>{const w=(n.with||[]).filter(e=>e.gen);const si=(D.opt.segs||[]).findIndex(g=>g.notes.includes(n));const sl=D.opt.slots[si>=0?si:0];const ch=sl.ch;const pcs=C.CHORDS[ch.q].map(d=>mod(ch.r+C.DEG[d]));const fr=[n.f,...w.map(e=>e.f)].filter(f=>f>0);return {chord:ch.r+ch.q,iv:w.map(e=>mod(e.m-ch.r)),inChord:w.map(e=>pcs.includes(mod(e.m))),ok:[[n.s,n.f,n.m],...w.map(e=>[e.s,e.f,e.m])].every(([s,f,m])=>T[s]+f===m)&&(fr.length<2||Math.max(...fr)-Math.min(...fr)<=4)}})});
const before=await H(()=>GuitarLabHzDebug().opt.slots.map(s=>s.ch.r+s.ch.q).join());
await click('hzHLPick','guide');await p.click('#hzHL >> text=Add to the whole line');await p.waitForTimeout(200);let d=await dump();
ok(d.filter(x=>x.iv.length===2).length>=10&&d.every(x=>x.ok),'3 & 7: two voices on most notes, all playable');
ok(d.filter(x=>x.iv.some(v=>[3,4,10,11].includes(v))).length>=d.length*.8,'3 & 7: the voices carry the 3rd or 7th');
await click('hzHLPick','colour');await p.click('#hzHL >> text=Add to the whole line');await p.waitForTimeout(200);d=await dump();
ok(d.filter(x=>x.iv.some(v=>[2,5,9,6].includes(v))).length>=d.length*.6&&d.every(x=>x.ok),'Colours: most notes get a 9, 11 or 13 under them');
const after=await H(()=>GuitarLabHzDebug().opt.slots.map(s=>s.ch.r+s.ch.q).join());ok(before===after,'adding the harmony doesn’t change the chords');
await p.locator('#hzHL').screenshot({path:'shots/h31_pick.png'});
await click('hzHLPick','triad');await click('hzHLMode','key');await click('hzHLVoices','1');
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('m PAGEERR '+e.message));await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);
await m.evaluate(()=>{document.getElementById('hzText').value='5 6 5 3:2 1 2 3:2';document.getElementById('hzApply').click()});await m.waitForTimeout(300);await m.locator('#hzResults .hzWhy').screenshot({path:'shots/h31_sum_m.png'});
ok(!await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),'phone: no sideways scroll');
ok(errs.length===0,'no errors '+errs.join(' | '));await b.close()})();
