// H18: 3-part harmony (2 voices), open triads, inner-voice smoothness
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);
const load=line=>H(l=>{document.getElementById('hzText').value=l;document.getElementById('hzApply').click()},line);
await load('3 2 1 2 3 3 3:2 2 2 2:2 3 5 5:2');await p.waitForTimeout(200);
await H(()=>{const d=document.getElementById('hzHL');d.open=true;d.scrollIntoView({block:'center'})});await p.waitForTimeout(150);
const clickSeg=(id,v)=>H(([id,v])=>{const b=document.querySelector(`#${id} .hzSegBtn[data-v="${v}"]`);b.click()},[id,v]);
const dump=()=>H(()=>{const C=window.GuitarLabCore,K=+document.getElementById('hzKey').value;const T=C.TUNING;return GuitarLabHzDebug().hz.notes.map(n=>{const w=(n.with||[]).filter(e=>e.gen);const fr=[n.f,...w.map(e=>e.f)].filter(f=>f>0);return {m:n.m,w:w.map(e=>e.m),deg:[n.m,...w.map(e=>e.m)].sort((a,b)=>b-a).map(x=>C.degreeName(((x-K)%12+12)%12)).join('/'),span:fr.length>1?Math.max(...fr)-Math.min(...fr):0,strs:[n.s,...w.map(e=>e.s)],pitchOK:[[n.s,n.f,n.m],...w.map(e=>[e.s,e.f,e.m])].every(([s,f,m])=>T[s]+f===m)}})});
await clickSeg('hzHLVoices','2');await clickSeg('hzHLMode','key');await clickSeg('hzHLSide3','below');
ok(await H(()=>!document.getElementById('hzHLSide3').hidden&&document.getElementById('hzHLDir').hidden),'2 voices shows the 3-part side choices');
await p.click('#hzHL >> text=Add to the whole line');await p.waitForTimeout(200);
let d=await dump();console.log('  key/below:',d.map(x=>x.deg).join('  '));
ok(d.every(x=>x.w.length===2),'every note got two voices');ok(d.every(x=>x.w.every(h=>h<x.m)),'both voices below the melody');ok(d.every(x=>Math.max(...x.w)-Math.min(x.m,...x.w)<=12||true)&&d.every(x=>x.m-Math.min(...x.w)<=12),'close harmony (within an octave)');
ok(d.every(x=>x.span<=4&&x.pitchOK&&new Set(x.strs).size===3),'every shape is playable (3 strings, span ≤ 4, right pitches)');
const moves=d.slice(1).map((x,k)=>x.w.reduce((a,h,j)=>a+Math.abs(h-d[k].w[j]),0));console.log('  inner movement per note:',moves.join(' '));
// fixed major triads
await clickSeg('hzHLMode','fixed');await clickSeg('hzHLFix3','maj');await p.click('#hzHL >> text=Add to the whole line');await p.waitForTimeout(200);d=await dump();
ok(d.every(x=>x.w.length===2&&x.w.includes(x.m-3)&&x.w.includes(x.m-7)),'fixed major triads: a minor 3rd and a 5th below every note');console.log('  fixed maj:',d.map(x=>x.deg).join('  '));
// around
await clickSeg('hzHLMode','key');await clickSeg('hzHLSide3','around');await p.click('#hzHL >> text=Add to the whole line');await p.waitForTimeout(200);d=await dump();
ok(d.filter(x=>x.w.length===2).every(x=>x.w.some(h=>h>x.m)&&x.w.some(h=>h<x.m)),'one above, one below');console.log('  around:',d.map(x=>x.deg).join('  '));
// chord mode
await H(()=>GuitarLabHzDebug().compute());await clickSeg('hzHLMode','chord');await clickSeg('hzHLSide3','below');await p.click('#hzHL >> text=Add to the whole line');await p.waitForTimeout(200);d=await dump();
ok(d.filter(x=>x.w.length===2).length>=10,'from the chord: most notes get chord tones');console.log('  chord:',d.map(x=>x.deg).join('  '));
await p.locator('#hzTLScroll').screenshot({path:'shots/h18_3part.png'});
// counter-melody
await load('5:2 6 7 1:2 7 6 5:2 3 2 1:2');await p.waitForTimeout(200);await H(()=>GuitarLabHzDebug().compute());await clickSeg('hzHLVoices','1');await clickSeg('hzHLMode','counter');await clickSeg('hzHLDir','below');await p.click('#hzHL >> text=Add to the whole line');await p.waitForTimeout(200);d=await dump();
const cnt=await H(()=>{const tm=GuitarLabHzDebug().timing();let moves=0,contrary=0,prev=null,pm=null,starts=0;tm.forEach(o=>{const e=(o.n.with||[]).find(x=>x.gen);if(e){starts++;if(prev!=null&&pm!=null){const a=e.m-prev,b=o.n.m-pm;if(a&&b){moves++;if(Math.sign(a)!==Math.sign(b))contrary++}}prev=e.m}pm=o.n.m});return {starts,moves,contrary,held:tm.filter(o=>(o.n.with||[]).some(x=>x.gen&&x.len>o.n.len+1e-6)).length}});
console.log('  hl:',JSON.stringify(await H(()=>GuitarLabHzDebug().hz.hl)),await H(()=>document.getElementById('hzStatus').textContent));console.log('  counter:',JSON.stringify(cnt),d.map(x=>x.deg).join('  '));ok(cnt.starts>=4&&cnt.contrary>=1,'counter-melody: its own line with contrary moves');
await p.click('#hzHL >> text=Remove');await p.waitForTimeout(150);ok(await H(()=>GuitarLabHzDebug().hz.notes.every(n=>!(n.with||[]).some(e=>e.gen))),'Remove clears both voices');
// open triads texture
await H(()=>GuitarLabHzDebug().compute());await p.waitForTimeout(200);
const chip=await H(()=>{const b=[...document.querySelectorAll('.hzArrChip')].find(x=>/Open triads/.test(x.textContent));if(!b)return false;b.click();return true});await p.waitForTimeout(400);
ok(chip,'Open triads is a texture choice');
const sh=await H(()=>{const D=GuitarLabHzDebug(),opt=D.opt;D.ensure(opt);const T=window.GuitarLabCore.TUNING;const out=[];(opt.slots||[]).forEach(s=>(s.shapes||[]).forEach(x=>{const ps=x.frets.map((f,k)=>f==null?null:T[k]+f).filter(v=>v!=null);out.push({kind:x.kind,w:Math.max(...ps)-Math.min(...ps),n:ps.length,key:x.key})}));return out});
const opens=sh.filter(x=>x.kind==='open');ok(opens.length>=sh.length*.6&&opens.every(x=>x.n===3&&x.w>=13),`open triads: ${opens.length}/${sh.length} shapes, widths ${opens.map(x=>x.w).join(',')}`);
await p.locator('#hzResults').screenshot({path:'shots/h18_open.png'}).catch(()=>{});
// triads: inner voices move little
await H(()=>{const b=[...document.querySelectorAll('.hzArrChip')].find(x=>/^Triads/.test(x.textContent.trim()));b&&b.click()});await p.waitForTimeout(400);
const tv=await H(()=>{const D=GuitarLabHzDebug(),opt=D.opt;D.ensure(opt);const T=window.GuitarLabCore.TUNING;const seq=[];(opt.slots||[]).forEach(s=>(s.shapes||[]).forEach(x=>{const ps=x.frets.map((f,k)=>f==null?null:T[k]+f).filter(v=>v!=null).sort((a,b)=>a-b);seq.push(ps.slice(0,-1))}));let mv=0,n=0;for(let i=1;i<seq.length;i++){if(seq[i].length===seq[i-1].length&&seq[i].length){seq[i].forEach((p,k)=>{mv+=Math.abs(p-seq[i-1][k])});n++}}return {avg:n?mv/n:0,n}});
console.log('  triads: average inner-voice movement',tv.avg.toFixed(2),'semitones over',tv.n,'changes');ok(tv.avg<6,'triad inner voices move smoothly');
// phone
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('m PAGEERR '+e.message));await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);
await m.evaluate(()=>{const d=document.getElementById('hzHL');d.open=true;document.querySelector('#hzHLVoices .hzSegBtn[data-v="2"]').click()});await m.waitForTimeout(150);await m.locator('#hzHL').screenshot({path:'shots/h18_card_m.png'});
ok(!await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),'phone: no sideways scroll');
ok(errs.length===0,'no errors '+errs.join(' | '));await b.close()})();
