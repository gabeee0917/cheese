// ek1 — Ear studio: practise one key in major, minor or both (23 Dec 2026, Maddie): Practice → Practise in offers every key as
// major, as minor, and as major + minor on the same 1; "both" draws only those two keys, is kept after a reload, and old choices still read.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const srv=require('http').createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});require('fs').createReadStream(__dirname+'/current.html').pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const SITE='http://127.0.0.1:'+srv.address().port+'/';
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const open=async p=>{await p.evaluate(()=>window.GuitarLabStudio.navigate('earStudio'));for(let i=0;i<60;i++){await p.waitForTimeout(150);if(await p.evaluate(()=>document.getElementById('earStudio')?.classList.contains('glAppReady')))break}await p.waitForTimeout(600);
 const h=await p.$('#earStudio iframe.glAppFrame');const f=await h.contentFrame();await f.evaluate(()=>{const t=document.getElementById('tab-train');if(t)t.click()});await p.waitForTimeout(300);return f};
const pick=(f,v)=>f.evaluate(v=>{const s=document.getElementById('practiceKey');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))},v);
for(const [w,h] of [[1440,1000],[390,844]]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(SITE);await p.waitForTimeout(1200);let f=await open(p);f.page().on('pageerror',e=>errs.push('frame '+e.message));
 const opts=await f.evaluate(()=>[...document.getElementById('practiceKey').options].map(o=>[o.value,o.textContent]));
 const both=opts.filter(o=>o[0].startsWith('both:'));
 ok(opts.length===37&&opts.filter(o=>/^major:/.test(o[0])).length===12&&opts.filter(o=>/^minor:/.test(o[0])).length===12&&both.length===12,`Practise in: all keys, 12 major, 12 minor and 12 major + minor (${opts.length} choices) [${w}]`);
 ok(both.find(o=>o[0]==='both:0')?.[1]==='C major + C minor'&&both.find(o=>o[0]==='both:3')?.[1]==='A major + A minor'&&both.find(o=>o[0]==='both:7')?.[1]==='D♭ major + C♯ minor',`each pair is one 1 in both modes: ${both.slice(0,4).map(o=>o[1]).join(', ')} … D♭ → ${both.find(o=>o[0]==='both:7')?.[1]}`);
 if(w===1440){
  await pick(f,'both:0');await p.waitForTimeout(200);const seen={};
  for(let i=0;i<16;i++){await pick(f,'both:0');await p.waitForTimeout(60);const k=await f.evaluate(()=>window.EarTest.key());seen[k]=(seen[k]||0)+1}
  // what the app holds, printed if this ever fails again (it drew only major:0 once in a suite run, 24 Dec; not seen in 6 reruns alone or busy)
  const diag=Object.keys(seen).length<2?' | selects '+await f.evaluate(()=>document.querySelectorAll('#practiceKey').length)+', value '+await f.evaluate(()=>document.getElementById('practiceKey').value)+', heading “'+await f.evaluate(()=>document.querySelector('#practiceSetup summary').textContent)+'”':'';
  ok(Object.keys(seen).sort().join()==='major:0,minor:9'&&seen['major:0']>=4&&seen['minor:9']>=4,'C major + C minor practises only C major and C minor, both often: '+JSON.stringify(seen)+diag);
  const sum=await f.evaluate(()=>document.querySelector('#practiceSetup summary').textContent);
  ok(/C major \+ C minor$/.test(sum),'the Practice heading names the pair: “'+sum+'”');
  await p.reload();await p.waitForTimeout(1200);f=await open(p);
  const kept=await f.evaluate(()=>({v:document.getElementById('practiceKey').value,k:window.EarTest.key()}));
  ok(kept.v==='both:0'&&/^(major:0|minor:9)$/.test(kept.k),'kept after reloading ('+kept.v+', now in '+kept.k+')');
  // single keys still work as before
  await pick(f,'minor:9');await p.waitForTimeout(100);const ks=new Set();for(let i=0;i<6;i++){await pick(f,'minor:9');await p.waitForTimeout(40);ks.add(await f.evaluate(()=>window.EarTest.key()))}
  ok([...ks].join()==='minor:9','one key alone still practises just that key ('+[...ks].join()+')');
  await pick(f,'all');await p.waitForTimeout(100);
 }
 const sw=await f.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(sw<=0,`no sideways scroll in the Ear studio [${w}]`);
 await ctx.close()}
// a saved choice, an old one and bad ones read safely (seeded before the app starts: the app saves its own settings when a page closes)
for(const [val,want] of [['both:5','both:5'],['major:4','major:4'],['both:13','all'],['both:x','all']]){
 const ctx=await b.newContext({viewport:{width:1440,height:1000}});
 await ctx.addInitScript(val=>{if(window===window.top&&location.protocol==='http:'&&window.name!=='ek1'){window.name='ek1';localStorage.setItem('ear.practice.v2',JSON.stringify({studyKey:val}))}},val);
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(SITE);await p.waitForTimeout(1200);const f=await open(p);
 const r=await f.evaluate(()=>({v:document.getElementById('practiceKey').value,k:window.EarTest.key()}));
 ok(r.v===want&&(want!=='both:5'||/^(major:5|minor:2)$/.test(r.k)),`a saved “${val}” reads as ${want} (${r.v}, practising ${r.k})`);await ctx.close()}
ok(!errs.length,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
await b.close();srv.close();console.log(fails?'ERRORS: '+fails:'ERRORS: none');process.exit(fails?1:0)})();
