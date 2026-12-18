// Native A/B page, disposable stores, full playback events and 390/1440 layout.
// Intercepts the app's guitar playback handoff; does not claim rendered sound or listening.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch();try{for(const width of [390,1440]){
 const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(seed=>{if(sessionStorage.getItem('hz38Seeded'))return;for(const [k,v]of Object.entries(seed))localStorage.setItem(k,v);sessionStorage.setItem('hz38Seeded','1')},JSON.parse(fs.readFileSync('ds-seed.json','utf8')));
 await page.goto('file://'+process.cwd()+'/current.html');await page.waitForFunction(()=>window.GuitarLabHzExamples);
 await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());
 await page.evaluate(()=>{GuitarLabHzExamples.load('amazing-grace-new-britain-dunlop');const hz=GuitarLabHzDebug().hz;hz.view.ringAll=false;hz.view.tone='clean';hz.view.strum='pluck';document.getElementById('hzBpm').value='80';const d=document.getElementById('hzIdeas');d.open=true});
 await page.click('#hzIdTabs [data-k="ver"]');
 const before=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),start=JSON.parse(before['guitarlab-hz-versions']||'[]').length;
 const select=style=>page.evaluate(style=>{const d=GuitarLabHzDebug();d.hz.style=style;d.compute();d.ensure(GuitarLabHzDebug().opt);return {notes:JSON.stringify(d.hz.notes),chords:JSON.stringify(GuitarLabHzDebug().opt.slots.map(s=>s.ch)),play:GuitarLabSongflow.creation('full')}},style);
 const A=await select('diatonic');await page.getByRole('button',{name:'+ Save as a new version',exact:true}).click();
 const B=await select('jazz');await page.getByRole('button',{name:'+ Save as a new version',exact:true}).click();
 assert.equal(B.notes,A.notes);assert.notEqual(B.chords,A.chords);
 assert.equal(await page.locator('#hzIdPane .hzVerChip').count(),start+2);
 await page.getByRole('button',{name:'⇄ A/B flip',exact:true}).click();
 const restoredA=await page.evaluate(()=>({style:GuitarLabHzDebug().hz.style,play:GuitarLabSongflow.creation('full'),status:document.getElementById('hzStatus').textContent}));
 assert.equal(restoredA.style,'diatonic');assert.deepEqual(restoredA.play,A.play);assert.match(restoredA.status,/Same melody events/);
 // Keep playing from the current beat using the actual hzLive -> hzPlayFrom handoff.
 await page.evaluate(()=>{window.__versionPlays=[];GuitarLabVault.playExt=async(c)=>{__versionPlays.push(c);return true};GuitarLabVault.stopExt=()=>{};const hz=GuitarLabHzDebug().hz;hz.view.mode='full';hz.view.count=false;hz.view.click=false;hz.cur={t:0,s:4}});
 await page.click('#hzEdPlay');await page.waitForFunction(()=>__versionPlays.length===1);
 await page.getByRole('button',{name:'⇄ A/B flip',exact:true}).click();await page.waitForFunction(()=>__versionPlays.length===2);
 assert.deepEqual(await page.evaluate(()=>__versionPlays.at(-1)),B.play);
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
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'page overflow at '+width);
 assert.deepEqual(errors,[]);await context.close();console.log('PASS native saved harmony A/B, playback handoff, seed preservation and layout at '+width);
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
