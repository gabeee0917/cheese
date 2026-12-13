// Real page integration: familiar examples, playback event creation, undo and phone/desktop layout.
// Uses a fresh browser context with disposable data only. Capturing events is not listening.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'), fs=require('node:fs');
const melodies=require('./harm/fixtures/familiar-melodies.json').melodies;
(async()=>{const browser=await chromium.launch();
try{for(const width of [390,1440]){
 const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(seed=>{for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v)},JSON.parse(fs.readFileSync('ds-seed.json','utf8')));
 await page.goto('file://'+process.cwd()+'/current.html');await page.waitForFunction(()=>window.GuitarLabHzExamples);
 await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());
 await page.evaluate(()=>{
  const D=GuitarLabHzDebug(),key=document.getElementById('hzKey'),mode=document.getElementById('hzMode');
  key.value='2';mode.value='minor';D.hz.lastK=2;D.hz.lastMode='minor';
  D.hz.notes=[{m:64,_m:64,len:1,s:5,f:0,acc:2},{m:62,_m:62,len:2,s:4,f:3,chord:true}];D.hz.hist=[];D.hz.fut=[];
  D.hz.ts=[6,8];D.hz.lead=1;D.hz.style='diatonic';document.getElementById('hzRhythm').value='manual';D.compute();
  D.hz.opts.diatonic[0].edited=true;
  window.testBefore={line:JSON.stringify(D.hz.notes),opts:JSON.stringify(D.hz.opts),idx:JSON.stringify(D.hz.idx),
   stores:Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])),bpm:document.getElementById('hzBpm').value};
  window.testEvents=[];GuitarLabVault.playExt=async(c)=>{window.testEvents.push(c);return true};
 });
 for(const m of melodies){
  await page.selectOption('#hzPreset','example:'+m.id);
  const loaded=await page.evaluate(m=>{
   const D=GuitarLabHzDebug(),n=D.hz.notes;
   return {notes:n.map(x=>[x.m,x.len,x.gap||0]),ts:D.hz.ts,lead:D.hz.lead,
    key:document.getElementById('hzKey').value,mode:document.getElementById('hzMode').value,
    source:document.querySelector('#hzExampleInfo a').href,info:document.getElementById('hzExampleInfo').textContent,hist:D.hz.hist.length,
    bpm:document.getElementById('hzBpm').value};
  },m);
  assert.deepEqual(loaded.notes,m.notes.map(n=>[n.m,n.len,n.gap||0]));assert.deepEqual(loaded.ts,m.ts);
  assert.equal(loaded.lead,m.lead);assert.equal(loaded.key,String(m.key));assert.equal(loaded.mode,m.mode);
  assert.equal(loaded.source,m.source);assert.equal(loaded.hist,1);
  if(m.focus)assert.ok(loaded.info.includes(m.focus));
  // Exercise the app's actual Play button for several harmonizations, with sound intercepted.
  for(const style of ['diatonic','borrowed','pedal','jazz']){
   await page.evaluate(style=>{GuitarLabHzDebug().hz.style=style;GuitarLabHzDebug().compute()},style);
   await page.locator('#hzResults .hzCtrl button').first().click();
   const events=await page.evaluate(()=>{
    const c=window.testEvents.at(-1);return c.notes.filter(n=>n.ni!=null).map(n=>[c.tuning[n.s]+c.capo+n.f,n.t,n.d]);
   });
   let t=m.lead;assert.deepEqual(events,m.notes.map(n=>{const e=[n.m,t,n.len];t+=n.len+(n.gap||0);return e}));
  }
  await page.locator('#hzEdUndo').click();
  const restored=await page.evaluate(()=>{
   const D=GuitarLabHzDebug(),old=window.testBefore;return {
    line:JSON.stringify(D.hz.notes)===old.line,opts:JSON.stringify(D.hz.opts)===old.opts,idx:JSON.stringify(D.hz.idx)===old.idx,
    rhythm:document.getElementById('hzRhythm').value,key:document.getElementById('hzKey').value,
    stores:Object.entries(old.stores).every(([k,v])=>localStorage.getItem(k)===v),
    bpm:document.getElementById('hzBpm').value===old.bpm};
  });
  assert.deepEqual(restored,{line:true,opts:true,idx:true,rhythm:'manual',key:'2',stores:true,bpm:true});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,`${width}: sideways scroll`);
 }
 assert.deepEqual(errors,[]);await context.close();console.log('PASS familiar examples, playback events, undo and layout '+width);
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
