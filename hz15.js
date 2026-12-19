// H14 backing track + H15 hum it
const {chromium}=require('playwright');const path=require('path');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const TD=f=>path.join(process.cwd(),'testdata',f);
(async()=>{const errs=[];
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+TD('hum90_live.wav')]});
const ctx=await b.newContext({viewport:{width:1440,height:1000}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push('console '+m.text())});
const H=(f,a)=>p.evaluate(f,a);
const open=async()=>{await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await H(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300)};
await open();
await H(()=>{document.getElementById('hzText').value='5 3 1 5 6:2 5 3 2 1:2';document.getElementById('hzApply').click()});await p.waitForTimeout(300);
await H(()=>{const d=document.getElementById('hzIdeas');d.open=true;d.scrollIntoView({block:'start'})});await p.waitForTimeout(150);
const tab=async k=>{await p.click(`#hzIdTabs .hzTechTab[data-k="${k}"]`);await p.waitForTimeout(150)};
const tabs=await H(()=>[...document.querySelectorAll('#hzIdTabs .hzTechTab')].map(b=>b.dataset.k).join(','));ok(tabs.split(',').length===9&&tabs.startsWith('chords,'),'all 9 tabs: '+tabs);
// ---- backing
await tab('back');ok(await H(()=>!!document.querySelector('#hzIdPane .hzBkDrop')),'drop zone + Choose a recording');
await p.setInputFiles('#hzBkFile',TD('backing100.wav'));await p.waitForFunction(()=>GuitarLabHzDebug().hz.bk,null,{timeout:8000});await p.waitForTimeout(200);
const bk=await H(()=>{const B=GuitarLabHzDebug().hz.bk;return {dur:+B.dur.toFixed(2),peaks:B.peaks.length,lane:!!document.querySelector('#hzTLSvg .tl-bk path.tl-bkw'),ov:!!document.querySelector('#hzIdPane .hzBkOv')}});
ok(bk.dur===20&&bk.lane&&bk.ov,'recording loaded: waveform under the tab + overview '+JSON.stringify(bk));
// click the overview at 1.0 s
const ovl=p.locator('#hzIdPane .hzBkOv');await ovl.scrollIntoViewIfNeeded();await p.waitForTimeout(400);const ov=await ovl.boundingBox();await ovl.click({position:{x:ov.width*(1.0/20),y:ov.height/2}});await p.waitForTimeout(150);
const off1=await H(()=>GuitarLabHzDebug().hz.bk.offset);ok(Math.abs(off1-1.0)<.06,'click the overview: bar 1 at '+off1+' s');
// Tap along at 100 BPM on the recording's audible clock.
await p.click('#hzIdPane >> text=Tap along…');await p.waitForFunction(()=>GuitarLabHzDebug().hz.bkSoloS,null,{timeout:5000});
await p.waitForFunction(()=>{
 const {bkSoloS:source,bkTap:tap}=GuitarLabHzDebug().hz;
 if(!source||!tap)return false;
 if(tap.taps.length===6)return true;
 const {ctx,off,when}=source;
 const latency=(ctx.outputLatency||0)+(ctx.baseLatency||0);
 if(off+ctx.currentTime-when-latency>=1+tap.taps.length*.6){
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',bubbles:true}));
 }
 return false;
},null,{polling:8,timeout:10000});
await p.click('#hzIdPane >> text=Done');await p.waitForTimeout(200);
const tap=await H(()=>({off:GuitarLabHzDebug().hz.bk.offset,bpm:GuitarLabHzDebug().hz.bkTapBpm,st:document.getElementById('hzStatus').textContent}));
ok(Math.abs(tap.off-1.0)<.09&&tap.bpm>=97&&tap.bpm<=103,'tap along: bar 1 at '+tap.off.toFixed(3)+' s, '+tap.bpm+' BPM');console.log('   ',tap.st);
const useB=await H(()=>{const b=[...document.querySelectorAll('#hzIdPane button')].find(b=>/^Use \d+ BPM/.test(b.textContent));if(b){b.click();return true}return false});await p.waitForTimeout(150);
ok(useB&&await H(()=>+document.getElementById('hzBpm').value)===tap.bpm,'Use '+tap.bpm+' BPM sets the tempo');
// drag the lane one beat to the right
await p.locator('#hzTLScroll').scrollIntoViewIfNeeded();const lane=await p.locator('#hzTLSvg .tl-bkbg').boundingBox();const ppb=await H(()=>GuitarLabHzDebug().hz.ppbNow);const o0=await H(()=>GuitarLabHzDebug().hz.bk.offset);
await p.mouse.move(lane.x+200,lane.y+lane.height/2);await p.mouse.down();await p.mouse.move(lane.x+200+ppb/2,lane.y+lane.height/2,{steps:4});await p.mouse.move(lane.x+200+ppb,lane.y+lane.height/2,{steps:4});await p.mouse.up();await p.waitForTimeout(150);
const o1=await H(()=>GuitarLabHzDebug().hz.bk.offset),spb=60/await H(()=>+document.getElementById('hzBpm').value);
ok(Math.abs((o0-o1)-spb)<.03,`drag the waveform 1 beat right: offset ${o0.toFixed(2)} → ${o1.toFixed(2)}`);
await p.click('#hzIdPane >> text=1 beat ▶');await p.waitForTimeout(100);ok(Math.abs(await H(()=>GuitarLabHzDebug().hz.bk.offset)-(o1-spb))<.01,'nudge 1 beat later');
// play together
await H(()=>document.getElementById('hzEdPlay').click());await p.waitForTimeout(700);
const pl=await H(()=>({playing:!!GuitarLabHzDebug().hz.playing,src:(GuitarLabHzDebug().hz.bkSrc||[]).length}));ok(pl.playing&&pl.src>=1,'Play: recording plays with the line '+JSON.stringify(pl));
await H(()=>document.getElementById('hzEdPlay').click());await p.waitForTimeout(200);ok(await H(()=>(GuitarLabHzDebug().hz.bkSrc||[]).length===0),'Stop stops the recording too');
// mute
await p.click('#hzIdPane >> text=✓ Plays with my line');await p.waitForTimeout(100);await H(()=>document.getElementById('hzEdPlay').click());await p.waitForTimeout(600);
ok(await H(()=>(GuitarLabHzDebug().hz.bkSrc||[]).length===0),'muted: Play leaves the recording out');await H(()=>document.getElementById('hzEdPlay').click());
await p.click('#hzIdPane >> text=Muted with my line');await p.waitForTimeout(100);
await p.locator('#hzIdeas').screenshot({path:'shots/h14_back.png'});await p.locator('#hzTLScroll').screenshot({path:'shots/h14_lane.png'});
// survives a reload
const offKeep=await H(()=>GuitarLabHzDebug().hz.bk.offset);await open();await H(()=>{const d=document.getElementById('hzIdeas');d&&(d.open=true)});
await p.waitForFunction(()=>GuitarLabHzDebug().hz.bk,null,{timeout:8000}).catch(()=>{});
ok(await H(o=>{const B=GuitarLabHzDebug().hz.bk;return !!B&&Math.abs(B.offset-o)<.001},offKeep),'recording and line-up come back after a reload');
// ---- hum from a file
await H(()=>{const i=document.getElementById('hzBpm');i.value=90;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))});
await H(()=>{document.getElementById('hzText').value='1 2';document.getElementById('hzApply').click()});await p.waitForTimeout(200);
await H(()=>{const d=document.getElementById('hzIdeas');d.open=true;d.scrollIntoView({block:'start'})});await tab('hum');
await p.setInputFiles('#hzIdPane input[type=file]',TD('hum90.wav'));await p.waitForFunction(()=>GuitarLabHzDebug().hz.hum,null,{timeout:15000});await p.waitForTimeout(200);
const card=await H(()=>{const c=document.querySelector('#hzIdPane .hzGalCard');return c&&{meta:c.querySelector('.hzGalMeta').textContent,deg:c.querySelector('.hzGalTags').textContent}});
ok(card&&/^6 notes/.test(card.meta)&&card.deg.trim()==='3 2 1 5 6 5','hummed file → '+JSON.stringify(card));
const n0=await H(()=>GuitarLabHzDebug().hz.notes.length);await p.click('#hzIdPane >> text=Add at the end');await p.waitForTimeout(200);
const added=await H(()=>GuitarLabHzDebug().hz.notes.slice(-6).map(n=>n.m+'x'+n.len).join(' '));ok(await H(()=>GuitarLabHzDebug().hz.notes.length)===n0+6,'added at the end: '+added);
await p.locator('#hzIdeas').screenshot({path:'shots/h15_hum.png'}).catch(()=>{});
// ---- hum live (fake microphone plays hum90_live.wav)
await H(()=>{const o=GuitarLabHzDebug().hz.humOpt;o.click=true});await tab('hum');
await p.click('#hzHumBtn');await p.waitForTimeout(1500);ok(await H(()=>!!GuitarLabHzDebug().hz.humRec&&!!document.getElementById('hzHumCv')),'mic recording with live pitch view');
await p.waitForTimeout(8000);await p.locator('#hzIdeas').screenshot({path:'shots/h15_live.png'}).catch(()=>{});await p.click('#hzHumBtn');await p.waitForTimeout(400);
const live=await H(()=>{const c=document.querySelector('#hzIdPane .hzGalCard');return c&&{meta:c.querySelector('.hzGalMeta').textContent,deg:c.querySelector('.hzGalTags').textContent}});
ok(live&&parseInt(live.meta)>=4,'live: heard '+JSON.stringify(live));
ok(errs.length===0,'no errors '+errs.join(' | '));
// ---- phone layout
const m=await b.newPage({viewport:{width:390,height:844}});await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(400);
await m.evaluate(()=>{const d=document.getElementById('hzIdeas');d.open=true});await m.waitForFunction(()=>GuitarLabHzDebug().hz.bk,null,{timeout:8000}).catch(()=>{});await m.click('#hzIdTabs .hzTechTab[data-k="back"]');await m.waitForTimeout(200);
await m.locator('#hzIdeas').screenshot({path:'shots/h14_phone.png'});ok(!await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),'phone: no sideways scroll');
await b.close()})();
