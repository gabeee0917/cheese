const assert=require('node:assert/strict');
const M=require('../dist/assets/riff-model.js');
const music=events=>events.map(e=>[e.midi,e.beat,e.duration]);
const deepFreeze=value=>{if(value&&typeof value==='object'){Object.freeze(value);Object.values(value).forEach(deepFreeze);}return value;};
let checks=0;
for(let key=0;key<12;key++){
 const source=deepFreeze(M.parse('1:0.75 2:0.25 3:0.5 r:0.5 5:0.75 3:0.25 2:1',{key})),original=JSON.stringify(source);
 const chords=deepFreeze(M.harmonies(source,{key,seed:17})[0].chords);
 for(const family of Object.keys(M.developmentFamilies)){
  const options={key,family,seed:41,chords};
  const batch=M.developIdeas(source,options);
  assert.equal(batch.ideas.length,4,`${family} offers four useful branches in key ${key}`);
  assert.equal(new Set(batch.ideas.map(r=>r.signature)).size,4);
  assert.deepEqual(batch,M.developIdeas(source,options),'The same recipe is reproducible');
  const fresh=M.developIdeas(source,{...options,seed:42,exclude:batch.ideas.map(r=>r.signature)});
  assert.equal(fresh.ideas.length,4,`${family} can offer another batch`);
  for(const r of fresh.ideas)assert.ok(!batch.ideas.some(prior=>prior.signature===r.signature),'Repeat search excludes the previous music');
  for(const r of batch.ideas){
   M.validate(r.events);assert.ok(r.kept&&r.changed&&r.why&&r.development.family===family);
   if(family==='answer')assert.deepEqual(music(r.events.slice(0,source.length)),music(source),'The entire call remains exact');
   if(family==='melody')assert.deepEqual(r.events.map(e=>[e.beat,e.duration,e.midi===null]),source.map(e=>[e.beat,e.duration,e.midi===null]),'Melodic branches retain the rhythm and rests');
   if(family==='rhythm')assert.deepEqual(r.events.map(e=>e.midi),source.map(e=>e.midi),'Rhythmic branches retain every pitch/rest in order');
   if(family==='fill')for(const e of source.filter(e=>e.midi!==null))assert.ok(r.events.some(n=>n.midi===e.midi&&n.beat===e.beat&&n.duration===e.duration),'Connecting fills never move or replace an original sounding note');
   if(['harmony','countermelody','fingerpick'].includes(family))assert.deepEqual(music(r.events),music(source),'Harmonic and texture branches retain the complete source melody');
   if(r.arrangement){
    assert.deepEqual(music(r.arrangement.events.filter(e=>e.role==='melody')),music(source.filter(e=>e.midi!==null)));
    assert.ok(r.arrangement.events.some(e=>e.role!=='melody'));
    const attacks=new Set();for(const e of r.arrangement.events){assert.equal(e.midi,M.TUNING[e.string]+e.fret);const id=e.beat+':'+e.string;assert.ok(!attacks.has(id),'Simultaneous attacks occupy distinct strings');attacks.add(id);if(e.role!=='melody'){assert.ok(r.progression.find(c=>e.beat>=c.beat&&e.beat<c.beat+c.duration)?.pcs.includes(M.mod(e.midi)),'Added parts remain chord tones');assert.ok(!r.arrangement.events.some(m=>m.role==='melody'&&m.string===e.string&&m.beat<e.beat&&m.beat+m.duration>e.beat),'Accompaniment does not interrupt a sustained melody string');}}
   }
   checks++;
  }
 }
 const mixed=M.developIdeas(source,{key,family:'mix',seed:31,chords});assert.equal(new Set(mixed.ideas.map(r=>r.development.family)).size,4,'A mixed batch contains four different directions');
 assert.equal(JSON.stringify(source),original,'Exploration never mutates its source');
}
for(const mode of Object.keys(M.MODES))for(const level of ['subtle','balanced','adventurous'])for(const groove of ['straight','syncopated','lilt']){
 const source=M.parse('1:1 3:0.5 5:0.5 6:1 5:1'),batch=M.developIdeas(source,{mode,level,groove,family:'answer',seed:25,target:7});
 assert.equal(batch.ideas.length,4);for(const r of batch.ideas){assert.deepEqual(music(r.events.slice(0,source.length)),music(source));assert.equal(M.mod(r.events.filter(e=>e.midi!==null).at(-1).midi),7,'Replies land on the requested degree');checks++;}
}
for(const text of ['C4:0.0625','E2:1','E6:1','r:1 C4:1 r:2','C4:1@0 E4:1@0 G4:1@1'])for(const family of Object.keys(M.developmentFamilies)){
 const batch=M.developIdeas(M.parse(text),{family,seed:5});assert.ok(batch.ideas.length||batch.notice,'Limited inputs either produce music or explain their limits');for(const r of batch.ideas)M.validate(r.events);
}
const original=M.parse('1 2 3 5'),changed=M.copy(original);changed.forEach((e,i)=>{e.id='other'+i;e.velocity=.2;});assert.equal(M.musicalSignature({events:original}),M.musicalSignature({events:changed}),'Relabeling and touch changes alone do not count as fresh musical content');
assert.throws(()=>M.developIdeas(original,{family:'unknown'}));
console.log(`PASS ${checks} idea-development cases: fresh batches, source identity, all keys/modes, exact calls, rhythm/pitch preservation, fills, guitar voices, and honest constraint feedback.`);
