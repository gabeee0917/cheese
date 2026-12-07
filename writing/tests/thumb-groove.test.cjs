const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../dist/assets/riff-model');
const V=require('../dist/assets/vault-development-model');
const P=require('../dist/assets/vault-placement-model');
const G=require('../dist/assets/vault-thumb-groove');

const note=(id,s,f,t,d,v=.7,x={})=>({id,s,f,t,d,v,x});
const slap=(id,t,v)=>note(id,0,0,t,.125,v,{thumbSlap:true,perc:true});
const mark=(id,t,text)=>({id,t,text,lane:'chord'});
const written={id:'example_written',name:'Backbeat brush study',bpm:96,ts:[4,4],tone:'clean',
 notes:[note('E',4,5,0,.75),note('G',5,3,1,.375,.81,{acc:2}),note('A',5,5,1.75,.25),note('B',5,7,2,.75),note('G2',5,3,3.5,.5),
 slap('thumb1',.875,.83),slap('thumb2',2.625,.45),slap('thumb3',3.125,.76)],
 marks:[mark('c',0,'Cmaj7/E'),mark('a',2.5,'Am7')],comments:[{id:'journal',t0:0,t1:2,text:'Test the pickup before the accent.',created:1}]};
const compound={id:'example_compound',name:'Rolling brush study',bpm:108,ts:[6,8],tone:'clean',
 notes:[note('D',4,3,0,.5),note('F',4,7,.5,.5),note('A',5,5,1,.25),note('B',5,7,1.5,.5,.8),note('A2',5,5,2.25,.5),
 note('G',5,3,3,.875,.68,{stac:true}),note('B2',5,7,4,.5),note('A3',5,5,4.5,.75),note('G2',5,3,5.5,.5)],
 marks:[mark('d',0,'D6/A'),mark('g',3,'Gmaj7/B')]};

const options={family:'texture',method:'thumb-groove',key:0,mode:'major',harmony:'markers',seed:41};
const generate=(c,changes={},scope={line:'top'})=>V.generate(V.source(c,scope),{...options,...changes});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} differs from ${b}`);
const slaps=c=>c.notes.filter(n=>n.x.thumbSlap);
const attacks=c=>c.notes.filter(n=>n.x.role==='inner');
const beats=rows=>rows.map(n=>n.t);
const copy=structuredClone;

test('Authored thumb hits cue four different finger movements at their original timing and strength',()=>{
 const old=copy(written),s=V.source(written),b=generate(written);
 assert.equal(b.ideas.length,4);
 assert.equal(new Set(b.ideas.map(r=>r.soundSignature)).size,4);
 assert.deepEqual(b.ideas.map(r=>r.thumbGroove.gesture),['brush','answer','split','brush-answer']);
 for(const r of b.ideas){
  const g=r.thumbGroove;
  assert.equal(g.origin,'written');assert.equal(g.groups.length,3);
  assert.deepEqual(g.groups.map(g=>g.beat),[.875,2.625,3.125]);
  assert.deepEqual(r.events,s.events);
  for(const part of [r.creation,r.originalCreation])assert.deepEqual(slaps(part).map(n=>[n.t,n.v,n.x]),slaps(s.creation).map(n=>[n.t,n.v,n.x]));
  assert.equal(r.delta.removed.length,0);
  assert.equal(r.delta.added.length,attacks(r.creation).length);
  assert.ok(r.audible.events.every(e=>e.midi!==40));
  for(const group of g.groups){
   const notes=r.texture.events.filter(e=>e.cueBeat===group.beat),srcHit=slaps(s.creation).find(n=>n.t===group.beat);
   assert.equal(notes.length,g.gesture==='brush-answer'?3:2);
   for(const n of notes){
    assert.equal(M.TUNING[n.string]+n.fret,n.midi);assert.ok(n.string>0);
    const chord=r.progression.find(c=>c.beat<=n.beat&&c.beat+c.duration>n.beat);
    assert.ok(chord.pcs.includes(M.mod(n.midi)));assert.ok(n.beat+n.duration<=chord.beat+chord.duration+1e-7);
    near(n.velocity,srcHit.v*(n.vault.x.strum ? .82 : .75));
   }
   const first=notes.filter(n=>n.beat===group.beat);
   if(g.gesture.startsWith('brush')){
    assert.equal(first.length,2);assert.ok(first.every(n=>n.vault.x.strum==='brushDown'));assert.equal(first[1].string,first[0].string+1);
    assert.ok(!first[0].fret||!first[1].fret||Math.abs(first[0].fret-first[1].fret)<=3);
   }
   if(g.gesture==='answer')assert.ok(notes.every(n=>n.beat>group.beat&&n.beat===notes[0].beat&&!n.vault.x.strum));
   if(g.gesture==='split'){assert.equal(first.length,1);assert.ok(notes[1].beat>notes[0].beat);assert.equal(notes[1].string,notes[0].string+1);}
  }
 }
 assert.deepEqual(written,old);
});

test('Pulse and response use the source meter, absolute selection position, rests, chosen chords and dynamics',()=>{
 const b=generate(compound);assert.equal(b.ideas.length,4);
 assert.deepEqual(G.meter([6,8]),{bar:3,pulse:1.5,pulses:2,compound:true});
 assert.deepEqual(beatTrack(b),[1.5,4.5]);
 assert.deepEqual(beatTrack(generate(compound,{thumbPulse:'every'})),[0,1.5,3,4.5]);
 assert.deepEqual(beatTrack(generate(compound,{thumbPulse:'downbeat'})),[0,3]);
 function beatTrack(batch){return beats(slaps(batch.ideas[0].creation));}
 const selection=generate(compound,{}, {ids:['B2','A3','G2']}).ideas[0];
 near(selection.sourceSketch.offset,4);assert.deepEqual(beats(slaps(selection.creation)),[.5]);
 for(const r of b.ideas){assert.equal(slaps(r.originalCreation).length,0);assert.equal(slaps(r.creation).length,2);}
 const rhythm=feel=>generate(written,{thumbFeel:feel}).ideas.find(r=>r.thumbGroove.gesture==='answer').thumbGroove.groups[0];
 near(rhythm('release').reply,1.375);near(rhythm('even').reply,1.75);near(rhythm('lilt').reply,.875+1.75*2/3);
 const roots=generate(written,{thumbColour:'root'}).ideas[0],guides=generate(written,{thumbColour:'guide'}).ideas[0];
 assert.notDeepEqual(roots.texture.events.map(n=>n.midi),guides.texture.events.map(n=>n.midi));
 const bright=generate(compound,{thumbColour:'colour'}).ideas[0];
 assert.ok(bright.texture.events.some(n=>n.beat===1.5&&M.mod(n.midi-2)===9),'D6 supplies its sixth');
 const strong=generate(written,{thumbCues:'strong'}).ideas[0];
 assert.equal(strong.thumbGroove.groups.length,1);assert.equal(strong.thumbGroove.groups[0].beat,.875);
 assert.equal(slaps(V.auditions(strong).groove).length,3);
});

test('Ringing bass, existing brushes, harmonic breaks and crowded strings constrain the added part',()=>{
 const c=copy(compound);c.notes.push(note('bass',0,0,0,.5,.7,{lr:true}),note('damp',0,2,2,.25));
 const ids=compound.notes.map(n=>n.id);
 const r=generate(c,{}, {ids}).ideas[0];assert.deepEqual(beats(slaps(r.creation)),[4.5]);assert.equal(r.thumbGroove.blocked,1);
 assert.deepEqual(beats(slaps(P.place(r.sourceSketch,r).creation)),[4.5]);
 const blocked=copy(compound);blocked.notes.push(note('pedal',0,0,0,6,.7,{lr:true}));
 const silent=generate(blocked,{}, {ids});assert.equal(silent.ideas.length,0);assert.match(silent.notice,/sixth string/);
 const chordBreak=copy(written);chordBreak.marks.push(mark('open',2.5,'N.C.'));
 chordBreak.marks=chordBreak.marks.filter(m=>m.id!=='a');chordBreak.marks.push(mark('back',3,'Am7'));
 for(const idea of generate(chordBreak).ideas){
  assert.equal(slaps(idea.creation).length,3);
  assert.ok(idea.texture.events.every(n=>n.beat>=3||n.beat+n.duration<=2.5));
 }
 const crowded=copy(written);
 for(let s=1;s<=5;s++)crowded.notes.push(note('held'+s,s,3,0,4));
 const ctx={ids:written.notes.filter(n=>!n.x.thumbSlap).map(n=>n.id)};
 const busy=generate(crowded,{},ctx);
 assert.equal(busy.ideas.length,0);assert.match(busy.notice,/neighbouring strings/);
 const brush=copy(written);brush.notes.push(note('brush1',1,3,.875,.1,.7,{strum:'brushDown'}),note('brush2',2,2,.875,.1,.7,{strum:'brushDown'}));
 const arranged=generate(brush,{},ctx).ideas.find(r=>r.thumbGroove.gesture==='brush');
 assert.ok(arranged);assert.ok(arranged.thumbGroove.groups.every(g=>g.beat!==.875));
 assert.ok(arranged.creation.notes.every(n=>!n.x.strum||n.t!==.875));
});

test('Solo, thumb-and-strings and local context previews carry real gestures and never retrigger a previous slap',()=>{
 for(const c of [written,compound]){
  const r=generate(c).ideas[3],a=V.auditions(r),g=r.thumbGroove.groups[1],one=V.thumbAudition(r,1);
  assert.ok(a.alone.notes.every(n=>n.x.role==='inner'));
  assert.ok(a.alone.notes.some(n=>n.x.strum==='brushDown'));
  assert.ok(a.groove.notes.every(n=>n.x.role==='inner'||n.x.thumbSlap));
  assert.equal(slaps(a.groove).length,slaps(r.creation).length);
  assert.ok(a.context.notes.some(n=>n.x.role==='melody'));
  assert.equal(slaps(one.groove).length,1);near(slaps(one.groove)[0].t,0);
  near(one.grooveLength,g.end-g.beat);
  assert.equal(one.alone.notes.length,3);
  assert.deepEqual(a.full,r.creation);
 }
 const c=V.sanitize(written);c.notes.find(n=>n.x.thumbSlap).d=2;
 assert.equal(slaps(V.thumbClip(c,1,2)).length,0);
});

test('Saving and reusing a legacy or new groove preserves every source hit, ID, comment and independent chord layer',()=>{
 for(const c0 of [written,compound]){
  const c=copy(c0),route=V.source(c).markerHarmony.chords;
  c.lab={key:0,mode:'major',progression:route.map(q=>({...q,author:'fixture'}))};
  c.marks[0].text=c0===written?'C6/E':'Dadd9/A';
  c.marks.push({id:'label',t:0,lane:'lyric',text:'Disposable annotation'});
  c.notes.push(note('oldPerc',0,0,.05,.08,.6,{perc:true}));
  const source=V.source(c,{line:'top'}),before=copy(source.creation),input=copy(c);
  for(const harmony of ['markers','chosen']){
   const r=V.generate(source,{...options,harmony}).ideas[0],plan=P.place(source,r),full=plan.creation;
   for(const n of source.creation.notes)assert.deepEqual(full.notes.find(p=>p.id===n.id),n);
   assert.deepEqual(full.lab.progression,before.lab.progression);assert.deepEqual(full.marks,before.marks);assert.deepEqual(full.comments,before.comments);
   assert.equal(new Set(full.notes.map(n=>n.id)).size,full.notes.length);
   assert.equal(slaps(full).length,r.thumbGroove.slaps.length);
   assert.equal(full.notes.length,before.notes.length+attacks(r.creation).length+(c0===compound?2:0));
   const reopened=V.sanitize(JSON.parse(JSON.stringify(r.creation)));assert.equal(reopened.lab.recipe.kind,'thumb-groove');
   const next=generate(reopened,{harmony:'chosen',thumbFeel:'lilt'});
   assert.ok(next.ideas.length,next.notice);
   assert.deepEqual(beats(slaps(next.ideas[0].creation)),beats(slaps(reopened)));
   assert.ok(P.auditions(plan).developed.notes.some(n=>n.x.thumbSlap));
  }
  assert.deepEqual(c,input);assert.deepEqual(source.creation,before);
 }
});

