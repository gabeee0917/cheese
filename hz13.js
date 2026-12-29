// H8 rhythm-first writing + H9 versions (A/B)
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
await p.evaluate(()=>{document.getElementById('hzText').value='5 3 1 5';document.getElementById('hzApply').click()});await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);
const S=()=>p.evaluate(()=>document.getElementById('hzStatus').textContent);
ok(await H(()=>!!document.getElementById('hzIdeas')),'Write & develop card is there');
await H(()=>{const d=document.getElementById('hzIdeas');d.open=true;d.scrollIntoView({block:'start'})});await p.waitForTimeout(200);
ok(await H(()=>document.querySelectorAll('#hzIdTabs .hzTechTab').length>=6),'idea tabs shown');
ok(await H(()=>document.querySelectorAll('#hzIdPane .hzIdCard').length===9),'“What do you want to do?” shows 9 choices (incl. I have chords, I need a melody)');await p.click('#hzIdPane .hzIdCard[data-k="rhythm"]');await p.waitForTimeout(150);
// ---- tap a rhythm
await H(()=>{const s=document.getElementById('hzTapInto');s.value='end';s.dispatchEvent(new Event('change',{bubbles:true}))});
const n0=await H(()=>GuitarLabHzDebug().hz.notes.length);
await p.click('#hzTapPad');await p.waitForTimeout(150);
const rec=await H(()=>{const r=GuitarLabHzDebug().hz.tapRec;return r&&{wait:(r.t0-r.ctx.currentTime),beat:r.beat}});
ok(!!rec,'tapping started with a count-in ('+(rec&&rec.wait.toFixed(2))+'s)');
// four taps: beat, beat, half-beat, half-beat (held)
// The recorder measures its audio clock. Driver wall-clock waits can arrive
// during the count-in or compress late taps onto one grid cell under load.
await H(async taps=>{const r=GuitarLabHzDebug().hz.tapRec,deadline=performance.now()+30000;
 const until=target=>new Promise((resolve,reject)=>{const poll=()=>{if(r.ctx.currentTime>=target)return resolve();if(performance.now()>deadline)return reject(Error('Audio clock did not reach the tap target'));setTimeout(poll,4)};poll()});
 const wait=seconds=>until(r.ctx.currentTime+seconds),key=type=>document.getElementById('hzTapPad').dispatchEvent(new KeyboardEvent(type,{key:'k',code:'KeyK',bubbles:true,cancelable:true}));
 await until(r.t0+.03);
 for(let i=0;i<taps.length;i++){const[at,hold]=taps[i];key('keydown');await wait(hold*r.beat);key('keyup');const gap=taps[i+1]?.[0]-at-hold;if(gap>0)await wait(gap*r.beat)}
},[[0,.5],[1,.5],[2,.25],[2.5,1.2]]);
await p.click('#hzTapStop');await p.waitForTimeout(300);
const ph=await H(()=>{const {hz}=GuitarLabHzDebug();return {n:hz.notes.length,ph:hz.notes.filter(n=>n.ph).map(n=>n.len),fill:hz.fill}});
ok(ph.n===n0+4&&ph.ph.length===4,'4 taps became 4 “?” notes '+JSON.stringify(ph));ok(ph.fill,'fill mode is on after tapping');
ok(await H(()=>document.querySelectorAll('#hzTLSvg .tl-note.ph').length===4),'the “?” notes are drawn as placeholders');
console.log('   status:',await S());
// ---- fill pitches by tapping the neck
await p.locator('#hzNeck').scrollIntoViewIfNeeded();
for(let k=0;k<4;k++){const c=await H(([s,f])=>{const svg=document.getElementById('hzNeck'),g=JSON.parse(svg.dataset.geo),bb=svg.getBoundingClientRect(),q=bb.width/g.Wd;const x=f===0?g.L-18:g.L+(f-.5)*g.FW,y=g.TP+(5-s)*g.SG;return {x:bb.left+x*q,y:bb.top+y*q}},[3,2+k*2]);await p.mouse.click(c.x,c.y);await p.waitForTimeout(150)}
const fl=await H(()=>{const {hz}=GuitarLabHzDebug();return {ph:hz.notes.filter(n=>n.ph).length,fill:hz.fill,last:hz.notes.slice(-4).map(n=>n.s+':'+n.f)}});
ok(fl.ph===0&&!fl.fill,'tapping the neck filled every “?” note in order '+JSON.stringify(fl));
// ---- copy rhythm of the 4 tapped notes, put it on the first 4 notes
await H(()=>{const D=GuitarLabHzDebug(),hz=D.hz;D.sel(hz.notes.slice(-4))});
await H(()=>{const d=document.getElementById('hzIdeas');d.scrollIntoView({block:'start'})});
await p.click('#hzIdPane >> text=Copy the rhythm');await p.waitForTimeout(100);
const want=await H(()=>{const hz=GuitarLabHzDebug().hz;return hz.notes.slice(-4).map(n=>n.len)});
await H(()=>{const D=GuitarLabHzDebug(),hz=D.hz;D.sel(hz.notes.slice(0,4))});
await p.click('#hzIdPane >> text=Put it on the selected notes');await p.waitForTimeout(150);
const got=await H(()=>GuitarLabHzDebug().hz.notes.slice(0,4).map(n=>n.len));
ok(JSON.stringify(got)===JSON.stringify(want),'copied rhythm put onto the first 4 notes '+JSON.stringify(got));
await p.click('#hzIdPane >> text=Add it as new notes');await p.waitForTimeout(150);
ok(await H(()=>GuitarLabHzDebug().hz.notes.filter(n=>n.ph).length===4),'rhythm added again as new “?” notes');
await p.keyboard.press('Escape');
// ---- versions
await p.click('#hzIdTabs .hzTechTab[data-k="ver"]');await p.waitForTimeout(100);
await p.click('#hzIdPane >> text=Save as a new version');await p.waitForTimeout(100);
const A=await H(()=>JSON.stringify(GuitarLabHzDebug().hz.notes.map(n=>[n.m,n.len])));
await H(()=>{const D=GuitarLabHzDebug(),hz=D.hz;D.del(hz.notes.slice(-2))});await p.waitForTimeout(100);
const Bn=await H(()=>GuitarLabHzDebug().hz.notes.length);
await p.click('#hzIdPane >> text=Save as a new version');await p.waitForTimeout(100);
ok(await H(()=>document.querySelectorAll('#hzIdPane .hzVerChip').length===2),'two versions saved');
await p.click('#hzIdPane >> text=A/B flip');await p.waitForTimeout(150);
const flipped=await H(()=>JSON.stringify(GuitarLabHzDebug().hz.notes.map(n=>[n.m,n.len])));
ok(flipped===A,'A/B flip brings back version A exactly');
await p.click('#hzIdPane >> text=A/B flip');await p.waitForTimeout(150);
ok(await H(()=>GuitarLabHzDebug().hz.notes.length)===Bn,'flip again: version B');
// rename in place (no browser prompt)
p.on('dialog',d=>{errs.push('native dialog '+d.message());d.dismiss()});
await p.click('#hzIdPane >> text=Rename');await p.waitForTimeout(100);
ok(await H(()=>document.activeElement&&document.activeElement.classList.contains('hzVerName')),'rename opens a name box in place');
await p.keyboard.press('Control+a');await p.keyboard.type('Busy ending');await p.keyboard.press('Enter');await p.waitForTimeout(100);
ok(await H(()=>[...document.querySelectorAll('#hzIdPane .hzVerChip')].some(c=>/Busy ending/.test(c.textContent))),'version renamed to “Busy ending”');
ok(await H(()=>{try{return JSON.parse(localStorage.getItem('guitarlab-hz-versions')).length===2}catch(e){return false}}),'versions kept in browser storage');
await p.screenshot({path:'shots/hz13_ver.png',clip:await p.locator('#hzIdeas').boundingBox()});
ok(errs.length===0,'no errors '+errs.join(' | '));
await b.close()})();
