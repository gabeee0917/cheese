// Native source-picker/grace integration; full phrases and controls, no listening claim.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {strain,load,take,chooseStyle,another,expectedMelody,melodyEvents,snapshot}=require('./hz44.js');
const {renderPhrase,phraseJoins}=require('./hz42.js');
const reach=require('./harm/research/source-reach.cjs');
const source=strain(require('./harm/fixtures/memphis-first-strain.json'));
const bank=require('./harm/fixtures/familiar-melodies.json').melodies;
const regression={id:'earlier-accented-tied-3-2-1',key:0,mode:'major',ts:[4,4],lead:0,phraseEnds:[5],notes:[{m:64,len:1,conn:'tie',acc:2},{m:64,len:1},{m:62,len:1},{m:60,len:2}]};
const cases=[source,bank[1],bank.find(m=>m.id==='jingle-bells-maddock-verse'),regression];
const seed=JSON.parse(fs.readFileSync('ds-seed.json','utf8'));
async function app(browser,width,html){const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://guitar-lab-test.invalid/**',route=>route.fulfill({contentType:'text/html',body:route.request().url().endsWith('/seed')?'<title>Disposable source checks</title>':html}));
 await page.goto('https://guitar-lab-test.invalid/seed');await page.evaluate(seed=>{for(const[k,v]of Object.entries(seed))localStorage.setItem(k,v)},seed);
 await page.goto('https://guitar-lab-test.invalid/current.html');await page.waitForFunction(()=>window.GuitarLabHzExamples);
 await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());return {context,page,errors};
}
async function picker(page,width){
 await load(page,regression);await page.evaluate(()=>{const d=GuitarLabHzDebug();document.getElementById('hzRhythm').value='manual';document.getElementById('hzKey').value='2';document.getElementById('hzMode').value='minor';d.hz.lastK=2;d.hz.lastMode='minor';d.hz.notes.forEach(n=>n._m=n.m);d.compute();window.sourceBefore={notes:JSON.stringify(d.hz.notes),opts:JSON.stringify(d.hz.opts),idx:JSON.stringify(d.hz.idx)}});
 const stored=await snapshot(page);
 await page.selectOption('#hzPreset','example:'+source.id);
 const loaded=await page.evaluate(()=>{const{hz}=GuitarLabHzDebug();return{key:document.getElementById('hzKey').value,mode:document.getElementById('hzMode').value,lead:hz.lead,notes:hz.notes,info:document.getElementById('hzExampleInfo').textContent,link:document.querySelector('#hzExampleInfo a').href}});
 assert.equal(loaded.key,'10');assert.equal(loaded.mode,'major');assert.equal(loaded.lead,2);assert.equal(loaded.notes.length,72);
 assert.equal(loaded.link,source.source);assert.match(loaded.info,/not a written pickup/);
 const creation=await page.evaluate(()=>GuitarLabSongflow.creation('mel'));
 assert.deepEqual(melodyEvents(creation),expectedMelody(source));assert.equal(creation.notes.filter(n=>n.x.grace).length,3);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 if(process.env.HZ50_SCREENSHOTS){fs.mkdirSync(process.env.HZ50_SCREENSHOTS,{recursive:true});await page.locator('#hzExampleInfo').evaluate(e=>e.scrollIntoView({block:'center'}));await page.screenshot({path:process.env.HZ50_SCREENSHOTS+'/source-graces-'+width+'.png'})}
 // Run the actual app Play control, then stop; the capture retains its native creation.
 await page.evaluate(()=>{const V=GuitarLabVault,play=V.playExt;V.playExt=(c,o)=>{window.sourcePlayed=c;return play(c,o)}});
 await page.locator('#hzResults .hzCtrl button').first().click();await page.waitForFunction(()=>GuitarLabVault.isPlayingExt());
 assert.deepEqual(melodyEvents(await page.evaluate(()=>sourcePlayed)),expectedMelody(source));
 await page.evaluate(()=>document.getElementById('stop-all').click());
 await page.locator('#hzEdUndo').click();
 const restored=await page.evaluate(()=>{const d=GuitarLabHzDebug(),old=sourceBefore;return {notes:JSON.stringify(d.hz.notes)===old.notes,opts:JSON.stringify(d.hz.opts)===old.opts,idx:JSON.stringify(d.hz.idx)===old.idx,rhythm:document.getElementById('hzRhythm').value,key:document.getElementById('hzKey').value}});
 assert.deepEqual(restored,{notes:true,opts:true,idx:true,rhythm:'manual',key:'2'});
 assert.deepEqual(await snapshot(page),stored);
}
async function comparisons(page,render){const rows=[];
 async function capture(melody){const result=await take(page,melody);result.legacyCreation=await page.evaluate(()=>{const{hz}=GuitarLabHzDebug(),o=hz.opts[hz.style][hz.idx[hz.style]||0],flag=o.melodyOnGrip;o.melodyOnGrip=false;try{return GuitarLabSongflow.creation('full')}finally{if(flag==null)delete o.melodyOnGrip;else o.melodyOnGrip=flag}});return result}
 const duplicates=c=>c.notes.filter(n=>!n.chord&&c.notes.some(q=>q.chord&&q.t===n.t&&c.tuning[q.s]+q.f===c.tuning[n.s]+n.f)).length;
 for(const melody of cases){await load(page,melody);const first=[];
  for(const style of['diatonic','borrowed','chromatic','jazz','pedal']){await chooseStyle(page,style);first.push([style,await capture(melody)])}
  await chooseStyle(page,'borrowed');await another(page);const alternative=await capture(melody);
  assert.notDeepEqual(alternative.choices,first.find(([s])=>s==='borrowed')[1].choices);
  first.push(['borrowed alternative',alternative]);
  for(const[label,take]of first){assert.ok(take.maxSpan<=4);assert.deepEqual(melodyEvents(take.creation),melodyEvents(take.legacyCreation));const row={id:melody.id,label,choices:take.choices,melody:melodyEvents(take.creation),joins:phraseJoins(take.creation,melody.phraseEnds),creation:take.creation,legacyCreation:take.legacyCreation,duplicateAttacks:{legacy:duplicates(take.legacyCreation),current:duplicates(take.creation)}};
   assert.ok(row.duplicateAttacks.current<=row.duplicateAttacks.legacy);
   if(melody.id===source.id){row.closingReach=reach(take.creation,{source:melody,includeChords:true,from:23.875,to:24.5});row.lastBarReach=reach(take.creation,{source:melody,includeChords:true,from:24,to:26});
    if(render){assert.ok(row.closingReach.maxSpan<=4);assert.deepEqual(row.closingReach.collisions,[]);assert.ok(row.lastBarReach.maxSpan<=4);assert.deepEqual(row.lastBarReach.collisions,[]);
     const held=take.creation.notes.find(n=>n.t===23.875&&!n.chord);assert.ok(!take.creation.notes.some(n=>n.chord&&n.t===held.t&&take.creation.tuning[n.s]+n.f===65),'The written sustain is not doubled on its abandoned string')}}
   if(render){row.audio=await renderPhrase(page,take.creation,{sampleRate:44100,deterministic:true,chordGain:.7,captureAttacks:true});assert.equal(row.audio.nonfinite,0);assert.equal(row.audio.aboveFullScale,0);assert.ok(row.audio.peak>1e-5&&row.audio.peak<1);
    if(melody.id===source.id)for(const n of take.creation.notes.filter(n=>n.x.grace))assert.ok(row.audio.attacks.some(t=>Math.abs(t-(.05+n.t*60/80-.075))<1e-6),'Native incoming grace attack is scheduled before its main note');}
   rows.push(row);
  }
 }return rows;
}
(async()=>{const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),html=fs.readFileSync('current.html','utf8'),report=[];
 try{for(const width of[390,1440]){const{context,page,errors}=await app(browser,width,html);await picker(page,width);
   if(width===1440){const stored=await snapshot(page);report.push(...await comparisons(page,true));assert.deepEqual(await snapshot(page),stored)}
   assert.deepEqual(errors,[]);console.log('PASS source picker, exact grace playback, undo, old bytes and '+width+' px layout');await context.close();}
  if(process.env.HZ50_BASELINE_HTML){const{context,page,errors}=await app(browser,1440,fs.readFileSync(process.env.HZ50_BASELINE_HTML,'utf8'));
   const baseline=await comparisons(page,false);assert.equal(baseline.length,report.length);
   for(let i=0;i<report.length;i++){for(const key of['id','label','choices','melody'])assert.deepEqual(report[i][key],baseline[i][key],'Same corrected input on current main: '+key);
    assert.deepEqual(report[i].legacyCreation,baseline[i].creation,'Old saved playback exactly matches main for identical input')}
   assert.deepEqual(errors,[]);await context.close();console.log('PASS all 24 fixed routes and authored events equal main; all 24 legacy creations exact; new grip playback and six blues closing bars checked separately');}
  console.log(JSON.stringify({report,subjectiveListening:false,engine:'Native app Play control and guitar OfflineAudioContext; matched 80 BPM, clean, pluck, 70% chords'}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
