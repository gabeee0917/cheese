// ev1 — Ear studio Soundboard volumes (28 Dec 2026, Maddie: "one volume slider for the echo, one for the drone, one for the notes,
// so they're all separated"): three sliders under the Soundboard tools; each moves only its own part, the drone follows while you
// drag, and they are saved with the Soundboard settings (an old save without them reads as 100%).
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const srv=require('http').createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});require('fs').createReadStream(__dirname+'/current.html').pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const SITE='http://127.0.0.1:'+srv.address().port+'/';
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const open=async p=>{await p.evaluate(()=>window.GuitarLabStudio.navigate('earStudio'));for(let i=0;i<60;i++){await p.waitForTimeout(150);if(await p.evaluate(()=>document.getElementById('earStudio')?.classList.contains('glAppReady')))break}await p.waitForTimeout(400);
 await p.evaluate(()=>[...document.querySelectorAll('#earStudio .glAppJump button')].find(b=>b.textContent==='Soundboard').click());await p.waitForTimeout(700);const h=await p.$('#earStudio iframe.glAppFrame');return h.contentFrame()};
const peak=(f,ms)=>f.evaluate(async ms=>{let m=0;const d=new Float32Array(2048),t0=performance.now();while(performance.now()-t0<ms){await new Promise(r=>setTimeout(r,20));for(const a of window.__taps||[]){a.getFloatTimeDomainData(d);for(const x of d)m=Math.max(m,Math.abs(x))}}return m},ms);
const setVol=(f,id,v)=>f.evaluate(([id,v])=>{const i=document.getElementById(id);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);
for(const [w,h] of [[1440,1000],[390,844]]){const ctx=await b.newContext({viewport:{width:w,height:h}});
 await ctx.addInitScript(()=>{const oc=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...r){try{if(d instanceof AudioDestinationNode&&!(this.context instanceof OfflineAudioContext)){const c=this.context;if(!c.__tap){c.__tap=c.createAnalyser();c.__tap.fftSize=2048;(window.__taps=window.__taps||[]).push(c.__tap)}oc.call(this,c.__tap)}}catch(e){}return oc.call(this,d,...r)}});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(SITE);await p.waitForTimeout(1200);let f=await open(p);f.page().on('pageerror',e=>errs.push('frame '+e.message));
 const lay=await f.evaluate(()=>{const v=document.getElementById('padVols'),ins=[...v.querySelectorAll('input[type=range]')];return {shown:!!v&&v.getBoundingClientRect().height>0,labels:[...v.querySelectorAll('.pad-vol span')].map(s=>s.textContent).join(','),widths:ins.map(i=>Math.round(i.getBoundingClientRect().width)),vals:ins.map(i=>i.value).join(','),outs:[...v.querySelectorAll('output')].map(o=>o.textContent).join(','),side:document.documentElement.scrollWidth-document.documentElement.clientWidth}});
 ok(lay.shown&&lay.labels==='Notes,Echo,Drone'&&lay.vals==='100,100,100'&&lay.outs==='100%,100%,100%'&&lay.widths.every(x=>x>=(w<600?150:50))&&lay.side<=1,`${w} px: Notes, Echo and Drone sliders under the Soundboard tools, at 100% (widths ${lay.widths.join('/')}, sideways scroll ${lay.side})`);
 if(w===1440){
  // notes
  const tile=async()=>{await f.evaluate(()=>{const t=document.querySelector('#padBoard [data-midi]');t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));t.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));t.click()})};
  await tile();await p.waitForTimeout(1500);
  const n1=(await (async()=>{await tile();return peak(f,700)})());await p.waitForTimeout(900);
  await setVol(f,'padVolNote',40);const n2=(await (async()=>{await tile();return peak(f,700)})());await p.waitForTimeout(900);
  await setVol(f,'padVolNote',100);const n3=(await (async()=>{await tile();return peak(f,700)})());await p.waitForTimeout(900);
  const nr=n2/((n1+n3)/2);
  ok(n1>.02&&n3>.02&&nr<.75&&nr>.12,`Notes at 40% are quieter than at 100% (${n2.toFixed(3)} vs ${n1.toFixed(3)} / ${n3.toFixed(3)}, ×${nr.toFixed(2)})`);
  // echo
  await f.evaluate(()=>{const e=document.getElementById('padEcho');if(e.getAttribute('aria-pressed')!=='true')e.click()});await p.waitForTimeout(2600);
  const show=async()=>{await f.evaluate(()=>[...document.querySelectorAll('#padEchoBox button')].find(b=>b.textContent==='Show me').click());return peak(f,2600)};
  const e1=await show();await setVol(f,'padVolNote',30);const e2=await show();await setVol(f,'padVolEcho',35);const e3=await show();await setVol(f,'padVolEcho',100);await setVol(f,'padVolNote',100);
  ok(e1>.02&&Math.abs(e2/e1-1)<.3&&e3/e1<.75,`Echo has its own level: Notes at 30% leave the Echo phrase as it was (${e2.toFixed(3)} vs ${e1.toFixed(3)}); Echo at 35% turns it down (${e3.toFixed(3)})`);
  await f.evaluate(()=>{const e=document.getElementById('padEcho');if(e.getAttribute('aria-pressed')==='true')e.click()});
  // drone
  await f.evaluate(()=>document.getElementById('padDrone').click());await p.waitForTimeout(1900);
  const d1=await peak(f,500);await setVol(f,'padVolDrone',200);await p.waitForTimeout(350);const d2=await peak(f,500);await setVol(f,'padVolDrone',0);await p.waitForTimeout(350);const d3=await peak(f,500);
  const lvl=await f.evaluate(()=>window.EarTest&&window.EarTest.pad?window.EarTest.pad().vDrone:null);
  ok(d1>.005&&d2/d1>1.6&&d2/d1<3&&d3<d1*.15,`Drone follows its slider while you drag: 100% ${d1.toFixed(3)}, 200% ${d2.toFixed(3)} (×${(d2/d1).toFixed(2)}), 0% ${d3.toFixed(3)}`);
  await setVol(f,'padVolDrone',60);await f.evaluate(()=>document.getElementById('padDrone').click());await setVol(f,'padVolNote',85);await setVol(f,'padVolEcho',120);
  const saved=await f.evaluate(()=>JSON.parse(localStorage.getItem('ear.sounds.v1')||'{}'));
  ok(saved.vNote===.85&&saved.vEcho===1.2&&saved.vDrone===.6&&saved.binst,`saved with the Soundboard settings in ear.sounds.v1 (Notes ${saved.vNote}, Echo ${saved.vEcho}, Drone ${saved.vDrone}; other settings kept)`);
  await p.reload();await p.waitForTimeout(1200);f=await open(p);
  const back=await f.evaluate(()=>[...document.querySelectorAll('#padVols input')].map(i=>i.value).join(',')+' '+[...document.querySelectorAll('#padVols output')].map(o=>o.textContent).join(','));
  ok(back==='85,120,60 85%,120%,60%',`after a reload the sliders come back where you left them (${back})`);
  // an old save, from before the sliders, reads as 100%
  await f.evaluate(()=>{const v=JSON.parse(localStorage.getItem('ear.sounds.v1'));delete v.vNote;delete v.vEcho;delete v.vDrone;v.echoLen=5;localStorage.setItem('ear.sounds.v1',JSON.stringify(v))});
  await p.reload();await p.waitForTimeout(1200);f=await open(p);
  const old=await f.evaluate(()=>[...document.querySelectorAll('#padVols input')].map(i=>i.value).join(',')+' echoLen '+JSON.parse(localStorage.getItem('ear.sounds.v1')).echoLen);
  ok(old==='100,100,100 echoLen 5',`an old save without them reads as 100%, and keeps its other settings (${old})`);
 }
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
await b.close();srv.close();console.log(fails?'ERRORS: '+fails:'ERRORS: none');process.exit(fails?1:0)})();
