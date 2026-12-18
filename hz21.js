// H27: clichés, new qualities, 3-part shapes and spacing
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);
const run=(line,key,mode,rh)=>H(([line,key,mode,rh])=>{const R=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};set('hzKey',String(R.indexOf(key)));set('hzMode',mode);set('hzRhythm',rh);
 document.getElementById('hzText').value=line;document.getElementById('hzApply').click();const D=GuitarLabHzDebug();D.compute();const C=window.GuitarLabCore;const out={};for(const st of ['diatonic','borrowed','chromatic','jazz'])out[st]=(D.hz.opts[st]||[]).map(o=>o.slots.map(s=>C.chordName(s.ch.r,s.ch.q)).join(' '));return out},[line,key,mode,rh]);
ok(await H(()=>{const C=window.GuitarLabCore;return C.chordName(9,'mmaj7')==='Am(maj7)'&&C.chordName(7,'7#5')==='G7♯5'&&C.CHORDS.mmaj7.length===4}),'new chord types: Am(maj7) and G7♯5');
let r=await run('1:2 7:2 b7:2 6:2','A','minor','note');ok(['borrowed','chromatic','jazz'].every(st=>r[st].includes('Am Am(maj7) Am7 Am6')),'minor line cliché offered: '+r.chromatic.find(x=>/maj7\)/.test(x)));
r=await run('5:2 #5:2 6:2 b7:2 6:4','C','major','note');ok(r.chromatic.some(x=>/^C Caug C6 C7/.test(x)),'rising cliché offered: '+r.chromatic.find(x=>/aug/.test(x)));
r=await run('1 7 b7 6 5:4','C','major','note');ok(r.chromatic.some(x=>/^C Cmaj7 C7 C6/.test(x)),'major line cliché offered: '+r.chromatic.find(x=>/C7 C6/.test(x)));
r=await run('1 1 1 1 7 7 7 7 b7 b7 b7 b7 6 6 6 6','A','minor','beat2');ok(r.chromatic.some(x=>x==='Am Am Am(maj7) Am(maj7) Am7 Am7 Am6 Am6'),'cliché over repeated notes');
await run('1:2 7:2 b7:2 6:2','A','minor','note');await H(()=>{const D=GuitarLabHzDebug();D.hz.style='chromatic'});
const why=await H(()=>{const b=[...document.querySelectorAll('.hzOptBtn, .hzOpt, [data-opt]')];return document.getElementById('hzResults').textContent});
// pick the cliché option in Chromatic and read the why text
const w=await H(()=>{const D=GuitarLabHzDebug();const st=[...document.querySelectorAll('#hzStyleSeg .hzSegBtn, [data-style]')].find(x=>(x.dataset.style||x.dataset.v)==='chromatic');if(st)st.click();const ob=[...document.querySelectorAll('#hzOptRow button, .hzOptTabs button, [data-o]')];const k=(D.hz.opts.chromatic||[]).findIndex(o=>o.cliche);const b=ob.find(x=>+(x.dataset.o??x.dataset.i??-1)===k);if(b)b.click();return {k,btns:ob.length,why:[...document.querySelectorAll('#hzResults .hzWhy li')].map(l=>l.textContent).join(' | ')}});
console.log('  ',JSON.stringify(w).slice(0,400));
// 3-part: new shapes and spread
await run('3 2 1 2 3 3 3:2 2 2 2:2 3 5 5:2','C','major','note');await H(()=>{document.getElementById('hzHL').open=true});
const click=(id,v)=>H(([id,v])=>document.querySelector(`#${id} .hzSegBtn[data-v="${v}"]`).click(),[id,v]);
const dump=()=>H(()=>{const T=window.GuitarLabCore.TUNING;return GuitarLabHzDebug().hz.notes.map(n=>{const w=(n.with||[]).filter(e=>e.gen);const ps=[n.m,...w.map(e=>e.m)].sort((a,b)=>a-b);const fr=[n.f,...w.map(e=>e.f)].filter(f=>f>0);return {m:n.m,w:w.map(e=>e.m),spread:ps.at(-1)-ps[0],span:fr.length>1?Math.max(...fr)-Math.min(...fr):0,ok:[[n.s,n.f,n.m],...w.map(e=>[e.s,e.f,e.m])].every(([s,f,m])=>T[s]+f===m)}})});
await click('hzHLVoices','2');await click('hzHLMode','fixed');await click('hzHLSide3','below');await click('hzHLSpace','close');
await click('hzHLFix3','six3');await p.click('#hzHL >> text=Add to the whole line');await p.waitForTimeout(200);let d=await dump();
ok(d.every(x=>x.w.length===2&&x.w.includes(x.m-5)&&x.w.includes(x.m-9)&&x.ok&&x.span<=4),'6th chords: a 4th and a 6th under every note');
await click('hzHLFix3','cl');await p.click('#hzHL >> text=Add to the whole line');await p.waitForTimeout(200);d=await dump();
ok(d.every(x=>x.w.length===2&&x.w.includes(x.m-2)&&x.w.includes(x.m-7)&&x.ok&&x.span<=4),'clusters: a 2nd and a 5th under every note');
await click('hzHLMode','key');await click('hzHLSpace','open');await p.click('#hzHL >> text=Add to the whole line');await p.waitForTimeout(200);d=await dump();console.log('   spread widths:',d.map(x=>x.spread).join(' '));
ok(d.filter(x=>x.w.length===2).length>=10&&d.filter(x=>x.w.length===2).every(x=>x.spread>12&&x.ok&&x.span<=4),'spread out: wider than an octave, still playable');
ok(await H(()=>!document.getElementById('hzHLSpace').closest('.hzHLRow').hidden),'Spacing shows with 2 voices');await click('hzHLVoices','1');ok(await H(()=>document.getElementById('hzHLSpace').closest('.hzHLRow').hidden),'and hides with 1 voice');
await click('hzHLVoices','2');await click('hzHLSpace','close');await click('hzHLVoices','1');
// chords move under long notes
await run('3 4 5:6 6 5 3:4 2 1:4','C','major','beat2');const n0=await H(()=>GuitarLabHzDebug().hz.notes.length),s0=await H(()=>GuitarLabHzDebug().opt.slots.length);
await p.click('#hzUnderBtn');await p.waitForTimeout(300);const aft=await H(()=>{const D=GuitarLabHzDebug();return {n:D.hz.notes.length,slots:D.opt.slots.length,ties:D.hz.notes.filter(n=>n.tie).length,beats:D.hz.notes.reduce((a,n)=>a+n.len,0)}});
ok(aft.n>n0&&aft.slots>s0&&aft.ties===aft.n-n0&&Math.abs(aft.beats-19)<1e-6,'long notes split into tied pieces, same total length, more chords ('+JSON.stringify(aft)+')');
await H(()=>document.getElementById('hzUndo').click());await p.waitForTimeout(200);ok(await H(()=>GuitarLabHzDebug().hz.notes.length)===n0,'undo puts the long notes back');
// The explicit tie edit follows the shortened cell before a triple-metre barline.
await H(()=>{GuitarLabHzDebug().hz.ts=[3,4]});
await run('r:2 1:4 5:3','C','major','beat2bar');
const timing=()=>H(()=>GuitarLabHzDebug().timing().map(({t,n})=>[t,n.len,!!n.tie,n.m]));
const beforeGridSplit=await timing();
await p.click('#hzUnderBtn');
const split=await timing();
const [low,high]=beforeGridSplit.map(n=>n[3]);
ok(JSON.stringify(split)===JSON.stringify([[2,1,true,low],[3,2,true,low],[5,1,false,low],[6,2,true,high],[8,1,false,high]]),
 'bar-aligned long-note cuts follow the grid and retain the pitch and length');
await H(()=>document.getElementById('hzUndo').click());
ok(JSON.stringify(await timing())===JSON.stringify(beforeGridSplit),'undo restores the unsplit written notes');
await H(()=>{GuitarLabHzDebug().hz.ts=[4,4]});
// palette shows the new chord types
await run('3 2 1:2','C','major','note');await H(()=>{const b=[...document.querySelectorAll('#hzResults .hzActs button')].find(x=>/Swap chord/.test(x.textContent));b.click()});await p.waitForTimeout(200);
// phone
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('m PAGEERR '+e.message));await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);
await m.evaluate(()=>{const d=document.getElementById('hzHL');d.open=true;document.querySelector('#hzHLVoices .hzSegBtn[data-v="2"]').click()});await m.waitForTimeout(150);await m.locator('#hzHL').screenshot({path:'shots/h27_card_m.png'});
ok(!await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),'phone: no sideways scroll');
await m.evaluate(()=>document.querySelector('#hzHLVoices .hzSegBtn[data-v="1"]').click());
ok(errs.length===0,'no errors '+errs.join(' | '));await b.close()})();
