const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../dist/assets/riff-model.js'),V=require('../dist/assets/vault-development-model.js'),P=require('../dist/assets/vault-placement-model.js');
const note=(id,s,f,t,d,v=.7,x={})=>({id,s,f,t,d,v,x});
const dyad={id:'fret_route_dyad',name:'Pickup into a dyad study',bpm:96,ts:[4,4],tone:'clean',notes:[
 note('a',3,2,0,.25,.56),note('b',3,5,.5,.75,.87,{acc:1}),note('c',4,1,1.25,.25,.58),note('d',2,3,2,1,.66),note('e',4,3,2,1,.82)],
 marks:[{id:'m1',lane:'chord',t:0,text:'Dm7'},{id:'m2',lane:'chord',t:3.5,text:'G7/B'}],comments:[{id:'memo',t0:1,t1:2,text:'Keep the dyad',created:1}]};
const descent={id:'fret_route_descent',name:'High falling line study',bpm:108,ts:[6,8],tone:'clean',notes:[
 note('h',5,12,0,.75,.82),note('i',5,10,.75,.375,.55,{stac:true}),note('j',5,8,1.125,.875,.91,{acc:2}),note('k',5,7,2.25,.75,.67)],
 marks:[{id:'m1',lane:'chord',t:0,text:'Em7'},{id:'m2',lane:'chord',t:3,text:'N.C.'}]};

const opts={family:'landing',destination:'fret',key:0,mode:'major',attacks:6,approach:'scale',harmony:'markers',gap:.5,fretString:4,fretNumber:8,seed:41};
const run=(c,more={},scope={})=>V.generate(V.source(c,{keepPositions:true,...scope}),{...opts,...more});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' differs from '+b);
const pitch=(c,n)=>c.tuning[n.s]+c.capo+n.f;
const sounding=(c,at)=>c.find(ch=>ch.beat<=at+1e-7&&ch.beat+ch.duration>at+1e-7);

test('Four musical routes reach the same physical fret from contrasting legacy riffs',()=>{
 for(const c of [dyad,descent]){
  const before=structuredClone(c),batch=run(c),s=batch.source;
  assert.equal(batch.ideas.length,4);assert.equal(new Set(batch.ideas.map(r=>r.connection.profile)).size,4);
  for(const r of batch.ideas){
   assert.deepEqual(r.events.slice(0,s.events.length),s.events);
   assert.deepEqual(r.connection.position,{string:4,fret:8,midi:67});assert.equal(r.creation.lab.recipe.kind,'fret-landing');
   for(const e of r.connection.events)assert.equal(r.creation.tuning[e.string]+r.creation.capo+e.fret,e.midi);
   const a=V.auditions(r),last=a.alone.notes.at(-1);
   assert.deepEqual([last.s,last.f,pitch(a.alone,last)],[4,8,67]);
   assert.equal(a.alone.notes[0].t,0);assert.equal(a.alone.notes.length,6);assert.equal(a.ending.notes.length,2);
   assert.deepEqual(a.ending.notes.map(n=>[n.s,n.f,n.x]),a.alone.notes.slice(-2).map(n=>[n.s,n.f,n.x]));
   assert.ok(a.context.notes.length>6);assert.ok(a.contextLength>a.aloneLength);assert.ok(a.start>=s.length-1.5);
  }
  const history=batch.ideas.map(r=>({engine:r.engineSignature,sound:r.soundSignature}));
  const more=V.generate(s,{...opts,seed:42},history);
  assert.ok(more.ideas.length>0);assert.equal(new Set([...batch.ideas,...more.ideas].map(r=>r.soundSignature)).size,4+more.ideas.length);
  assert.deepEqual(c,before);
 }
});

test('Onset spacing, gates, accents and rests follow the melodic attacks of the source',()=>{
 const a=run(dyad).ideas[0],b=run(descent).ideas[0];
 for(const [r,expected] of [[a,[0,.5,1.25,2,2.5,3.25]],[b,[0,.75,1.125,2.25,3,3.375]]]){
  const notes=V.auditions(r).alone.notes;notes.forEach((n,i)=>near(n.t,expected[i]));
 }
 const line=V.auditions(a).alone.notes;
 near(line[0].d,.25);near(line[1].v,.87);assert.equal(line[1].x.acc,1);
 const falling=V.auditions(b).alone.notes;
 near(falling[1].d,.375*.45);assert.ok(!falling[1].x.stac,'Do not clip the borrowed release twice');
 assert.equal(falling[2].x.acc,2);near(falling[2].v,.91);
 const top=run(dyad,{},{line:'top'}).ideas;
 assert.deepEqual(top.map(r=>r.connection.events.map(e=>[e.midi,e.beat])),run(dyad).ideas.map(r=>r.connection.events.map(e=>[e.midi,e.beat])));
 const chord={...dyad,notes:dyad.notes.slice(-2).map(n=>({...n,t:0}))};
 const single=run(chord).ideas.find(r=>r.connection.profile===2);assert.match(single.connection.phrasing,/held attack/);
 assert.match(single.title,/starting note/);near(single.connection.events[1].beat-single.connection.start,.5);
 assert.deepEqual(V.auditions(single).original.notes.map(n=>n.s),[2,4]);
});

test('Real hammer-ons and pull-offs link only contiguous, close, same-string attacks',()=>{
 for(const c of [dyad,descent]){
  const b=run(c);assert.ok(b.ideas.some(r=>r.connection.links>0));
  for(const r of b.ideas){
   const rows=V.auditions(r).alone.notes;
   for(const [i,n] of rows.entries())if(n.x.leg){
    const next=rows[i+1];assert.ok(next);assert.equal(next.s,n.s);near(next.t,n.t+n.d);
    assert.ok(Math.abs(n.f-next.f)>0&&Math.abs(n.f-next.f)<=3);assert.ok(!next.x.acc&&!next.x.ghost);
   }
   assert.equal(rows.filter(n=>n.x.leg).length,r.connection.links);
  }
  for(const r of run(c,{fretTouch:'picked',approach:'above'}).ideas){
   const a=V.auditions(r);assert.equal(r.connection.links,0);assert.ok(a.alone.notes.every(n=>!n.x.leg));
   assert.deepEqual(a.ending.notes.map(n=>pitch(a.ending,n)),[68,67]);
  }
 }
});

test('A physical target follows the source tuning and capo through previews, placement and a later generation',()=>{
 const c={...structuredClone(descent),tuning:[38,43,50,55,58,62],tuningName:'Custom',capo:2},s=V.source(c,{keepPositions:true});
 const ref=V.landingReference(s,opts);assert.equal(pitch(ref.creation,ref.creation.notes[0]),68);
 const batch=V.generate(s,opts);assert.equal(batch.ideas.length,4);
 for(const r of batch.ideas){
  const a=V.auditions(r),full=P.place(s,r).creation;
  for(const clip of [a.alone,a.ending,a.context,a.full,full]){
   const last=clip.notes.at(-1);assert.deepEqual([last.s,last.f,pitch(clip,last),clip.capo],[4,8,68,2]);
  }
  for(const n of s.creation.notes)assert.deepEqual(n,full.notes.find(o=>o.id===n.id));
  const reloaded=V.sanitize(JSON.parse(JSON.stringify(full)));
  assert.equal(reloaded.lab.recipe.position.fret,8);assert.ok(run(reloaded,{fretNumber:10}).ideas.length);
 }
});

test('Full copies retain separate harmony, comments and percussion, including changes after the selected notes',()=>{
 const c=structuredClone(dyad);
 c.lab={progression:[{r:0,q:'maj',pcs:[0,4,7],beat:0,duration:10,author:'fixture'}]};
 c.notes.push(note('unpitched',0,0,.1,.125,.65,{thumbSlap:true,perc:true}));
 const s=V.source(c,{ids:['b','c','d','e'],keepPositions:true}),original=structuredClone(s.creation);
 for(const harmony of ['chosen','markers','none']){
  const r=V.generate(s,{...opts,harmony}).ideas[0],full=P.place(s,r).creation;
  for(const n of original.notes)assert.deepEqual(full.notes.find(o=>o.id===n.id),n);
  assert.deepEqual(full.comments,original.comments);assert.deepEqual(full.lab.progression,original.lab.progression);
  assert.deepEqual(full.marks.filter(m=>m.lane==='chord'),original.marks);
  const arrived=r.connection.destination.beat,ch=sounding(r.progression||[],arrived);
  if(harmony==='markers'){assert.equal(ch.r,7);assert.equal(ch.bass,11);near(r.progression[1].beat+s.offset,3.5);}
  if(harmony==='chosen')assert.equal(ch.r,0);
  if(harmony==='none')assert.equal(ch,undefined);
 }
 const nc=run(descent).ideas[0];assert.equal(sounding(nc.progression,nc.connection.destination.beat),undefined);
 assert.deepEqual(s.creation,original);
 const busy=structuredClone(c);busy.notes.push(note('later',4,8,3.75,.25));
 const source=V.source(busy,{ids:dyad.notes.map(n=>n.id),keepPositions:true}),r=V.generate(source,opts).ideas[0];
 assert.throws(()=>P.place(source,r),/later notes/);
});

test('Range limits never substitute a target. Degree-based routes retain calculated tab for new notes.',()=>{
 const s=V.source(dyad);assert.throws(()=>V.landingPosition(s,{fretString:6,fretNumber:1}),/string/);
 assert.throws(()=>V.landingPosition(s,{fretString:4,fretNumber:25}),/fret/);
 for(const [str,f,p] of [[5,0,64],[5,24,88],[0,0,40],[4,8,67],[3,12,67]]){
  const r=V.landingReference(s,{fretString:str,fretNumber:f});assert.equal(pitch(r.creation,r.creation.notes[0]),p);
 }
 const degree=V.generate(s,{family:'landing',target:7,attacks:6,gap:.5,approach:'scale',groove:'straight',harmony:'none',seed:41});
 for(const r of degree.ideas){
  const clean=M.finger(r.events),size=s.events.length,added=r.events.slice(size);
  assert.deepEqual(added.map(n=>[n.string,n.fret]),clean.slice(size).map(n=>[n.string,n.fret]));
  assert.deepEqual(V.auditions(r).alone.notes.map(n=>[n.s,n.f]),added.map(n=>[n.string,n.fret]));
  assert.deepEqual(r.events.slice(0,size),s.events);
 }
 const low={...dyad,notes:[note('open',0,0,0,1)]};
 const impossible=run(low,{fretString:0,fretNumber:0,approach:'chromatic',attacks:2});
 assert.equal(impossible.ideas.length,0);assert.ok(impossible.notice);
});

test('A slow sustain gets a fresh pick and every slurred group fits four consecutive frets',()=>{
 const study={name:'Sustained turnaround',ts:[4,4],tone:'clean',
  notes:[3,5,6,8].map((f,i)=>note('turn'+i,4,f,i*1.5,1.5,.68))};
 for(const bpm of [24,54,108,192]){
  const batch=run({...study,bpm},{harmony:'none'});
  assert.equal(batch.ideas.length,4);
  for(const r of batch.ideas){
   const lick=V.auditions(r).alone.notes;
   let pickBeat=0,stops=[];
   for(const [i,n] of lick.entries()){
    if(!lick[i-1]?.x.leg){pickBeat=n.t;stops=[];}
    else assert.ok((n.t-pickBeat)*60/bpm<=1.2+1e-7);
    if(n.f)stops.push(n.f);
    if(stops.length)assert.ok(Math.max(...stops)-Math.min(...stops)<=3);
   }
  }
  if(bpm===24)assert.ok(batch.ideas.every(r=>r.connection.links===0));
  if(bpm===192)assert.ok(batch.ideas.some(r=>r.connection.links>0));
 }
});

test('A two-sided approach uses its spare attacks for a turn while preserving the enclosure',()=>{
 for(const c of [dyad,descent]){
  const source=V.source(c,{keepPositions:true});
  for(const approach of ['scale','above','chromatic']){
   const history=[];
   for(let seed=4;seed<7;seed++){
    const batch=V.generate(source,{...opts,approach,seed},history);
    if(seed===4)assert.ok(batch.ideas.some(r=>r.connection.profile===1));
    for(const r of batch.ideas){
     history.push({engine:r.engineSignature,sound:r.soundSignature});
     if(r.connection.profile!==1)continue;
     const p=r.connection.events.map(e=>e.midi);
     assert.ok(p.every((v,i)=>!i||v!==p[i-1]));
     const [far,near,target]=p.slice(-3);
     assert.ok((far-target)*(near-target)<0,'Use both sides of the target');
     assert.equal(target,67);
    }
   }
  }
 }
});
