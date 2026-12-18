// Native A/B page, disposable stores, full playback events and 390/1440 layout.
// Intercepts the app's guitar playback handoff; does not claim rendered sound or listening.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const http=require('node:http');
(async()=>{const browser=await chromium.launch();
 const html=fs.readFileSync(__dirname+'/current.html'),seed=JSON.parse(fs.readFileSync(__dirname+'/ds-seed.json','utf8'));
 const server=http.createServer((req,res)=>{
  if(req.url!=='/'){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
 });
 try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const storageState={cookies:[],origins:[{origin,localStorage:Object.entries(seed).map(([name,value])=>({name,value}))}]};
 for(const width of [390,1440]){
 const context=await browser.newContext({viewport:{width,height:900},storageState}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin);await page.waitForFunction(()=>window.GuitarLabHzExamples);
 await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());
 await page.evaluate(()=>{GuitarLabHzExamples.load('amazing-grace-new-britain-dunlop');const hz=GuitarLabHzDebug().hz;hz.view.ringAll=false;hz.view.tone='clean';hz.view.strum='pluck';document.getElementById('hzBpm').value='80';const d=document.getElementById('hzIdeas');d.open=true});
 await page.click('#hzIdTabs [data-k="ver"]');
 const before=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),start=JSON.parse(before['guitarlab-hz-versions']||'[]').length;
 const select=style=>page.evaluate(style=>{const d=GuitarLabHzDebug();d.hz.style=style;d.compute();d.ensure(GuitarLabHzDebug().opt);return {notes:JSON.stringify(d.hz.notes),chords:JSON.stringify(GuitarLabHzDebug().opt.slots.map(s=>s.ch)),play:GuitarLabSongflow.creation('full')}},style);
 await page.locator('#hzRhythm').selectOption('beat2');
 const A=await select('diatonic');await page.getByRole('button',{name:'+ Save as a new version',exact:true}).click();
 assert.equal(await page.evaluate(()=>GuitarLabHzDebug().opt.segs.at(-1).beat),20);
 await page.locator('#hzRhythm').selectOption({label:'2 beats within each bar'});
 const B=await select('jazz');await page.getByRole('button',{name:'+ Save as a new version',exact:true}).click();
 assert.equal(await page.evaluate(()=>GuitarLabHzDebug().opt.segs.at(-1).beat),21);
 assert.equal(B.notes,A.notes);assert.notEqual(B.chords,A.chords);
 assert.equal(await page.locator('#hzIdPane .hzVerChip').count(),start+2);
 await page.getByRole('button',{name:'⇄ A/B flip',exact:true}).click();
 const restoredA=await page.evaluate(()=>({style:GuitarLabHzDebug().hz.style,play:GuitarLabSongflow.creation('full'),status:document.getElementById('hzStatus').textContent}));
 assert.equal(restoredA.style,'diatonic');assert.deepEqual(restoredA.play,A.play);assert.match(restoredA.status,/Same melody events/);
 assert.equal(await page.locator('#hzRhythm').inputValue(),'beat2');
 // Keep playing from the current beat using the actual hzLive -> hzPlayFrom handoff.
 await page.evaluate(()=>{window.__versionPlays=[];GuitarLabVault.playExt=async(c)=>{__versionPlays.push(c);return true};GuitarLabVault.stopExt=()=>{};const hz=GuitarLabHzDebug().hz;hz.view.mode='full';hz.view.count=false;hz.view.click=false;hz.cur={t:0,s:4}});
 await page.click('#hzEdPlay');await page.waitForFunction(()=>__versionPlays.length===1);
 await page.getByRole('button',{name:'⇄ A/B flip',exact:true}).click();await page.waitForFunction(()=>__versionPlays.length===2);
 assert.deepEqual(await page.evaluate(()=>__versionPlays.at(-1)),B.play);
 assert.equal(await page.locator('#hzRhythm').inputValue(),'beat2bar');
 await page.click('#hzEdPlay');
 const after=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
 for(const [k,v]of Object.entries(before))if(k!=='guitarlab-hz-versions')assert.equal(after[k],v,'A/B changed '+k);
 assert.deepEqual(JSON.parse(after['guitarlab-hz-versions']).slice(0,start),JSON.parse(before['guitarlab-hz-versions']||'[]'));
 await page.reload();await page.waitForFunction(()=>window.GuitarLabHzExamples);
 assert.equal(await page.evaluate(()=>localStorage.getItem('guitarlab-hz-versions')),after['guitarlab-hz-versions'],'versions changed across reload');
 await page.evaluate(()=>{document.querySelector('[data-tab=harmonizer]').click();document.getElementById('hzIdeas').open=true;const hz=GuitarLabHzDebug().hz;hz.view.ringAll=false;hz.view.tone='clean';hz.view.strum='pluck';document.getElementById('hzBpm').value='80'});
 // Mouse entry is tested above. Keyboard entry avoids targeting a moving page during scroll restoration.
 const versions=page.locator('#hzIdTabs [data-k="ver"]');
 await versions.waitFor({state:'visible'});
 await versions.press('Enter');
 assert.equal(await page.locator('#hzIdPane .hzVerChip').count(),start+2,'all saved versions are visible after reload');
 await page.locator('#hzIdPane .hzVerChip').nth(start).click();assert.deepEqual(await page.evaluate(()=>GuitarLabSongflow.creation('full')),A.play);
 assert.equal(await page.locator('#hzRhythm').inputValue(),'beat2');
 await page.locator('#hzIdPane .hzVerChip').nth(start+1).click();
 assert.equal(await page.locator('#hzRhythm').inputValue(),'beat2bar');
 assert.deepEqual(await page.evaluate(()=>GuitarLabSongflow.creation('full')),B.play);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'page overflow at '+width);
 assert.deepEqual(errors,[]);await context.close();console.log('PASS native saved harmony A/B, playback handoff, seed preservation and layout at '+width);
 }}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
