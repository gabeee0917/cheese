const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../dist/assets/riff-model');
const V=require('../dist/assets/vault-development-model');
const P=require('../dist/assets/vault-placement-model');

const mk=(id,name,rows,marks)=>({id,name,bpm:96,tone:'clean',ts:[4,4],
 notes:rows.map(([t,d,s,f,v,x={}],i)=>({id:'played'+i,t,d,s,f,v,x})),
 marks:marks.map(([t,text],i)=>({id:'written'+i,lane:'chord',t,text})),
 comments:[{id:'journal',t0:0,t1:1,text:'Disposable phrasing check',created:1}]});
const clipped=mk('study_clipped_return','Clipped return study',
 [[0,.5,5,7,.67],[.5,1.5,4,5,.83,{stac:1,acc:2}],[2,1,5,3,.76],[3.5,.5,5,0,.62]],[[0,'Am7/E'],[2,'Cmaj7/E']]);
const ringing=mk('study_ringing_return','Ringing return study',
 [[0,.625,4,5,.63],[.75,.25,4,7,.68],[1,.5,5,3,.71,{lr:1}],[2.5,.5,5,0,.5],[3.75,.75,5,5,.8]],[[0,'Cmaj7/E'],[3.75,'Fmaj7/A']]);


const base={family:'counter',method:'gaps',replyEnding:'meet',key:0,mode:'major',harmony:'markers',entry:.25,seed:41};
const generate=(c,changes={},scope={})=>V.generate(V.source(c,scope),{...base,...changes});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} differs from ${b}`);
const midi=(c,n)=>c.tuning[n.s]+c.capo+n.f;
const copy=structuredClone;

test('Replies use the actual release, even when another string rings across a written rest',()=>{
 for(const [c,expected] of [[clipped,[[1.175,2],[3,3.5]]],[ringing,[[.625,.75],[3,3.75]]]]){
  const s=V.source(c),{gaps}=M.replySpaces(s.events,c.bpm);
  assert.equal(gaps.length,expected.length);
  gaps.forEach((g,i)=>{near(g.start,expected[i][0]);near(g.end,expected[i][1]);});
  const free=generate(c,{replyEnding:'leave'}).ideas;
  assert.equal(free.length,4);
  for(const r of free)for(const e of r.dialogue.events)
   assert.ok(gaps.some(g=>e.beat>=g.start-1e-7&&e.beat+e.duration<=g.end+1e-7));
  if(c===clipped)assert.ok(free.some(r=>r.dialogue.events.some(e=>e.beat<2)));
 }
 const e=(beat,duration,x={})=>({beat,duration,string:4,vault:{x}});
 near(M.replyGates([e(0,2,{pm:true})],2,120)[0].duration,.48);
 near(M.replyGates([e(0,1,{lr:true}),e(10,.5)],12,150)[0].duration,10);
 near(M.replyGates([e(0,1,{lr:true})],12,150)[0].duration,9);
 near(M.replyGates([e(0,2,{leg:true,stac:true}),e(1.5,1)],3,96)[0].duration,1.5);
});
test('The same setting yields a different four-way harmonic comparison on each legacy riff',()=>{
 for(const [c,entry,returnAt,lead,targets] of [[clipped,1.325,2,67,[64,59]],[ringing,3.25,3.75,69,[65,60]]]){
  const before=copy(c),s=V.source(c),batch=generate(c);
  assert.equal(batch.ideas.length,4);
  assert.equal(new Set(batch.ideas.map(r=>r.soundSignature)).size,4);
  assert.deepEqual([...new Set(batch.ideas.map(r=>r.meeting.landingMidi))],targets);
  for(const r of batch.ideas){
   assert.deepEqual(r.events,s.events);
   assert.equal(r.delta.removed.length,0);
   assert.equal(r.delta.added.length,2);
   const [pickup,landing]=r.dialogue.events,m=r.meeting,a=V.auditions(r);
   near(m.entry,entry);near(m.arrival,returnAt);assert.equal(m.leadMidi,lead);
   assert.ok([1,2].includes(Math.abs(pickup.midi-landing.midi)));
   assert.ok(r.progression.find(ch=>ch.beat<=returnAt&&ch.beat+ch.duration>returnAt).pcs.includes(M.mod(landing.midi)));
   assert.ok([3,4,8,9].includes(lead-landing.midi));
   const melody=s.events.find(e=>e.beat===returnAt);
   assert.notEqual(landing.string,melody.string);
   assert.ok(!landing.fret||!melody.fret||Math.abs(landing.fret-melody.fret)<=3);
   assert.deepEqual(a.alone.notes.map(n=>midi(a.alone,n)),[pickup.midi,landing.midi]);
   assert.deepEqual(a.meeting.notes.map(n=>midi(a.meeting,n)).sort((a,b)=>a-b),[landing.midi,lead]);
   assert.ok(a.meeting.notes.every(n=>n.t===0));
   near(a.meetingLength,m.end-returnAt);
   assert.ok(a.context.notes.filter(n=>n.x.role==='melody').length>=2);
   assert.ok(a.original.notes.every(n=>n.x.role==='melody'));
   assert.equal(a.full.notes.length,c.notes.length+2);
   for(const e of r.dialogue.events)assert.equal(M.TUNING[e.string]+e.fret,e.midi);
  }
  assert.deepEqual(c,before);
 }
});
test('Choose an exact return, an offset selection, a pickup rhythm, or the upper voice',()=>{
 const release=generate(clipped,{returnAt:'3.5',pickupTiming:'release'}).ideas[0];
 near(release.meeting.entry,3);near(release.meeting.arrival,3.5);
 const late=generate(clipped,{returnAt:'3.5',pickupTiming:'late'}).ideas[0];near(late.meeting.entry,3.375);
 const sel=generate(clipped,{returnAt:'1.5'},{ids:['played1','played2','played3'],line:'top'}).ideas[0];
 near(sel.sourceSketch.offset+sel.meeting.arrival,2);
 const upper=copy(clipped);upper.notes[2].s=2;upper.notes[2].f=5;
 const up=generate(upper,{register:'above',harmony:'none'}).ideas;
 assert.ok(up.length>=2);
 for(const r of up)assert.ok(r.meeting.landingMidi>r.meeting.leadMidi);
 const s=V.source(clipped),fit={strings:'single',string:4,noOpen:true,minFret:2,maxFret:8};
 let b=M.countermelodyIdeas(s.events,s.markerHarmony.chords,{...base,bpm:96,fingering:fit});
 assert.ok(b.ideas.length);assert.ok(b.ideas.every(r=>r.dialogue.events.every(e=>e.string===4&&e.fret>=2&&e.fret<=8)));
 b=M.countermelodyIdeas(s.events,s.markerHarmony.chords,{...base,bpm:96,fingering:{strings:'single',string:5}});
 assert.equal(b.ideas.length,0);assert.match(b.notice,/free guitar strings/);
 const silence=copy(clipped);silence.marks[1].text='N.C.';
 assert.match(generate(silence).notice,/break/);
 assert.equal(generate(clipped,{returnAt:'99'}).ideas.length,0);
 assert.equal(generate(clipped,{harmony:'none'}).ideas.length,4);
 const noRests=copy(clipped);noRests.notes=noRests.notes.slice(0,2);noRests.notes[1].x={};
 assert.match(generate(noRests).notice,/internal rest/);
});
test('Full-riff and phrase copies can be saved and developed without rewriting independent harmony or prior material',()=>{
 const c=copy(clipped),sec=V.source(c).markerHarmony.chords;
 c.lab={key:0,mode:'major',progression:sec.map((ch,i)=>({...copy(ch),caption:'Authored '+i}))};
 c.marks[0].text='Cadd9';
 c.notes.push({id:'drum',s:0,f:0,t:0,d:.125,v:.55,x:{perc:true}});
 const input=copy(c),s=V.source(c),original=s.creation;
 for(const harmony of ['chosen','markers','none']){
  const take=generate(c,{harmony}).ideas[0],full=P.place(s,take).creation;
  assert.deepEqual(full.lab.progression,original.lab.progression);
  assert.deepEqual(full.marks,original.marks);assert.deepEqual(full.comments,original.comments);
  for(const n of original.notes)assert.deepEqual(full.notes.find(a=>a.id===n.id),n);
  assert.equal(full.notes.length,original.notes.length+2);
  const reopened=V.sanitize(JSON.parse(JSON.stringify(take.creation)));
  assert.equal(reopened.lab.recipe.replyEnding,'meet');
  const notes=reopened.notes.filter(n=>n.x.role==='countermelody');
  assert.equal(notes.length,2);
  const chosen=V.source(reopened,{ids:notes.map(n=>n.id)});
  assert.equal(chosen.events.length,2);
  const further=V.generate(chosen,{family:'answer',method:'pace',gap:.5,key:0,mode:'major',harmony:'none'});
  assert.ok(further.ideas.length,further.notice);
 }
 assert.deepEqual(c,input);
});

