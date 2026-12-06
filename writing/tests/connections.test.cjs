const assert=require('node:assert/strict');
const M=require('../dist/assets/riff-model.js');
const freeze=x=>{if(x&&typeof x==='object'){Object.freeze(x);Object.values(x).forEach(freeze);}return x;};
let cases=0;
function verify(source,config){
 const before=JSON.stringify(source),batch=M.connectionRoutes(source,{seed:43,...config});
 assert.equal(batch.ideas.length,4,JSON.stringify(config)+' offers four routes');
 assert.equal(new Set(batch.ideas.map(r=>r.signature)).size,4,'Routes differ in musical content');
 for(const r of batch.ideas){
  M.validate(r.events);assert.deepEqual(r.events.slice(0,source.length),source,'Every original event and metadata field is retained exactly');
  const added=r.connection.events,last=added.at(-1),penultimate=added.at(-2),destination=r.connection.destination;
  assert.equal(added.length,config.steps||4);assert.ok(added[0].beat>=M.span(source)+(config.gap||0));
  assert.equal(last.midi,destination.midi);assert.equal(last.beat,destination.beat);
  if(config.chord){assert.ok(destination.chord.pcs.includes(M.mod(last.midi)));if(config.tone!==null&&config.tone!==undefined)assert.equal(M.mod(last.midi-config.chord.r),config.tone);const finalChord=r.progression.at(-1);assert.equal(finalChord.beat,last.beat,'The destination chord sounds exactly on the landing');assert.equal(finalChord.duration,last.duration);}
  else assert.equal(M.mod(last.midi-(config.key||0)),config.target||0);
  if(config.approach==='chromatic')assert.equal(last.midi-penultimate.midi,1,'Semitone approach from below is exact');
  if(config.approach==='above')assert.equal(penultimate.midi-last.midi,1,'Semitone approach from above is exact');
  if(config.approach==='scale')assert.ok(M.MODES[config.mode||'major'].includes(M.mod(penultimate.midi-(config.key||0))),'Scale approaches remain in the chosen mode');
  const tab=M.finger(r.events,config.fingering);for(const e of tab)if(e.midi!==null)assert.equal(e.midi,M.TUNING[e.string]+e.fret);
  assert.ok(r.why&&r.kept&&r.changed&&r.sections.length===2);cases++;
 }
 assert.equal(JSON.stringify(source),before,'Exploration never mutates the seed');return batch;
}
for(let key=0;key<12;key++)for(const mode of Object.keys(M.MODES))for(const approach of ['scale','chromatic','above','any']){
 const source=freeze(M.parse('1:0.75 2:0.25 3:0.5 r:0.5 5:1 3:1',{key}));
 verify(source,{key,mode,target:7,approach});
 verify(source,{key,mode,chord:{r:M.mod(key+2),q:'maj7'},tone:4,approach});
}
for(let root=0;root<12;root++)for(const [q,intervals]of Object.entries(M.QUALITIES))for(const interval of [...new Set(intervals.map(i=>M.mod(i)))]){
 verify(M.parse('C4:1 E4:0.5 G4:0.5 r:0.5 E4:1'),{chord:{r:root,q},tone:interval,steps:6,feel:'syncopated',approach:'any'});
}
for(const steps of [2,3,6,8])for(const feel of ['mixed','straight','syncopated','lilt'])verify(M.parse('E2:0.5 G2:0.5 B2:1'),{steps,feel,gap:.5,target:0});
const source=freeze(M.parse('C4:1@0 E4:1@0 G4:1@2 r:1@3')),chords=freeze([{r:0,q:'maj7',pcs:[0,4,7,11],beat:0,duration:4}]),config={chord:{r:2,q:'maj7'},tone:4,chords,seed:18,gap:1};
const first=verify(source,config),next=M.connectionRoutes(source,{...config,exclude:first.ideas.map(r=>r.signature)});
assert.equal(next.ideas.length,4);assert.ok(next.ideas.every(r=>!first.ideas.some(prior=>prior.signature===r.signature)),'Another batch excludes all music in the previous batch');
assert.deepEqual(M.connectionRoutes(source,config),M.connectionRoutes(source,config),'Saved musical settings reproduce the same route search');
for(const r of first.ideas){assert.equal(r.progression[0].beat,chords[0].beat);assert.deepEqual(r.progression[0].pcs,chords[0].pcs);assert.ok(r.connection.start>=5);}
verify(M.parse('C4 E4 G4'),{chord:{r:5,q:'m11',pcs:[5,8,0,3,7,10]},tone:3});
for(const [q,pc,role]of [['maj9',2,'9'],['6/9',2,'9'],['7b9',1,'♭9'],['7#9',3,'♯9'],['dim7',9,'♭♭7'],['dim',6,'♭5'],['aug',8,'♯5']])assert.equal(M.chordToneRole({r:0,q},pc),role,'Chord-role names retain their harmonic meaning');
assert.equal(M.chordToneRole({r:5,q:'m11',intervals:[0,3,7,10,14,17]},7),'9');
assert.equal(M.chordToneRole({r:5,q:'m11',intervals:[0,3,7,10,14,17]},10),'11');
const constrained=M.connectionRoutes(M.parse('E2'),{target:1,fingering:{strings:'single',string:0,minFret:0,maxFret:0}});assert.equal(constrained.ideas.length,0);assert.match(constrained.notice,/limits|range/);
for(const options of [{steps:0},{steps:9},{gap:-1},{feel:'unknown'},{approach:'unknown'},{target:12},{chord:{r:0,q:'unknown'}},{chord:{r:0,q:'min'},tone:4}])assert.throws(()=>M.connectionRoutes(M.parse('C4 E4'),options));
console.log(`PASS ${cases} connection cases: exact source retention, all keys/modes/chord tones, target arrival, approach direction, fresh batches, timing, guitar placement and constraint feedback.`);
