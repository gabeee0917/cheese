// Whole-phrase A/B uses saved grips through the shared player without replacing editor data.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const viewKey='guitarlab-hz-view';
const seed=JSON.parse(fs.readFileSync('ds-seed.json','utf8'));
seed[viewKey]=JSON.stringify({tone:'nylon',strum:'up',speed:.75,legacyView:{keep:true}});
const viewAt=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),viewKey);
const origin='http://127.0.0.1', site=origin+'/current.html', setup=origin+'/seed';
(async()=>{const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});try{for(const width of [390,1440]){
 const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Seed from a separate document on the app's test origin, so reload cannot reseed it.
 await context.route(setup,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Set up test storage</title>'}));
 await context.route(site,r=>r.fulfill({contentType:'text/html; charset=utf-8',path:'current.html'}));
 await page.goto(setup);
 await page.evaluate(seed=>{for(const [k,v]of Object.entries(seed))localStorage.setItem(k,v)},seed);
 const openHarmonizer=async()=>{await page.waitForFunction(()=>window.GuitarLabHzExamples);await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click())};
 await page.goto(site);await openHarmonizer();
 const more=page.locator('#hzEdMore > summary');
 const gain=page.locator('#hzChordGain');
 assert.deepEqual(await viewAt(page),JSON.parse(seed[viewKey]));
 await more.click();
 assert.equal(await gain.inputValue(),'0.7');
 const box=await gain.boundingBox();assert.ok(box&&box.x>=0&&box.x+box.width<=width+1);
 await gain.selectOption('1');assert.equal((await viewAt(page)).chordGain,1);
 await gain.selectOption('0.85');
 const view=await viewAt(page);
 for(const [key,value] of Object.entries(JSON.parse(seed[viewKey])))assert.deepEqual(view[key],value);
 assert.equal(view.chordGain,.85);
 await page.reload();await openHarmonizer();await more.click();
 await page.waitForFunction(()=>document.getElementById('hzChordGain')?.value==='0.85');
 assert.equal(await gain.inputValue(),'0.85');
 assert.deepEqual(await viewAt(page),view);
 await more.click();
 await page.evaluate(()=>{document.getElementById('hzIdeas').open=true});await page.click('#hzIdTabs [data-k="ver"]');
 for(const id of ['ode-to-joy-chubb-opening','amazing-grace-new-britain-dunlop']){
  await page.evaluate(id=>{const d=GuitarLabHzDebug();d.hz.lock=false;GuitarLabHzExamples.load(id);document.getElementById('hzBpm').value='80';d.hz.view.tone='clean';d.hz.view.strum='pluck';d.hz.view.ringAll=false},id);
  const captures=[];
  for(const style of ['diatonic','jazz']){captures.push(await page.evaluate(style=>{const d=GuitarLabHzDebug();d.hz.style=style;d.compute();d.ensure(GuitarLabHzDebug().opt);return GuitarLabSongflow.creation('full')},style));await page.getByRole('button',{name:'+ Save as a new version',exact:true}).click()}
  await page.evaluate(()=>{const d=GuitarLabHzDebug();d.hz.notes[0].acc=2;d.hz.lock=true;d.hz.view.strum='up';d.hz.view.ringAll=true;d.hz.view.mode='prog';window.__abPlayed=[];window.__abOriginal=window.__abOriginal||GuitarLabVault.playExt;GuitarLabVault.playExt=async(c,o)=>{__abPlayed.push({c,o});return true}});
  const snapshot=()=>page.evaluate(()=>{const h=GuitarLabHzDebug().hz;return JSON.stringify({notes:h.notes,opts:h.opts,idx:h.idx,style:h.style,hist:h.hist,fut:h.fut,tune:h.tune,prog:h.prog,view:h.view,selected:[h.verCur,h.prevVer],cursor:h.cur,noteSelection:h.sel,store:Object.fromEntries(Object.entries(localStorage))})});
  const before=await snapshot();await page.click('#hzVerHear');const got=await page.evaluate(()=>{const x=__abPlayed[0];return {creation:x.c,options:{from:x.o.from,loop:x.o.loop,click:x.o.click,countIn:x.o.countIn,chordGain:x.o.chordGain},offset:GuitarLabHzDebug().hz.verPreview.pair.offset}});
  let count=0;for(const [i,c]of captures.entries()){assert.deepEqual(got.creation.notes.slice(count,count+c.notes.length).map(n=>({...n,id:n.id.slice(2),t:n.t-(i?got.offset:0)})),c.notes);count+=c.notes.length}
  assert.deepEqual(got.options,{from:0,loop:false,click:false,countIn:false,chordGain:.85});assert.equal(await snapshot(),before);
  assert.equal(await page.locator('#hzEdPlay').textContent(),'■ Stop');await page.click('#hzEdPlay');assert.equal(await snapshot(),before);
 }
 // A separate disposable regression keeps a written trailing rest before the separator and after B.
 await page.evaluate(()=>{const d=GuitarLabHzDebug();d.hz.lock=false;document.getElementById('hzKey').value='0';document.getElementById('hzMode').value='major';d.hz.notes=[64,62,60].map((m,i)=>({m,len:i===2?2:1,s:4,f:m-59,gap:i===2?8:0}));d.hz.ts=[4,4];d.hz.lead=0});
 for(const style of ['diatonic','jazz']){await page.evaluate(style=>{const d=GuitarLabHzDebug();d.hz.style=style;d.compute();d.ensure(GuitarLabHzDebug().opt)},style);await page.getByRole('button',{name:'+ Save as a new version',exact:true}).click()}
 await page.click('#hzVerHear');assert.deepEqual(await page.evaluate(()=>{const p=GuitarLabHzDebug().hz.verPreview.pair;return [p.offset,p.end]}),[16,28]);await page.getByRole('button',{name:'■ Stop comparison',exact:true}).click();
 // Exercise cancellation against the actual asynchronous sample-loading path.
 await page.evaluate(async()=>{GuitarLabVault.playExt=__abOriginal;await GuitarLabVault.readyExt('clean');window.__abPrepare=GuitarLabCore.prepareAudio;window.__abGate=new Promise(resolve=>window.__abRelease=resolve);GuitarLabCore.prepareAudio=()=>__abGate;window.__abResults=[];GuitarLabVault.playExt=async(c,o)=>{const value=await __abOriginal(c,o);__abResults.push(value);return value}});
 await page.click('#hzVerHear');await page.getByRole('button',{name:'■ Stop comparison',exact:true}).click();await page.evaluate(()=>{GuitarLabCore.prepareAudio=__abPrepare;__abRelease()});await page.waitForFunction(()=>__abResults.length===1);assert.equal(await page.evaluate(()=>__abResults[0]),false);assert.equal(await page.evaluate(()=>GuitarLabVault.isPlayingExt()),false);
 // The ordinary route really starts the app's guitar engine; subjective listening is separate.
 await page.evaluate(()=>GuitarLabVault.playExt=__abOriginal);await page.click('#hzVerHear');await page.waitForFunction(()=>GuitarLabVault.isPlayingExt());assert.equal(await page.evaluate(()=>GuitarLabCore.getAudioCtx().state),'running');await page.evaluate(()=>document.querySelector('[data-tab=today]').click());await page.waitForFunction(()=>!GuitarLabVault.isPlayingExt());await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await page.click('#hzVerHear');await page.waitForFunction(()=>GuitarLabVault.isPlayingExt());await page.locator('#hzTL').focus();await page.keyboard.press('Space');assert.equal(await page.evaluate(()=>GuitarLabVault.isPlayingExt()),false);
 await page.evaluate(()=>{GuitarLabVault.playExt=async(c,o)=>{window.__regularGain=o.chordGain;return __abOriginal(c,o)}});
 await page.locator('#hzEdMode [data-k="full"]').click();await page.locator('#hzEdPlay').click();
 await page.waitForFunction(()=>GuitarLabVault.isPlayingExt());assert.equal(await page.evaluate(()=>__regularGain),.85);
 await page.locator('#hzEdPlay').click();assert.equal(await page.evaluate(()=>GuitarLabVault.isPlayingExt()),false);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'sideways scroll at '+width);assert.deepEqual(errors,[]);
 await page.locator('#hzIdeas').screenshot({path:'/tmp/hz40-'+width+'.png'});await context.close();console.log('PASS chord-level compatibility, whole-phrase A/B, exact Ode/Grace events, retained editor, actual playback and layout at '+width);
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
