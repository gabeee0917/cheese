const assert=require('node:assert/strict');
const M=require('../dist/assets/riff-model.js');
const freeze=x=>{if(x&&typeof x==='object'){Object.freeze(x);Object.values(x).forEach(freeze);}return x;};
const sounding=events=>events.filter(e=>e.midi!==null);
let cases=0;
function verify(source,config){
 const snapshot=JSON.stringify(source),bounds=M.passageBounds(source,config.from,config.to),original=source.slice(bounds.from,bounds.to+1),batch=M.passageVariations(source,{seed:37,...config});
 assert.equal(batch.ideas.length,4,JSON.stringify(config)+' gives four branches');
 assert.equal(new Set(batch.ideas.map(r=>r.signature)).size,4,'Branches differ in music, not just labels or positions');
 for(const r of batch.ideas){
  M.validate(r.events);const changed=r.passage.events;
  assert.deepEqual(r.events.slice(0,bounds.from),source.slice(0,bounds.from),'All earlier metadata, notes, timing and guitar positions remain exact');
  assert.deepEqual(r.events.slice(bounds.from+changed.length),source.slice(bounds.to+1),'All later metadata, notes, timing and guitar positions remain exact');
  assert.ok(changed.every(e=>e.beat>=bounds.start-1e-6&&e.beat+e.duration<=bounds.end+1e-6),'The development fits the existing time slot');
  assert.ok(Math.abs(M.span(r.events)-M.span(source))<1e-6,'The overall timeline retains its length');
  if(config.anchors!==false){assert.equal(sounding(changed)[0].midi,sounding(original)[0].midi);assert.equal(sounding(changed).at(-1).midi,sounding(original).at(-1).midi);}
  if(config.method==='melody'||config.method==='approach')assert.deepEqual(changed.slice(0,original.length).map(e=>[e.beat,e.duration,e.midi===null]),original.map(e=>[e.beat,e.duration,e.midi===null]),'Pitch development preserves every original onset, length and rest');
  if(config.method==='rhythm')assert.deepEqual(sounding(changed).map(e=>e.midi),sounding(original).map(e=>e.midi),'Rhythmic development preserves the entire sounding-note order');
  if(config.method==='ornament')for(const e of sounding(original))assert.ok(changed.some(n=>n.midi===e.midi&&n.beat===e.beat),'Ornaments retain each original sounding attack');
  if(config.method==='space')for(const e of sounding(changed))assert.ok(original.some(n=>n.midi===e.midi&&n.beat===e.beat&&n.duration>=e.duration),'Space uses only original attacks and earlier releases');
  for(const e of sounding(changed)){assert.equal(e.midi,M.TUNING[e.string]+e.fret);assert.ok(e.fret>=0&&e.fret<=24);}
  if(config.chords)assert.deepEqual(r.progression,config.chords,'Existing harmony is preserved, without a new progression');
  cases++;
 }
 assert.equal(JSON.stringify(source),snapshot,'The seed is never mutated');return batch;
}
for(let key=0;key<12;key++)for(const mode of Object.keys(M.MODES))for(const level of ['subtle','balanced','adventurous'])for(const anchors of [true,false])for(const method of Object.keys(M.passageMethods)){
 const source=freeze(M.finger(M.parse('1:1 3:0.5 5:0.5 6:1 5:0.5 3:0.5 2:1 1:1',{key})).map((e,i)=>({...e,annotation:{label:'keep-'+i}})));
 verify(source,{from:1,to:6,key,mode,level,anchors,method});
}
const source=freeze(M.finger(M.parse('1:1 2:0.5 3:0.5 5:1 6:1 5:0.5 3:0.5 1:1'))),chords=freeze(M.harmonies(source,{seed:3})[0].chords);
for(const method of Object.keys(M.passageMethods)){
 const config={from:1,to:6,method,chords},first=verify(source,config),next=M.passageVariations(source,{...config,seed:38,exclude:first.ideas.map(r=>r.signature)});
 assert.equal(next.ideas.length,4,method+' can offer another batch');assert.ok(next.ideas.every(r=>!first.ideas.some(prior=>prior.signature===r.signature)),'Another batch excludes all prior musical outcomes');
 assert.deepEqual(M.passageVariations(source,{...config,seed:37}),first,'The same source and recipe reproduce the search');
}
const mixed=verify(source,{from:1,to:6,method:'mix'});assert.equal(new Set(mixed.ideas.map(r=>r.passage.method)).size,4,'Mixed search contrasts four methods');
for(const groove of ['straight','syncopated','lilt'])verify(source,{from:0,to:source.length-1,method:'rhythm',groove});
const held=freeze([{midi:60,beat:0,duration:3,string:4,fret:1},{midi:64,beat:1,duration:.5,string:5,fret:0},{midi:65,beat:1.5,duration:.5,string:5,fret:1},{midi:67,beat:2,duration:.5,string:5,fret:3},{midi:64,beat:2.5,duration:.5,string:5,fret:0},{midi:60,beat:3,duration:1,string:4,fret:1}]);
const heldBranches=M.passageVariations(held,{from:1,to:4,method:'melody',seed:20});assert.equal(heldBranches.ideas.length,4);for(const r of heldBranches.ideas)for(const e of sounding(r.passage.events))assert.notEqual(e.string,4,'New notes do not interrupt the held outside string');
assert.throws(()=>M.passageBounds(M.parse('C4:2@0 E4:1@1'),0,0),/extends/);
assert.throws(()=>M.passageBounds(M.parse('C4:1@0 E4:1@0 G4:1@1'),1,2),/shared beat/);
assert.throws(()=>M.passageBounds(source,4,2),/valid/);
assert.throws(()=>M.passageBounds(M.parse('C4:1 r:1 D4:1'),1,1),/sounding/);
assert.throws(()=>M.passageVariations(source,{method:'unknown'}),/supported/);
const protectedPair=M.passageVariations(M.parse('C4:1 E4:1'),{method:'melody',anchors:true});assert.equal(protectedPair.ideas.length,0);assert.match(protectedPair.notice,/Protecting|longer|protection/);
for(const text of ['C4:0.0625','E2:1','E6:1','C4:0.3 D4:0.7 E4:1','C4:1@0 E4:1@0 G4:1@1'])for(const method of Object.keys(M.passageMethods)){
 const batch=M.passageVariations(M.parse(text),{method,anchors:false,seed:9});assert.ok(batch.ideas.length||batch.notice);for(const r of batch.ideas)M.validate(r.events);
}
console.log(`PASS ${cases} passage cases: all keys/modes, exact outside preservation, pitch anchors, fixed time slots, fresh batches, source harmony, guitar positions, and constrained inputs.`);
