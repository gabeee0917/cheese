// Metronome volume (14 Dec 2026): louder click through a limiter, the slider to 200% (on phones from the speaker button),
// a boost while a tool has the mic open on an iPhone, and Fret Recall closing the mic when a run ends.
const {chromium,devices}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const srv=require('http').createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});require('fs').createReadStream(__dirname+'/current.html').pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const SITE='http://127.0.0.1:'+srv.address().port+'/';
const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+__dirname+'/testdata/c3pluck.wav','--autoplay-policy=no-user-gesture-required']});const errs=[];
// loudness of one click, rendered offline: RMS (dB) and peak
const level=(p,v,kind)=>p.evaluate(async([v,kind])=>{const C=window.GuitarLabCore,keep=C.getAudioCtx,ctx=new OfflineAudioContext(1,48000*.75,48000);C.getAudioCtx=()=>ctx;try{window.GuitarLabMetroClick(.4,kind,v);window.GuitarLabMetroClick(.6,kind,v)}finally{C.getAudioCtx=keep}
 // the second click, once the limiter has settled (as it is after the first beat)
 const buf=await ctx.startRendering(),d=buf.getChannelData(0).slice(48000*.6,48000*.75);let s=0,pk=0;for(const x of d){s+=x*x;pk=Math.max(pk,Math.abs(x))}return {db:10*Math.log10(s/d.length+1e-12),pk}},[v,kind]);
// the click before this change, rendered the same way (sine body + bright attack, peaks .72 × volume^1.2)
const oldLevel=(p,v)=>p.evaluate(async v=>{const ctx=new OfflineAudioContext(1,48000*.15,48000),t=.001,peak=.72*Math.pow(v,1.2),f=1800,out=ctx.createGain();out.connect(ctx.destination);
 const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g).connect(out);o.start(t);o.stop(t+.08);
 const o2=ctx.createOscillator(),g2=ctx.createGain();o2.type='triangle';o2.frequency.value=f*2.5;g2.gain.setValueAtTime(.0001,t);g2.gain.exponentialRampToValueAtTime(peak*.3,t+.001);g2.gain.exponentialRampToValueAtTime(.0001,t+.018);o2.connect(g2).connect(out);o2.start(t);o2.stop(t+.03);
 const buf=await ctx.startRendering(),d=buf.getChannelData(0);let s=0;for(const x of d)s+=x*x;return 10*Math.log10(s/d.length+1e-12)},v);
for(const [nm,o] of [['d',{viewport:{width:1440,height:900}}],['m',devices['iPhone 14']]]){
 const ctx=await b.newContext(o);await ctx.grantPermissions(['microphone']);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+' '+e.message));
 await p.goto(SITE);await p.waitForTimeout(1500);
 const sl=await p.evaluate(()=>{const s=document.getElementById('metro-volume'),r=s.getBoundingClientRect();return {max:s.max,w:r.width,vis:r.width>0&&getComputedStyle(s).display!=='none',pct:(document.querySelector('.metro-vol-pct')||{}).textContent}});
 if(nm==='d'){ok(sl.max==='2'&&sl.vis&&sl.w>=90&&/^\d+%$/.test(sl.pct),`${nm}: the metronome bar has its volume slider, up to 200% (${Math.round(sl.w)} px, ${sl.pct})`);
  const L={};for(const v of [.2,.45,1,1.5,2])L[v]=await level(p,v,'accent');const o1=await oldLevel(p,1),o45=await oldLevel(p,.45);
  ok(L[.2].db<L[.45].db&&L[.45].db<L[1].db&&L[1].db<L[1.5].db&&L[1.5].db<L[2].db,`louder all the way up the slider (${[.2,.45,1,1.5,2].map(v=>Math.round(v*100)+'% '+L[v].db.toFixed(1)+' dB').join(', ')})`);
  ok(L[.45].db>o45+2&&L[2].db>=o1+6,`louder than before: at the usual 45% ${(L[.45].db-o45).toFixed(1)} dB, at 200% ${(L[2].db-o1).toFixed(1)} dB above the old 100%`);
  ok(Object.values(L).every(x=>x.pk<=1.0),`no clipping, even at 200% (highest peak ${Math.max(...Object.values(L).map(x=>x.pk)).toFixed(2)})`);
  await p.setViewportSize({width:900,height:800});await p.waitForTimeout(200);
  const nb=await p.evaluate(()=>({sel:getComputedStyle(document.getElementById('metro-accent')).display,slider:document.getElementById('metro-volume').getBoundingClientRect().width}));
  await p.click('.metro-volume-icon');await p.waitForTimeout(150);
  const np=await p.evaluate(()=>({open:document.getElementById('metro-pop').getBoundingClientRect().width>200,vol:getComputedStyle(document.querySelector('#metro-pop .mp-vol')).display}));
  ok(nb.sel==='none'&&nb.slider>40&&np.open&&np.vol==='none',`${nm} at 900 px: the clicks menus hide on the bar, the slider stays (${Math.round(nb.slider)} px) and the speaker button opens the clicks panel`);
  await p.keyboard.press('Escape');await p.setViewportSize({width:1440,height:900});await p.waitForTimeout(200);
  const b1=await level(p,1,'beat');ok(b1.db<L[1].db,`the 1 of the bar is still the loudest click (${L[1].db.toFixed(1)} vs ${b1.db.toFixed(1)} dB)`);
  ok(await p.evaluate(()=>{window.GuitarLabMic.report('t',1);const x=window.GuitarLabMic.boost();window.GuitarLabMic.report('t',0);return x})===1,`${nm}: on a computer an open mic changes nothing (no call speaker)`);
 }else{
  ok(!sl.vis,`${nm}: the bar keeps its single row; the slider waits behind the speaker button`);
  const btn=await p.evaluate(()=>{const i=document.querySelector('.metro-volume-icon'),r=i.getBoundingClientRect();return {w:r.width,h:r.height,vis:getComputedStyle(i).display!=='none',in:r.right<=innerWidth}});
  ok(btn.vis&&btn.w>=36&&btn.h>=36&&btn.in,`${nm}: a speaker button on the bar (${Math.round(btn.w)}×${Math.round(btn.h)})`);
  await p.tap('.metro-volume-icon');await p.waitForTimeout(200);
  const op=await p.evaluate(()=>{const s=document.getElementById('metro-volume-pop'),r=s.getBoundingClientRect(),pp=document.getElementById('metro-pop').getBoundingClientRect(),pc=document.querySelector('.mp-pct');return {vis:r.width>150,inV:pp.left>=0&&pp.right<=innerWidth&&pp.top>0,pct:pc?pc.textContent:'',exp:document.querySelector('.metro-volume-icon').getAttribute('aria-expanded'),segs:[...document.querySelectorAll('#metro-pop .mp-seg button')].map(b=>b.textContent).join(' ')}});
  ok(op.vis&&op.inV&&/%$/.test(op.pct)&&op.exp==='true'&&/Accent 1 Even 2 & 4 Quarters 8ths 16ths Triplets/.test(op.segs),`${nm}: tapping it opens a panel above the bar with the click volume (${op.pct}), the clicks and each beat (${op.segs})`);
  // Even clicks and 8ths from the panel, as on the computer's menus
  await p.tap('#metro-pop [data-for="metro-accent"] [data-v="all"]');await p.tap('#metro-pop [data-for="metro-sub"] [data-v="2"]');await p.waitForTimeout(150);
  const ev=await p.evaluate(()=>({acc:document.getElementById('metro-accent').value,sub:document.getElementById('metro-sub').value,pressed:[...document.querySelectorAll('#metro-pop [aria-pressed="true"]')].map(b=>b.textContent).join(' ')}));
  ok(ev.acc==='all'&&ev.sub==='2'&&ev.pressed==='Even 8ths',`${nm}: Even and 8ths set the metronome (${ev.acc}, ${ev.sub}; lit: ${ev.pressed})`);
  const r=await p.evaluate(()=>{const s=document.getElementById('metro-volume-pop').getBoundingClientRect();return [s.left,s.top,s.width,s.height]});
  await p.touchscreen.tap(r[0]+r[2]*.95,r[1]+r[3]/2);await p.waitForTimeout(200);
  const v=await p.evaluate(()=>({v:+document.getElementById('metro-volume').value,pct:document.querySelector('.metro-vol-pct').textContent,saved:JSON.stringify(localStorage).includes('"volume":1.9')||JSON.stringify(localStorage).match(/\\?"volume\\?":(1\.[89]\d*|2)/)!==null}));
  ok(v.v>=1.8&&/^(18|19|20)\d%$|^200%$|^19\d%$|^18\d%$/.test(v.pct),`${nm}: sliding to the far end gives about 200% (${v.pct})`);
  await p.reload();await p.waitForTimeout(1500);const kept=await p.evaluate(()=>({v:+document.getElementById('metro-volume').value,acc:document.getElementById('metro-accent').value,sub:document.getElementById('metro-sub').value}));
  ok(kept.v>=1.8&&kept.acc==='all'&&kept.sub==='2',`${nm}: volume, Even clicks and 8ths are remembered after reloading (${Math.round(kept.v*100)}%, ${kept.acc}, ${kept.sub})`);
  // 6/8: each beat is fixed and 2 & 4 does not apply, as on the bar
  await p.evaluate(()=>{const m=document.getElementById('metro-meter');m.value='6';m.dispatchEvent(new Event('change',{bubbles:true}))});await p.tap('.metro-volume-icon');await p.waitForTimeout(150);
  const six=await p.evaluate(()=>({sub:[...document.querySelectorAll('#metro-pop [data-for="metro-sub"] button')].every(b=>b.disabled),bb:document.querySelector('#metro-pop [data-v="backbeat"]').disabled}));
  ok(six.sub&&six.bb,`${nm}: in 6/8 the panel greys out each beat and 2 & 4, like the bar does`);
  await p.evaluate(()=>{const m=document.getElementById('metro-meter');m.value='4';m.dispatchEvent(new Event('change',{bubbles:true}))});await p.keyboard.press('Escape');
  await p.tap('.metro-volume-icon');await p.waitForTimeout(150);await p.touchscreen.tap(195,200);await p.waitForTimeout(200);
  ok(await p.evaluate(()=>!document.querySelector('.studio-transport').classList.contains('vol-open')),`${nm}: tapping elsewhere closes it`);
  // iPhone with a mic open: louder click, and back to normal when the mic closes
  const base=await level(p,.6,'accent');await p.evaluate(()=>window.GuitarLabMic.report('t',1));const boosted=await level(p,.6,'accent');
  const on=await p.evaluate(()=>document.documentElement.hasAttribute('data-gl-mic'));await p.evaluate(()=>window.GuitarLabMic.report('t',0));const after=await level(p,.6,'accent');
  ok(boosted.db>base.db+3&&on&&Math.abs(after.db-base.db)<.5&&boosted.pk<=1,`${nm}: while a mic is open on an iPhone the click plays ${(boosted.db-base.db).toFixed(1)} dB louder (speaker icon lit), and back when it closes`);
  // Fret Recall: the mic is open during a Play it run and closed when the run ends
  await p.evaluate(()=>window.GuitarLabStudio.navigate('fretRecall'));await p.waitForTimeout(2500);
  const f=await (await p.$('#fretRecall iframe.glAppFrame')).contentFrame();
  await f.evaluate(()=>{document.getElementById('sy-off').click();document.getElementById('in-mic').click();document.getElementById('tm-1').click()});
  // the first note has no clock: ask for C on the A string, which the fake guitar plays, then the next note runs out of time
  await f.evaluate(()=>{const R=window.__R||(window.__R=Math.random);let i=0;const seq=[1/6+.01,3/12+.01];Math.random=()=>i<2?seq[i++]:R()});
  await f.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(1200);
  const during=await p.evaluate(()=>window.GuitarLabMic.live());
  let endLive=-1;for(let i=0;i<30;i++){await p.waitForTimeout(300);const st=await f.evaluate(()=>!document.getElementById('over').hidden);if(st){await p.waitForTimeout(1200);endLive=await p.evaluate(()=>window.GuitarLabMic.live());break}}
  ok(during>=1&&endLive===0,`${nm}: Fret Recall reports its mic while a run listens (${during}) and closes it when the run ends (${endLive})`);
  ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
 }
 // the metronome still plays
 await p.evaluate(()=>window.GuitarLabStudio.navigate('today'));await p.waitForTimeout(400);
 await p.click('#metro-play');await p.waitForTimeout(1300);const playing=await p.evaluate(()=>document.getElementById('metro-play').getAttribute('aria-pressed'));await p.click('#metro-play');
 ok(playing==='true',`${nm}: the metronome starts and stops`);
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,3).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close();srv.close()})();
