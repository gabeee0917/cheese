// er1 — Random melody on the Ear studio Soundboard (21 Dec 2026, Maddie): a melody of 2 to 8 notes played without saying what
// it is, revealed on request, leaning toward the moves between degrees heard least; kept with the Soundboard settings.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const srv=require('http').createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});require('fs').createReadStream(__dirname+'/current.html').pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const SITE='http://127.0.0.1:'+srv.address().port+'/';
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const open=async p=>{await p.evaluate(()=>window.GuitarLabStudio.navigate('earStudio'));for(let i=0;i<60;i++){await p.waitForTimeout(150);if(await p.evaluate(()=>document.getElementById('earStudio')?.classList.contains('glAppReady')))break}await p.waitForTimeout(400);
 await p.evaluate(()=>[...document.querySelectorAll('#earStudio .glAppJump button')].find(b=>b.textContent==='Soundboard').click());await p.waitForTimeout(700);const h=await p.$('#earStudio iframe.glAppFrame');return h.contentFrame()};
for(const [w,h] of [[1440,1000],[390,844]]){const ctx=await b.newContext({viewport:{width:w,height:h}});
 await ctx.addInitScript(()=>{const oc=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...r){try{if(d instanceof AudioDestinationNode&&!(this.context instanceof OfflineAudioContext)){const c=this.context;if(!c.__tap){c.__tap=c.createAnalyser();c.__tap.fftSize=2048;(window.__taps=window.__taps||[]).push(c.__tap)}oc.call(this,c.__tap)}}catch(e){}return oc.call(this,d,...r)}});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(SITE);await p.waitForTimeout(1200);let f=await open(p);f.page().on('pageerror',e=>errs.push('frame '+e.message));
 if(w===1440){
  await f.evaluate(()=>{const e=document.getElementById('padEcho');if(e.getAttribute('aria-pressed')!=='true')e.click()});await p.waitForTimeout(100);
  await f.evaluate(()=>document.getElementById('padRand').click());await p.waitForTimeout(300);
  const r1=await f.evaluate(()=>{const P=window.EarTest.pad(),box=document.getElementById('padRandBox');return {shown:!box.hidden,echo:!!P.echo,echoBox:!document.getElementById('padEchoBox').hidden,n:P.rand&&P.rand.notes.length,slots:box.querySelectorAll('.echo-slot').length,hidden:[...box.querySelectorAll('.echo-slot')].every(s=>s.textContent.trim()==='?'),pressed:document.getElementById('padRand').getAttribute('aria-pressed')}});
  ok(r1.shown&&r1.pressed==='true'&&!r1.echo&&!r1.echoBox,'Random opens on the Soundboard (and closes Echo)');
  ok(r1.n===4&&r1.slots===4&&r1.hidden,'a 4-note melody, shown only as ? until you reveal it');
  // it plays
  await p.waitForTimeout(500);const pk=await f.evaluate(async()=>{let m=0;const d=new Float32Array(2048);for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,25));for(const a of window.__taps||[]){a.getFloatTimeDomainData(d);for(const x of d)m=Math.max(m,Math.abs(x))}}return m});
  ok(pk>.02,'the melody plays ('+pk.toFixed(3)+')');
  // every length 2 to 8; notes stay humable
  const r2=await f.evaluate(()=>{const out=[],bad=[];for(const k of [2,3,4,5,6,7,8]){[...document.querySelectorAll('#padRandBox .rand-len button')].find(b=>b.textContent===String(k)).click();
    for(let t=0;t<15;t++){document.querySelector('#padRandBox .echo-next').click();const ns=window.EarTest.pad().rand.notes,ms=ns.map(n=>n.midi);if(ns.length!==k)bad.push('len '+k+'→'+ns.length);
     if(Math.max(...ms)-Math.min(...ms)>14)bad.push('span '+ms);ns.forEach((n,i)=>{if(i&&(n.label===ns[i-1].label||Math.abs(n.midi-ns[i-1].midi)>12))bad.push('move '+ms)})}
    out.push(document.querySelectorAll('#padRandBox .echo-slot').length)}return {out,bad:bad.slice(0,4),len:window.EarTest.pad().rLen}});
  ok(r2.out.join()==='2,3,4,5,6,7,8'&&!r2.bad.length&&r2.len===8,'2 to 8 notes, each a new degree, within a 9th'+(r2.bad.length?': '+r2.bad.join(' | '):''));
  // variety: from a fresh count, 60 six-note melodies (300 moves) reach almost every move between degrees
  const r3=await f.evaluate(()=>{[...document.querySelectorAll('#padRandBox .rand-len button')].find(b=>b.textContent==='6').click();
    const before=Object.assign({},window.EarTest.pad().rCov);for(let t=0;t<60;t++)document.querySelector('#padRandBox .echo-next').click();
    const cov=window.EarTest.pad().rCov,moves=Object.keys(cov).filter(k=>!k.startsWith('@')),labels=[...new Set(window.EarTest.pad().rows.flat().filter(Boolean).map(n=>n.label))];
    const of=labels.length*(labels.length-1)*2,got=moves.filter(k=>cov[k]>0).length,vals=moves.map(k=>cov[k]);
    return {got,of,max:Math.max(...vals),min:Math.min(...vals),heard:document.querySelector('#padRandBox .rand-heard').textContent,starts:new Set(Object.keys(cov).filter(k=>k.startsWith('@'))).size}});
  ok(r3.got>=r3.of-4&&r3.max<=r3.min*6+6&&r3.starts>=7,`variety: ${r3.got} of ${r3.of} moves heard, each ${r3.min}–${r3.max} times, ${r3.starts} different starting degrees (${r3.heard})`);
  // reveal
  const r4=await f.evaluate(()=>{[...document.querySelectorAll('#padRandBox .rand-btns button')].find(b=>b.textContent==='Reveal').click();const P=window.EarTest.pad(),sl=[...document.querySelectorAll('#padRandBox .echo-slot')];
    const ok1=sl.every((s,i)=>s.querySelector('.echo-deg')&&s.querySelector('.echo-deg').textContent===P.rand.notes[i].label),ivs=sl.slice(1).map(s=>s.querySelector('.rand-iv').textContent);
    [...document.querySelectorAll('#padRandBox .rand-btns button')].find(b=>b.textContent==='Hide').click();return {ok1,ivs,shown:P.rand.shown,hid:[...document.querySelectorAll('#padRandBox .echo-slot')].every(s=>s.textContent.trim()==='?')}});
  ok(r4.ok1&&r4.ivs.every(t=>/^[↑↓] (m|M|P|tritone)/.test(t))&&r4.hid,'Reveal shows each degree and the move from the note before ('+r4.ivs.join(', ')+'); Hide covers it again');
  // start on the 1, All 12
  const r5=await f.evaluate(()=>{document.querySelector('#padRandBox .rand-from1').click();const st=[];for(let t=0;t<15;t++){document.querySelector('#padRandBox .echo-next').click();st.push(window.EarTest.pad().rand.notes[0].label)}
    document.querySelector('#padRandBox .rand-from1').click();document.getElementById('padChrom').click();const labs=new Set();
    if(!window.EarTest.pad().rand)document.getElementById('padRand').click();for(let t=0;t<30;t++){document.querySelector('#padRandBox .echo-next').click();window.EarTest.pad().rand.notes.forEach(n=>labs.add(n.label))}
    document.getElementById('padChrom').click();return {st:[...new Set(st)],labs:[...labs].filter(l=>/[♭♯]/.test(l))}});
  ok(r5.st.join()==='1','Start on the 1 starts every melody on the 1');
  ok(r5.labs.length>=3,'with All 12 on, the in-between degrees come up too ('+r5.labs.join(' ')+')');
  // kept with the Soundboard settings, after a reload
  const saved=await f.evaluate(()=>{const v=JSON.parse(localStorage.getItem('ear.sounds.v1')||'{}');return {len:v.rLen,n:Object.keys(v.rCov||{}).length,pane:v.pane,binst:v.binst}});
  await p.reload();await p.waitForTimeout(1200);f=await open(p);
  const after=await f.evaluate(()=>{const P=window.EarTest.pad();return {len:P.rLen,n:Object.keys(P.rCov).length}});
  ok(saved.len===6&&saved.n>=60&&after.len===6&&after.n===saved.n&&saved.binst,`the length and the move counts are kept after a reload (${after.n} counted), next to the other Soundboard settings`);
  // Echo closes Random
  const r6=await f.evaluate(()=>{document.getElementById('padRand').click();document.getElementById('padEcho').click();const P=window.EarTest.pad();const o={rand:!!P.rand,box:!document.getElementById('padRandBox').hidden,echo:!!P.echo};document.getElementById('padEcho').click();return o});
  ok(!r6.rand&&!r6.box&&r6.echo,'opening Echo closes Random');
 } else {
  await f.evaluate(()=>{if(!window.EarTest.pad().rand)document.getElementById('padRand').click();[...document.querySelectorAll('#padRandBox .rand-len button')].find(b=>b.textContent==='8').click();[...document.querySelectorAll('#padRandBox .rand-btns button')].find(b=>b.textContent==='Reveal').click()});await p.waitForTimeout(200);
  const r=await f.evaluate(()=>{const box=document.getElementById('padRandBox').getBoundingClientRect();return {sw:document.documentElement.scrollWidth,iw:innerWidth,right:Math.round(box.right),slots:document.querySelectorAll('#padRandBox .echo-slot').length}});
  ok(r.sw<=r.iw&&r.right<=r.iw&&r.slots===8,`390 px: eight revealed notes fit without sideways scroll (${r.sw}/${r.iw})`);
 }
 await ctx.close()}
ok(errs.length===0,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
console.log(fails?'FAILURES: '+fails:'ALL PASS');await b.close();srv.close();process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crashed: '+e.message);process.exit(1)});
