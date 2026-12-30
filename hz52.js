// Real picker, old/new fingering, native grace timing, saved variants and layouts.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),reach=require('./harm/research/source-reach.cjs');
const {strain,load,chooseStyle,expectedMelody,melodyEvents,snapshot}=require('./hz44.js');
const {renderPhrase}=require('./hz42.js');
const source=strain(require('./harm/fixtures/memphis-first-strain.json'));
const regression={id:'earlier-accented-tied-3-2-1',key:0,mode:'major',ts:[4,4],lead:0,notes:[{m:64,len:1,conn:'tie',acc:2},{m:64,len:1},{m:62,len:1},{m:60,len:2}]};
const seed=JSON.parse(fs.readFileSync('ds-seed.json','utf8'));
async function open(browser,width,html){const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('https://source-reach-test.invalid/**',r=>r.fulfill({contentType:'text/html',body:r.request().url().endsWith('/seed')?'<title>Disposable reach check</title>':html}));
 await page.goto('https://source-reach-test.invalid/seed');await page.evaluate(seed=>{for(const[k,v]of Object.entries(seed))localStorage.setItem(k,v)},seed);
 await page.goto('https://source-reach-test.invalid/app');await page.waitForFunction(()=>window.GuitarLabHzExamples);await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());
 await load(page,regression);await page.evaluate(()=>GuitarLabHzDebug().hz.notes.forEach(n=>n._m=n.m));return {context,page,errors};}
const state=page=>page.evaluate(()=>{const{hz}=GuitarLabHzDebug();return {notes:hz.notes,opts:hz.opts,idx:hz.idx,rhythm:document.getElementById('hzRhythm').value,key:document.getElementById('hzKey').value}});
const creation=page=>page.evaluate(()=>GuitarLabSongflow.creation('mel'));
async function pick(page){await page.selectOption('#hzPreset','example:'+source.id);const c=await creation(page);assert.deepEqual(melodyEvents(c),expectedMelody(source));return c}

(async()=>{const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),html=fs.readFileSync('current.html','utf8'),report={subjectiveListening:false};let written;
 try{for(const width of[390,1440]){const {context,page,errors}=await open(browser,width,html),before=await state(page),stored=await snapshot(page),c=await pick(page);
   const audit=reach(c,{source});assert.equal(audit.maxSpan,4);assert.deepEqual(audit.collisions,[]);report.feature=audit;written=c;
   const writtenNotes=await page.evaluate(()=>GuitarLabHzDebug().hz.notes);for(let i=0;i<writtenNotes.length-1;i++)if(writtenNotes[i].conn==='h')assert.equal(writtenNotes[i].s,writtenNotes[i+1].s,'A short source slur stays on one string');
   if(process.env.HZ52_SCREENSHOTS){fs.mkdirSync(process.env.HZ52_SCREENSHOTS,{recursive:true});await page.locator('#hzExampleInfo').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await page.screenshot({path:path.join(process.env.HZ52_SCREENSHOTS,'source-reach-'+width+'.png')})}
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   // Exercise the actual Play control and retain the native creation it used.
   await page.evaluate(()=>{const play=GuitarLabVault.playExt;GuitarLabVault.playExt=(c,o)=>{window.reachPlayed=c;return play(c,o)}});
   await page.locator('#hzResults .hzCtrl button').first().click();await page.waitForFunction(()=>GuitarLabVault.isPlayingExt());
   assert.deepEqual(melodyEvents(await page.evaluate(()=>reachPlayed)),expectedMelody(source));await page.evaluate(()=>document.getElementById('stop-all').click());
   await page.locator('#hzEdUndo').click();assert.deepEqual(await state(page),before);assert.deepEqual(await snapshot(page),stored);
   await page.locator('#hzEdRedo').click();assert.deepEqual(await creation(page),c);
   await page.evaluate(()=>document.getElementById('hzIdeas').open=true);await page.click('#hzIdTabs [data-k=ver]');
   const start=JSON.parse(stored['guitarlab-hz-versions']||'[]').length;
   const a=await page.evaluate(()=>GuitarLabSongflow.creation('full'));await page.getByRole('button',{name:'+ Save as a new version',exact:true}).click();
   await chooseStyle(page,'jazz');const b=await page.evaluate(()=>GuitarLabSongflow.creation('full'));await page.getByRole('button',{name:'+ Save as a new version',exact:true}).click();
   assert.deepEqual(melodyEvents(a),expectedMelody(source));assert.deepEqual(melodyEvents(b),expectedMelody(source));
   await page.getByRole('button',{name:'⇄ A/B flip',exact:true}).click();assert.deepEqual(await page.evaluate(()=>GuitarLabSongflow.creation('full')),a);
   const after=await snapshot(page);for(const[k,v]of Object.entries(stored))if(k!=='guitarlab-hz-versions')assert.equal(after[k],v);
   assert.deepEqual(JSON.parse(after['guitarlab-hz-versions']).slice(0,start),JSON.parse(stored['guitarlab-hz-versions']||'[]'));
   await page.reload();await page.waitForFunction(()=>window.GuitarLabHzExamples);await page.evaluate(()=>{document.querySelector('[data-tab=harmonizer]').click();document.getElementById('hzIdeas').open=true;Object.assign(GuitarLabHzDebug().hz.view,{ringAll:false,tone:'clean',strum:'pluck'});document.getElementById('hzBpm').value='80'});
   await page.locator('#hzIdTabs [data-k=ver]').press('Enter');await page.locator('#hzIdPane .hzVerChip').nth(start+1).click();assert.deepEqual(await page.evaluate(()=>GuitarLabSongflow.creation('full')),b);
   assert.equal((await snapshot(page))['guitarlab-hz-versions'],after['guitarlab-hz-versions']);
   if(width===1440){report.audio=[];for(const bpm of[40,160]){const piece={...c,bpm},audio=await renderPhrase(page,piece,{deterministic:true,captureAttacks:true});
     assert.equal(audio.nonfinite,0);assert.equal(audio.aboveFullScale,0);assert.ok(audio.peak>0&&audio.peak<1);
     for(const n of c.notes.filter(n=>n.x.grace))assert.ok(audio.attacks.some(t=>Math.abs(t-(.05+n.t*60/bpm-.075))<1e-6));
     const audit=reach(piece,{source});assert.ok(audit.maxSpan<=4);assert.deepEqual(audit.collisions,[]);report.audio.push({bpm,...audio})}}
   assert.deepEqual(errors,[]);await context.close();console.log('PASS actual source reach, Play, Undo/Redo, saved A/B/reload, old bytes and '+width+' px layout');
  }
  if(process.env.HZ52_BASELINE_HTML){const {context,page,errors}=await open(browser,1440,fs.readFileSync(process.env.HZ52_BASELINE_HTML,'utf8')),c=await pick(page);report.baseline=reach(c,{source});assert.equal(report.baseline.maxSpan,5);
   report.changedSourceNotes=written.notes.filter((n,i)=>n.s!==c.notes[i].s||n.f!==c.notes[i].f).map(n=>n.ni);assert.deepEqual(report.changedSourceNotes,[65,67]);
   assert.deepEqual(errors,[]);await context.close();console.log('PASS untouched-main picker reproduces the five-fret authored overlap; source pitches/timing remain exact on both builds')}
  console.log(JSON.stringify(report));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
