// User-chosen accompaniment space: full fixed phrases, native playback and saves.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {strain,load,take,chooseStyle,another,expectedMelody,melodyEvents,snapshot}=require('./hz44.js');
const {renderPhrase,scoreReference,phraseJoins}=require('./hz42.js');
const bank=require('./harm/fixtures/familiar-melodies.json').melodies;
const memphis=strain(require('./harm/fixtures/memphis-first-strain.json'));
const space=require('./harm/fixtures/memphis-written-space.json');
const handy=strain(require('./harm/fixtures/handy-first-strain.json'));
const regression={id:'earlier-accented-tied-3-2-1',key:0,mode:'major',ts:[4,4],lead:0,phraseEnds:[5],notes:[{m:64,len:1,acc:2,conn:'tie'},{m:64,len:1},{m:62,len:1},{m:60,len:2}]};
const cases=[{melody:memphis,window:space.notesOnlyWindow},
 {melody:bank[1],indices:[3,4,5]}, {melody:bank.find(m=>m.id==='jingle-bells-maddock-verse'),indices:[8,9]},
 {melody:handy,indices:[10,11]}, {melody:regression,indices:[1,2]}];
const seed=JSON.parse(fs.readFileSync('ds-seed.json','utf8'));
const audioOptions={sampleRate:44100,deterministic:true,chordGain:.7};
const own=c=>c.notes.filter(n=>!n.chord),added=c=>c.notes.filter(n=>n.chord),plain=x=>JSON.parse(JSON.stringify(x));
async function app(browser,width){const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));const html=fs.readFileSync('current.html','utf8');
 await page.route('https://guitar-lab-test.invalid/**',route=>route.fulfill({contentType:'text/html',body:route.request().url().endsWith('/seed')?'<title>Disposable phrase checks</title>':html}));
 await page.goto('https://guitar-lab-test.invalid/seed');await page.evaluate(seed=>{for(const[k,v]of Object.entries(seed))localStorage.setItem(k,v)},seed);
 await page.goto('https://guitar-lab-test.invalid/current.html');await page.waitForFunction(()=>window.GuitarLabHzExamples);
 await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());return {context,page,errors};
}
async function selected(page,definition){return page.evaluate(({indices,window})=>{const d=GuitarLabHzDebug(),tm=d.timing();
 const picked=indices||tm.flatMap((e,i)=>e.t>=window[0]-1e-6&&e.t<window[1]-1e-6?[i]:[]);
 d.sel(picked.map(i=>d.hz.notes[i]));return {indices:picked,window:window||[tm[picked[0]].t,tm[picked.at(-1)+1]?.t??tm[picked.at(-1)].t+tm[picked.at(-1)].n.len]};
 },definition);}
async function command(page,label){const more=page.locator('#hzEdMore');if(!await more.evaluate(d=>d.open))await more.locator('summary').click();
 await more.getByRole('button',{name:label,exact:true}).click();}
async function creation(page){return page.evaluate(()=>GuitarLabSongflow.creation('full'));}
async function checkTake(page,definition,label,render){const {melody}=definition,before=await take(page,melody),stored=await snapshot(page);
 const originals=await page.evaluate(()=>GuitarLabHzDebug().opt.slots.flatMap(s=>s.shapes));
 const selection=await selected(page,definition);await command(page,'Notes only');const after=await take(page,melody);
 // Notes only returns the selected melody to its authored strings. Full
 // playback may use the chosen grip; all other event fields remain exact.
 const written=own(await page.evaluate(()=>GuitarLabSongflow.creation('mel')));
 const expected=own(before.creation).map(n=>{if(!selection.indices.includes(n.ni))return n;const source=written.find(q=>q.ni===n.ni);return {...n,s:source.s,f:source.f}});
 assert.deepEqual(own(after.creation),expected);assert.deepEqual(after.choices,before.choices);
 assert.deepEqual(melodyEvents(after.creation),expectedMelody(melody));
 assert.ok(!added(after.creation).some(n=>n.t<selection.window[1]-1e-6&&n.t+n.d>selection.window[0]+1e-6),'Selected passage has no added accompaniment');
 const shapes=await page.evaluate(()=>GuitarLabHzDebug().opt.slots.flatMap(s=>s.shapes));
 shapes.forEach((s,i)=>{if(selection.indices.includes(i))assert.equal(s.notesOnly,true);else assert.deepEqual(s,originals[i]);});
 assert.deepEqual(await snapshot(page),stored,'A working accompaniment edit makes no storage writes');
 const result={id:melody.id,label,selection,choices:after.choices,joins:phraseJoins(after.creation,melody.phraseEnds||[selection.window[1]])};
 const at=(c,t)=>added(c).filter(n=>n.t<=t+1e-6&&n.t+n.d>t+1e-6).map(n=>c.tuning[n.s]+c.capo+n.f).sort((a,b)=>a-b);
 result.breakJoins=[selection.window[0]-.125,selection.window[0],selection.window[1]].map(t=>({beat:t,before:at(before.creation,t),after:at(after.creation,t)}));
 assert.deepEqual(at(after.creation,selection.window[1]),at(before.creation,selection.window[1]),melody.id+' / '+label+': the chosen accompaniment returns at the next written onset');
 if(render){result.withChords=await renderPhrase(page,before.creation,audioOptions);result.notesOnly=await renderPhrase(page,after.creation,audioOptions);
  for(const audio of[result.withChords,result.notesOnly]){assert.equal(audio.nonfinite,0);assert.equal(audio.aboveFullScale,0);assert.ok(audio.peak>1e-5&&audio.peak<1);}}
 await command(page,'Restore chords');assert.deepEqual(await creation(page),before.creation,'Restoration keeps the exact previous chosen grips');return result;
}
async function saved(page,definition){await load(page,definition.melody);const normal=await creation(page),old=await snapshot(page);
 await page.locator('#hzIdeas').evaluate(d=>{d.open=true});await page.locator('#hzIdTabs [data-k="ver"]').click();
 const save=page.getByRole('button',{name:'+ Save as a new version',exact:true});await save.click();
 const selection=await selected(page,definition);await command(page,'Notes only');const sparse=await creation(page);
 await page.locator('#hzEdUndo').click();assert.deepEqual(await creation(page),normal);
 await page.locator('#hzEdRedo').click();assert.deepEqual(await creation(page),sparse);
 await save.click();const stored=await snapshot(page);
 assert.deepEqual(JSON.parse(stored['guitarlab-hz-versions']).slice(0,JSON.parse(old['guitarlab-hz-versions']||'[]').length),JSON.parse(old['guitarlab-hz-versions']||'[]'));
 for(const[k,v]of Object.entries(old))if(k!=='guitarlab-hz-versions')assert.equal(stored[k],v,k+' changed');
 await page.reload();await page.waitForFunction(()=>window.GuitarLabHzExamples);await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());
 // Tempo/tone/articulation are shared playback choices, deliberately not
 // restored from a version. Re-establish this experiment's matched setup.
 await page.evaluate(()=>{document.getElementById('hzBpm').value='80';Object.assign(GuitarLabHzDebug().hz.view,{ringAll:false,strum:'pluck',tone:'clean',speed:1,chordGain:.7})});
 await page.locator('#hzIdeas').evaluate(d=>{d.open=true});await page.locator('#hzIdTabs [data-k="ver"]').click();
 await page.locator('.hzVerChip').last().click();assert.deepEqual(await creation(page),sparse,'A saved notes-only variant retains exact playback');
 await page.evaluate(()=>{const V=GuitarLabVault,play=V.playExt;V.playExt=(c,o)=>{window.notesOnlyAB=c;return play(c,o)}});
 await page.locator('#hzVerHear').click();await page.waitForFunction(()=>GuitarLabVault.isPlayingExt());
 const pair=await page.evaluate(()=>({creation:notesOnlyAB,offset:GuitarLabHzDebug().hz.verPreview.pair.offset}));
 assert.deepEqual(melodyEvents(pair.creation).map(n=>({...n,t:n.t-pair.offset})).slice(melodyEvents(normal).length),melodyEvents(sparse));
 assert.ok(!added(pair.creation).some(n=>n.t<selection.window[1]+pair.offset-1e-6&&n.t+n.d>selection.window[0]+pair.offset+1e-6));
 await page.locator('#hzVerHear').click();await selected(page,definition);await command(page,'Restore chords');assert.deepEqual(await creation(page),normal,'Saved original grips are restorable after reload');
 assert.deepEqual(await snapshot(page),stored,'Audition and restoration retain the saved variants');
 await selected(page,definition);await command(page,'Notes only');
 const keptBefore=JSON.parse((await snapshot(page))['guitarlab-hz-saves']||'[]');
 const keep=page.locator('#hzResults').getByRole('button',{name:'☆ Save',exact:true});await keep.click();
 const kept=JSON.parse((await snapshot(page))['guitarlab-hz-saves'])[0];assert.ok(kept.notesOnly);
 await command(page,'Restore chords');await keep.click();
 let all=JSON.parse((await snapshot(page))['guitarlab-hz-saves']);assert.deepEqual(all[1],kept,'Saving or editing another choice cannot mutate the first saved break');assert.deepEqual(all.slice(2),keptBefore);
 await page.locator('#hzSaves').evaluate(e=>{e.closest('details').open=true});await page.locator('#hzSaves .savedRow').nth(1).getByRole('button',{name:'Load',exact:true}).click();
 assert.deepEqual(await creation(page),sparse,'My chord melodies retain the break and the written performance');
 await selected(page,definition);await command(page,'Restore chords');assert.deepEqual(await creation(page),normal);
 await keep.click();all=JSON.parse((await snapshot(page))['guitarlab-hz-saves']);assert.deepEqual(all[2],kept,'Restoring a loaded grip cannot mutate its saved source');
}
async function sourcePassage(page){await load(page,memphis);const {creation:c}=await take(page,memphis),[from,to]=space.excerpt;
 const written=own(c).filter(n=>n.t>=from&&n.t<to);
 // This keyboard-source reduction needs four independent accompaniment lines.
 // Reserve the top two strings for its non-overlapping moving line; change
 // only reference fingering, never the written pitches, timing or techniques.
 const passage={...c,notes:written.map(n=>{const m=c.tuning[n.s]+c.capo+n.f,s=m>=64?5:4;return {...n,s,f:m-c.tuning[s]-c.capo}})};
 assert.deepEqual(melodyEvents(passage),melodyEvents({...c,notes:written}));
 const voices={soprano:passage.notes.map(n=>({m:c.tuning[n.s]+c.capo+n.f,t:n.t,len:n.d})),parts:space.parts};
 const reference=scoreReference(passage,voices);
 for(const n of added(reference))if(n.t+n.d<=14.5)n.x.cutAtRest=true;
 assert.equal(own(reference).length,16);assert.ok(!added(reference).some(n=>n.t+n.d>14.5));
 return {label:'Two-bar 1912 piano passage reference; octave-doubled F4 omitted',audio:await renderPhrase(page,reference,audioOptions),joins:phraseJoins(reference,[18])};
}
async function writtenParts(page){const m={...regression,notes:[{m:64,len:1,with:[{s:3,f:0,m:55,len:3}]},{m:62,len:1,with:[{s:3,f:2,m:57,len:1}]},{m:60,len:2}]};
 await load(page,m);const before=await creation(page),stored=await snapshot(page);await selected(page,{indices:[1,2]});await command(page,'Notes only');
 const after=await creation(page),shapes=await page.evaluate(()=>GuitarLabHzDebug().opt.slots.flatMap(s=>s.shapes)),shape=shapes[1];
 assert.equal(shape.frets[3],2,'The diagram shows the new written voice, replacing the older ringing fret');assert.ok(!shape.held.includes(3));
 assert.equal(shapes[2].frets[3],null,'A replaced voice cannot reappear after its replacement ends');
 assert.deepEqual(own(after),own(before));assert.deepEqual(await snapshot(page),stored);
 await command(page,'Restore chords');assert.deepEqual(await creation(page),before);
}
(async()=>{const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),report=[];
 try{for(const width of[390,1440]){const {context,page,errors}=await app(browser,width);
   await saved(page,cases[0]);await writtenParts(page);await load(page,cases[2].melody);await selected(page,cases[2]);
   const more=page.locator('#hzEdMore');await more.locator('summary').click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(process.env.HZ48_SCREENSHOTS){fs.mkdirSync(process.env.HZ48_SCREENSHOTS,{recursive:true});await page.screenshot({path:process.env.HZ48_SCREENSHOTS+'/notes-only-'+width+'.png'});}
   await more.locator('summary').click();
   if(width===1440){for(const definition of cases){await load(page,definition.melody);
     for(const style of['diatonic','borrowed','chromatic','jazz','pedal']){await chooseStyle(page,style);report.push(await checkTake(page,definition,style,true));}
     await chooseStyle(page,'borrowed');await another(page);report.push(await checkTake(page,definition,'borrowed alternative',true));
    }report.push(await sourcePassage(page));}
   assert.deepEqual(errors,[]);console.log(`PASS notes-only passages, undo/restore, saved A/B/reload, original bytes and ${width} px layout`);await context.close();
  }console.log(JSON.stringify({report,subjectiveListening:false,engine:'Actual native guitar player; matched 80 BPM, clean, pluck, 70% chords'}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
