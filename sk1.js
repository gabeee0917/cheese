// sk1 — 19 Dec 2026 (Maddie): no sound anywhere on the site in iPhone Safari, while Chrome on the same iPhone played fine.
// The sound keeper (metro/sound-keeper.js on the site, apps/bridge.js in every tool frame): on a tap it asks the iPhone for
// media volume (so the ring/silent switch does not mute the site), never while a mic is open, and wakes any audio context the
// phone left 'interrupted' after a call, Siri or the lock screen. Chromium has neither, so both are faked here.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const srv=require('http').createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});require('fs').createReadStream(__dirname+'/current.html').pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const SITE='http://127.0.0.1:'+srv.address().port+'/';
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const ctx=await b.newContext({viewport:{width:1440,height:900}});
// an iPhone-like audio session, and a tap on whatever reaches the speakers
await ctx.addInitScript(()=>{try{Object.defineProperty(navigator,'audioSession',{configurable:true,value:{type:'auto'}})}catch(e){}
 const oc=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...r){try{if(d instanceof AudioDestinationNode&&!(this.context instanceof OfflineAudioContext)){const c=this.context;if(!c.__tap){c.__tap=c.createAnalyser();c.__tap.fftSize=2048;(window.__taps=window.__taps||[]).push(c.__tap)}oc.call(this,c.__tap)}}catch(e){}return oc.call(this,d,...r)}});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|net::/.test(m.text()))errs.push('console '+m.text().slice(0,160))});
await p.goto(SITE);await p.waitForTimeout(1200);
const r1=await p.evaluate(()=>{const K=window.__glSoundKeeper,n=document.querySelectorAll('script[data-source="metro/sound-keeper.js"]').length;
 const head=document.head.firstElementChild&&document.head.querySelector('script')===document.querySelector('script[data-source="metro/sound-keeper.js"]');
 const c=new AudioContext();const inst=c instanceof AudioContext&&c instanceof BaseAudioContext;const seen=K.contexts().indexOf(c)>=0;
 let opt=false;try{const c2=new AudioContext({latencyHint:'interactive'});opt=c2 instanceof AudioContext;c2.close()}catch(e){}c.close();
 return {n,head,keeper:!!K,inst,seen,opt}});
ok(r1.n===1&&r1.keeper,'one sound keeper on the page ('+r1.n+')');
ok(r1.head,'the keeper is the first script in the head (before any audio is made)');
ok(r1.inst&&r1.seen&&r1.opt,'contexts made through the keeper are real audio contexts and the keeper sees them');
// the site's own context, faked 'interrupted' the way iPhone Safari leaves it after a call
const r2=await p.evaluate(()=>{const C=window.GuitarLabCore.ensureCtx();const seen=window.__glSoundKeeper.contexts().indexOf(C)>=0;window.__skn=0;
 Object.defineProperty(C,'state',{configurable:true,get:()=>'interrupted'});const rs=C.resume;C.resume=function(){window.__skn++;return rs.call(C)};navigator.audioSession.type='auto';return {seen}});
await p.mouse.click(720,20);await p.waitForTimeout(150);
const r3=await p.evaluate(()=>{const C=window.GuitarLabCore.getAudioCtx();delete C.state;delete C.resume;return {n:window.__skn,type:navigator.audioSession.type}});
ok(r2.seen,'the keeper sees the site sound');
ok(r3.type==='playback','a tap asks the iPhone for media volume, so the silent switch does not mute the site ('+r3.type+')');
ok(r3.n>=1,'an interrupted site context wakes on the next tap ('+r3.n+')');
// never while a mic is open: the call speaker setting stays
const r5=await p.evaluate(()=>{window.GuitarLabMic.report('sk1',1);navigator.audioSession.type='play-and-record';window.__glSoundKeeper.wake();const during=navigator.audioSession.type;
 window.GuitarLabMic.report('sk1',0);const after=navigator.audioSession.type;return {during,after}});
ok(r5.during==='play-and-record','with a mic open the keeper leaves the audio session alone');
ok(r5.after==='playback','closing the mic hands the loudspeaker back ('+r5.after+')');
// sound still reaches the speakers: two metronome clicks on the real context
const r6=await p.evaluate(async()=>{const C=window.GuitarLabCore.getAudioCtx();if(C.state!=='running')await C.resume();const t=C.currentTime+.05;window.GuitarLabMetroClick(t,'accent',1);window.GuitarLabMetroClick(t+.25,'beat',1);
 let pk=0;const T=(window.__taps||[]).filter(a=>a.context===C);const d=new Float32Array(2048);for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,15));for(const a of T){a.getFloatTimeDomainData(d);for(const x of d)pk=Math.max(pk,Math.abs(x))}}return {pk,taps:T.length}});
ok(r6.pk>.05,'the metronome still sounds through the site context (peak '+r6.pk.toFixed(3)+')');
// inside a tool frame (Ear studio): the same, through the bridge
await p.evaluate(()=>window.GuitarLabStudio.navigate('earStudio'));for(let i=0;i<60;i++){await p.waitForTimeout(200);if(await p.evaluate(()=>document.getElementById('earStudio').classList.contains('glAppReady')))break}
const fh=await p.$('#earStudio iframe.glAppFrame');const f=await fh.contentFrame();f.page().on('pageerror',e=>errs.push('frame '+e.message));
const r7=await f.evaluate(()=>{navigator.audioSession.type='auto';window.parent.navigator.audioSession.type='auto';const c=new AudioContext();window.__sk=c;let called=0;
 Object.defineProperty(c,'state',{configurable:true,get:()=>'interrupted'});const rs=c.resume;c.resume=function(){called++;window.__skn=called;return rs.call(c)};return c instanceof AudioContext});
const bb=await fh.boundingBox();await p.mouse.click(bb.x+bb.width/2,bb.y+8);await p.waitForTimeout(150);
const r8=await f.evaluate(()=>{const c=window.__sk;delete c.state;delete c.resume;c.close();return {n:window.__skn||0,type:navigator.audioSession.type,parent:window.parent.navigator.audioSession.type}});
ok(r7,'tool frames still make real audio contexts');
ok(r8.n>=1,'a tap inside a tool wakes its interrupted context ('+r8.n+')');
ok(r8.type==='playback'&&r8.parent==='playback','a tap inside a tool asks for media volume in the tool and on the site ('+r8.type+', '+r8.parent+')');
const r9=await f.evaluate(async()=>{Sound.ensure();for(let i=0;i<80&&Sound.ready<Sound.total;i++)await new Promise(r=>setTimeout(r,100));
 const T=window.__taps||[];Sound.play({parts:[[60],[64],[67]],gap:.2});let pk=0;const d=new Float32Array(2048);for(let i=0;i<50;i++){await new Promise(r=>setTimeout(r,20));for(const a of T){a.getFloatTimeDomainData(d);for(const x of d)pk=Math.max(pk,Math.abs(x))}}return pk});
ok(r9>.05,'the Ear studio still sounds (peak '+r9.toFixed(3)+')');
ok(errs.length===0,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
console.log(fails?'FAILURES: '+fails:'ALL PASS');await b.close();srv.close();process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crashed: '+e.message);process.exit(1)});
