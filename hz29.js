// Distinguish supported passing/neighbor figures from short directed approaches.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const context=require('./harm/melody-context.js');
const melodies=require('./harm/fixtures/familiar-melodies.json').melodies;
const options={chordPcs:[0,4,7],beatLength:1,startBeat:0};
const notes=ms=>ms.map(m=>({m,len:.5}));
test('Ode to Joy: C connects B and D over G as an accented passing tone',()=>{
 const m=melodies[0],line=m.notes.slice(0,4),o={chordPcs:[7,11,2],startBeat:0,beatLength:1};
 const a=context.analyse(line,2,o);assert.equal(a.kind,'passing');assert.equal(a.accented,true);
 assert.ok(context.penalty(line,2,o)>context.penalty(line.slice(0,3),2,o));
});
test('Amazing Grace: the held G after A is not a confirmed passing note over D',()=>{
 const line=melodies[1].notes.slice(5,7),o={chordPcs:[2,6,9],startBeat:8,beatLength:1};
 assert.deepEqual(line.map(n=>[n.m,n.len]),[[69,1],[67,2]]);
 assert.equal(context.analyse(line,1,o).kind,'unconfirmed');assert.equal(context.penalty(line,1,o),-3);
});
test('The earlier 3-2-1 regression still admits D passing between E and C over C',()=>{
 const line=[{m:64,len:1},{m:62,len:1},{m:60,len:2}];
 assert.equal(context.analyse(line,1,options).kind,'passing');assert.equal(context.penalty(line,1,options),-.35);
});
test('Ode to Joy: its longer A can pass from the preceding B to G across a chord-window join',()=>{
 const m=melodies[0],line=m.notes.slice(26),o={chordPcs:[7,11,2],startBeat:27,beatLength:1};
 assert.deepEqual(line.map(n=>[n.m,n.len]),[[71,1],[69,1.5],[67,.5],[67,2]]);
 assert.equal(context.analyse(line,1,o).kind,'passing');
 assert.ok(context.penalty(line,1,o)>-2.5);
 line[0]={...line[0],gap:.5};assert.equal(context.analyse(line,1,o).reason,'rest');
});
test('Upper and lower neighbors return by step to the same chord tone',()=>{
 for(const line of [notes([60,62,60]),notes([60,59,60])]){
  assert.equal(context.analyse(line,1,options).kind,'neighbor');assert.equal(context.penalty(line,1,options),0);
 }
});
test('A step in followed by a leap out does not receive passing-tone relief',()=>{
 const line=notes([60,62,67]);assert.equal(context.analyse(line,1,options).kind,'unconfirmed');
 assert.equal(context.penalty(line,1,options),-2.5);
});
test('A short weak leap in and semitone out is an approach, not a passing or neighbor tone',()=>{
 assert.equal(context.analyse(notes([60,65,64]),1,options).kind,'approach');
 assert.equal(context.penalty(notes([60,65,64]),1,options),-.5);
 const strong=notes([60,65,64]);strong[0].len=1;
 assert.equal(context.analyse(strong,1,options).kind,'unconfirmed');
});
test('Both anchors must belong to this chord, not merely move by step',()=>{
 assert.equal(context.analyse(notes([61,62,64]),1,options).kind,'unconfirmed');
 assert.equal(context.analyse(notes([60,62,63]),1,options).kind,'unconfirmed');
});
test('A rest on either side breaks the local resolution evidence',()=>{
 for(const at of [0,1]){const line=notes([60,62,64]);line[at].gap=.25;
  assert.equal(context.analyse(line,1,options).reason,'rest');assert.equal(context.penalty(line,1,options),-2.5);
 }
});
test('A rest after the resolution does not break a completed passing figure',()=>{
 const line=notes([60,62,64]);line[2].gap=2;assert.equal(context.analyse(line,1,options).kind,'passing');
});
test('Chromatic passing tones can connect two actual chord tones',()=>{
 const line=notes([60,61,62]);assert.equal(context.analyse(line,1,{chordPcs:[2,5,9,0]}).kind,'passing');
});
test('Accented and long passing tones remain candidates, with graduated support costs',()=>{
 const line=notes([60,62,64]),base=context.penalty(line,1,options);line[1].acc=2;
 assert.equal(context.analyse(line,1,options).kind,'passing');assert.ok(context.penalty(line,1,options)<base);
 delete line[1].acc;line[1].len=3;assert.equal(context.analyse(line,1,options).kind,'passing');
 assert.ok(context.penalty(line,1,options)<base);assert.ok(context.penalty(line,1,options)>-5);
});
test('Pickup timing and compound metre determine the metrical qualifier',()=>{
 const line=notes([60,62,64]);assert.equal(context.analyse(line,1,{...options,startBeat:.5}).accented,true);
 assert.equal(context.analyse(line,1,{...options,startBeat:1,beatLength:1.5}).accented,true);
});
test('Ties are not mistaken for fresh stepwise resolutions',()=>{
 for(const field of ['tie','conn']){const line=notes([60,62,64]);line[1][field]=field==='tie'?true:'tie';
  assert.equal(context.analyse(line,1,options).reason,'tie');
 }
});
test('Dead/percussive notes cannot become chord-tone anchors',()=>{
 const line=notes([60,62,64]);line[0].x={dead:true};assert.equal(context.analyse(line,1,options).reason,'anchors');
 line[0].x={perc:'slap'};assert.equal(context.analyse(line,1,options).reason,'anchors');
});
test('The rule transposes through all keys without song names or scale-degree rewrites',()=>{
 for(let shift=-12;shift<12;shift++){
  const line=notes([60+shift,62+shift,64+shift]);
  assert.equal(context.analyse(line,1,{...options,chordPcs:options.chordPcs.map(p=>p+shift)}).kind,'passing');
 }
});
test('Analysis and scoring leave every source event and extra field untouched',()=>{
 for(const m of melodies){const copy=JSON.parse(JSON.stringify(m)),before=JSON.stringify(copy);
  copy.notes.forEach((n,i)=>{context.analyse(copy.notes,i,options);context.penalty(copy.notes,i,options)});
  assert.equal(JSON.stringify(copy),before);
 }
});
test('Candidate cache keys track metre, placement, accents, ties, rests and written harmony voices',()=>{
 const segs=[{beat:0,beats:1.5,notes:notes([60,62,64])}],before=context.key(segs,1);
 const edits=[s=>s[0].beat=.5,s=>s[0].notes[1].acc=1,s=>s[0].notes[1].tie=true,
  s=>s[0].notes[1].gap=.5,s=>s[0].notes[1].x={perc:'slap'},s=>s[0].notes[1].with=[{m:55}]];
 edits.forEach(edit=>{const copy=JSON.parse(JSON.stringify(segs));edit(copy);assert.notEqual(context.key(copy,1),before)});
 assert.notEqual(context.key(segs,1.5),before);
 const copy=JSON.parse(JSON.stringify(segs));copy[0].notes[1].f=8;assert.equal(context.key(copy,1),before);
});
test('The built engine uses the contextual score and cache key after loading the helper',()=>{
 const html=fs.readFileSync('current.html','utf8'),before=html.indexOf('data-source="assets/melody-context.js"');
 assert.ok(before>=0&&before<html.indexOf('data-source="assets/legacy-6.js"'));
 assert.ok(html.includes('w+=f2.ok?f2.w*.4:hzNonChordPenalty(ch,seg,k)'));
 assert.ok(html.includes("+'|'+hzScoreContextKey(segs)"));
 const start=html.indexOf('<script data-source="assets/legacy-6.js">'),end=html.indexOf('</script>',start);
 assert.ok(!html.slice(start,end).includes('Math.abs(seg.notes[k].m-seg.notes[k-1].m)<=2?0:-2.5'));
});

test('Handy’s 1912 Memphis opening keeps F–C♯–D fixed over B♭',()=>{
 const m=require('./harm/fixtures/memphis-opening-figure.json'),before=JSON.stringify(m);
 const o={chordPcs:[10,2,5],startBeat:m.lead,beatLength:1};
 const role=context.analyse(m.notes,1,o);
 assert.deepEqual({kind:role.kind,onset:role.onset,resolveAt:role.resolveAt},
  {kind:'approach',onset:2.75,resolveAt:3});
 assert.equal(context.penalty(m.notes,1,o),-.5);
 assert.equal(JSON.stringify(m),before);
});

test('Directed approaches need the actual two chord anchors and a next-pulse resolution',()=>{
 const source=require('./harm/fixtures/memphis-opening-figure.json');
 const o={chordPcs:[10,2,5],startBeat:2,beatLength:1};
 const changes=[
  line=>line[0].m=76,line=>line[2].m=75,line=>line[2].m=86,
  line=>line[1].acc=2,line=>line[1].len=.75,line=>line[2].len=.125,
  line=>line[0].len=.5,line=>line[1].gap=.125,line=>line[0].gap=.125,
  line=>line[1].gap=-.125,line=>line[0].gap=-.125,
  line=>line[0].conn='tie',line=>line[1].tie=true,
  line=>line[2].ph=true,line=>line[0].x={dead:true},line=>line[2].x={perc:'slap'}
 ];
 for(const change of changes){const line=JSON.parse(JSON.stringify(source.notes));change(line);
  assert.notEqual(context.analyse(line,1,o).kind,'approach');
 }
 for(const beatLength of [0,-1,NaN,Infinity])
  assert.notEqual(context.analyse(source.notes,1,{...o,beatLength}).kind,'approach');
 assert.equal(context.analyse(source.notes,0,o).kind,'chord');
 assert.equal(context.analyse(source.notes.slice(0,2),1,o).reason,'edge');
});

test('Semitone approaches transpose without melody or style identifiers',()=>{
 const source=require('./harm/fixtures/memphis-opening-figure.json');
 for(let shift=-6;shift<6;shift++){
  const line=source.notes.slice(0,3).map(n=>({...n,m:n.m+shift}));
  const o={chordPcs:[10,2,5].map(p=>p+shift),startBeat:2,beatLength:1};
  assert.equal(context.analyse(line,1,o).kind,'approach');
  assert.equal(context.penalty(line,1,o),-.5);
 }
});

test('Compound-metre approach length and arrival use the actual pulse',()=>{
 const source=require('./harm/fixtures/memphis-opening-figure.json');
 const line=source.notes.slice(0,3).map(n=>({...n,len:n.len*1.5}));
 const o={chordPcs:[10,2,5],startBeat:3,beatLength:1.5};
 assert.equal(context.analyse(line,1,o).kind,'approach');
 assert.equal(context.analyse(line,1,o).resolveAt,4.5);
});
