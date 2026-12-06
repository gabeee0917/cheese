const assert=require('node:assert/strict');
const M=require('../dist/assets/riff-model.js');
const overlap=(a,b)=>a.beat<b.beat+b.duration-1e-6&&b.beat<a.beat+a.duration-1e-6;
const deepFreeze=value=>{if(value&&typeof value==='object'){Object.freeze(value);Object.values(value).forEach(deepFreeze);}return value;};
let cases=0,branches=0;
function verify(source,chords,result,options){
 assert.deepEqual(result.events,source,'A second voice must preserve every source field');
 assert.deepEqual(result.progression,chords,'Chosen harmony and its metadata stay exact');
 assert.ok(result.kept&&result.changed&&result.why&&result.development.kind===result.dialogue.method);
 const voice=result.dialogue.events,original=source.filter(e=>e.midi!==null),placed=result.arrangement.events.filter(e=>e.role==='melody');
 assert.ok(voice.length&&voice.length<=128,'A branch contains a bounded, audible second voice');
 assert.equal(result.dialogue.considered,result.dialogue.omitted+voice.length,'Omitted entries are reported honestly');
 assert.equal(result.arrangement.kind,'countermelody');
 assert.deepEqual(placed.map(e=>[e.midi,e.beat,e.duration]),original.map(e=>[e.midi,e.beat,e.duration]));
 for(let i=0;i<original.length;i++)if(Number.isInteger(original[i].string))assert.deepEqual(placed[i],{...original[i],role:'melody'},'The source fingering is not silently replaced');
 M.validate(voice);
 let contrary=0;
 for(let i=0;i<voice.length;i++){
  const e=voice[i],chord=chords.find(c=>e.beat>=c.beat-1e-6&&e.beat<c.beat+c.duration-1e-6),active=placed.filter(n=>overlap(n,e));
  assert.ok(e.beat>=options.entry-1e-6&&e.beat+e.duration<=M.span(source)+1e-6,'The entry and original timeline are respected');
  assert.ok(chord&&chord.pcs.includes(M.mod(e.midi)),'Every added attack belongs to its actual chord');
  assert.ok(e.beat+e.duration<=chord.beat+chord.duration+1e-6,'Added notes release before a different harmony');
  assert.equal(e.midi,M.TUNING[e.string]+e.fret,'Tab and playback must agree');
  assert.ok(M.positions(e.midi,options.fingering||{}).some(p=>p.string===e.string&&p.fret===e.fret),'Added parts respect guitar limits');
  assert.ok(e.relationship&&e.chordRole&&e.chord,'The note explains its source/harmonic relationship');
  assert.ok(active.every(n=>n.string!==e.string),'No added note interrupts a held or future source note on its string');
  assert.ok(active.every(n=>options.register==='above'?e.midi>=n.midi+3:e.midi<=n.midi-3),'The voices do not cross during a sustain');
  const fretted=[e.fret,...active.map(n=>n.fret)].filter(f=>f>0);assert.ok(!fretted.length||Math.max(...fretted)-Math.min(...fretted)<=5,'Simultaneous fretted notes fit the hand-span limit');
  if(i){const prev=voice[i-1];assert.ok(prev.beat+prev.duration<=e.beat+1e-6,'The added line remains a single voice');assert.ok(Math.abs(prev.midi-e.midi)<=12,'The second line avoids octave-spanning leaps');
   if(result.dialogue.method==='contrary'){const motion=Math.sign(e.sourceMidi-prev.sourceMidi);if(motion){assert.equal(Math.sign(e.midi-prev.midi),-motion,'Contrary motion is real, rather than only a title');contrary++;}}
  }
  if(result.dialogue.method==='gaps')assert.equal(active.length,0,'Replies wait until all original notes have released');
  if(result.dialogue.method==='imitation'){assert.ok(original.some(n=>Math.abs(n.beat+options.entry-e.beat)<1e-6),'Echo attacks come directly from delayed source attacks');assert.equal(e.beat,e.sourceBeat+options.entry);}
 }
 if(result.dialogue.method==='contrary')assert.ok(contrary>0,'A contrary branch demonstrates at least one opposite move');
 assert.equal(M.musicalSignature(result),result.signature);
 branches++;
}
for(let key=0;key<12;key++)for(const [mode,scale] of Object.entries(M.MODES)){
 const parsed=M.parse('1:0.75 2:0.25 3:0.5 r:0.5 5:0.75 3:0.25 2:1 1:1 r:1 3:0.5 2:0.5 1:1',{key});
 const source=deepFreeze(M.finger(parsed.map((e,i)=>{const degree=e.midi===null?0:M.MODES.major.indexOf(M.mod(e.midi-key));return{...e,midi:e.midi===null?null:e.midi+scale[degree]-M.MODES.major[degree],custom:{label:'source '+i}};})));
 const chords=deepFreeze([0,3,4,0].map((degree,i)=>{const r=M.mod(key+scale[degree]),intervals=[0,2,4].map(n=>M.mod(scale[(degree+n)%7]-scale[degree]));return{r,q:intervals.includes(3)?intervals.includes(6)?'dim':'min':'maj',pcs:intervals.map(n=>M.mod(r+n)),intervals,beat:i*2,duration:2,custom:{keep:true}};}));
 const frozen=JSON.stringify([source,chords]);
 for(const method of Object.keys(M.counterMethods))for(const register of ['below','above'])for(const density of ['sparse','balanced','flowing'])for(const entry of [.25,.5,1]){
  const options={key,mode,method,register,density,entry,seed:41},batch=M.countermelodyIdeas(source,chords,options);
  assert.ok(batch.ideas.length||batch.notice,'Constrained sketches explain why no voice fits');
  assert.equal(new Set(batch.ideas.map(r=>r.signature)).size,batch.ideas.length);
  for(const r of batch.ideas)verify(source,chords,r,options);
  if(key===0&&entry===.5){assert.deepEqual(batch,M.countermelodyIdeas(source,chords,options),'Recipes reproduce actual music');const fresh=M.countermelodyIdeas(source,chords,{...options,seed:42,exclude:batch.ideas.map(r=>r.signature)});assert.ok(fresh.ideas.length||fresh.notice);for(const r of fresh.ideas){assert.ok(!batch.ideas.some(p=>p.signature===r.signature),'Another search rejects previously offered music');verify(source,chords,r,options);}}
  cases++;
 }
 const mixed=M.countermelodyIdeas(source,chords,{key,mode,entry:.5,register:'below',seed:41});assert.equal(mixed.ideas.length,4,'The standard sketch supports four different approaches');assert.equal(new Set(mixed.ideas.map(r=>r.dialogue.method)).size,4);
 assert.equal(JSON.stringify([source,chords]),frozen,'Exploration never mutates frozen user notes or harmony');
}
const base=M.finger(M.parse('C4:1 E4:1 G4:1 E4:1 C4:1 r:1')),harmony=[{r:0,q:'maj',pcs:[0,4,7],beat:0,duration:6}];
const anchored=M.countermelodyIdeas(base,harmony,{method:'anchor',register:'below',entry:.5,seed:13});assert.equal(anchored.ideas.length,4);for(const r of anchored.ideas)assert.ok(r.dialogue.events.some((e,i,a)=>i&&e.midi===a[i-1].midi),'The anchor really repeats a pitch');
const sustained=M.finger(M.parse('C4:4 r:1@1 E4:1@4'));
const replies=M.countermelodyIdeas(sustained,harmony,{method:'gaps',entry:.5});assert.equal(replies.ideas.length,0,'A rest event inside a held source note is not sounding silence');assert.match(replies.notice,/gap|silence/);
const noRoom=M.countermelodyIdeas(base,harmony,{method:'anchor',entry:.5,fingering:{strings:'single',string:4,minFret:0,maxFret:1}});assert.equal(noRoom.ideas.length,0);assert.ok(noRoom.notice);
const delayed=M.countermelodyIdeas(base,harmony,{entry:8});assert.equal(delayed.ideas.length,0);assert.match(delayed.notice,/entry/i);
const imported=[{r:0,q:'m11',pcs:[0,3,7,10,2,5],intervals:[0,3,7,10,14,17],beat:0,duration:6}];assert.ok(M.countermelodyIdeas(base,imported,{entry:.25}).ideas.length,'Imported extended harmony is supported');
for(const [q,interval,label] of [['7b5',6,'♭5'],['7#11',6,'♯11'],['m11',2,'9'],['m11',5,'11'],['13',9,'13'],['7b13',8,'♭13'],['7b9#11',1,'♭9'],['7#9b13',3,'♯9'],['m6/9',2,'9']])assert.equal(M.chordToneRole({r:1,q},M.mod(1+interval)),label,'Older pitch-class-only imported chords retain their altered/extended roles');
for(const source of [M.parse('E2:1'),M.parse('E6:1'),M.parse('C4:0.0625'),M.parse('C4:1@0 E4:1@0 G4:1@1')])for(const method of Object.keys(M.counterMethods)){const b=M.countermelodyIdeas(source,harmony,{method});assert.ok(b.ideas.length||b.notice);for(const r of b.ideas)M.validate(r.dialogue.events);}
assert.throws(()=>M.countermelodyIdeas(base,harmony,{method:'unknown'}));assert.throws(()=>M.countermelodyIdeas(base,harmony,{entry:NaN}));assert.throws(()=>M.countermelodyIdeas(base,[]));assert.throws(()=>M.countermelodyIdeas(base,harmony,{register:'both'}));
const development=M.developIdeas(base,{family:'countermelody',chords:harmony,seed:30});assert.equal(development.ideas.length,4);assert.ok(development.ideas.every(r=>r.dialogue),'The whole-idea workflow uses the same explained second-voice engine');
console.log(`PASS ${cases} second-voice scenarios / ${branches} branches: source and harmony preservation, all keys/modes, delayed echoes, real opposite motion, true sounding gaps, anchors, fresh music, guitar limits and safe sustains.`);
