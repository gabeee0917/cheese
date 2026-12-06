const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../dist/assets/riff-model.js');
const V = require('../dist/assets/vault-development-model.js');
const P = require('../dist/assets/vault-placement-model.js');

const route = [
 {r:0,q:'maj7',pcs:[0,4,7,11],beat:0,duration:2.5},
 {r:9,q:'m7',pcs:[9,0,4,7],bass:4,beat:2.5,duration:2.5}
];
function study(rows) {
 return {id:'old_study',name:'Practice example',bpm:96,lab:{progression:structuredClone(route)},
  notes:rows.map(([t,d,f,v,x],i)=>({id:'n'+i,s:5,f,t,d,v,x:x||{}}))};
}
const pickup = study([[.25,.25,0,.58],[.875,.18,3,.8,{acc:2}],[1.5,.25,5,.3,{ghost:true}],
 [2.25,.4,7,.77,{acc:1}],[3.5,.3,3,.75],[4.25,.75,0,.45]]);
const descent = study([[0,1.125,8,.82,{acc:1}],[1.125,.625,7,.6],[1.75,.875,5,.75],
 [2.875,.5,3,.4],[3.375,.75,1,.9,{acc:2}],[4.5,.5,0,.42]]);
const options = {family:'texture',method:'pulse',groove:'straight',harmony:'chosen',density:'balanced',seed:71};
const build = (c,timing,extra={})=>V.generate(V.source(c),{...options,pulseTiming:timing,...extra});
const near = (a,b)=>Math.abs(a-b)<1e-7;
const cues = r=>V.pulseHits(r).map(h=>Number(h[0].cueBeat.toFixed(6)));

test('the old groove remains available and the new comping follows different source attacks and releases',()=>{
 for (const [riff,withBeats,restBeats] of [[pickup,[.875,2.25,3.5],[1.055,2.65,3.8]],[descent,[0,1.75,3.375],[4.125]]]) {
  const old=build(riff,'grid').ideas[0];
  assert.deepEqual([...new Set(old.texture.events.map(n=>n.beat))],[0,1,2,3,4]);
  for (const [timing,expected] of [['with',withBeats],['after',restBeats]]) {
   const original=structuredClone(riff),batch=build(riff,timing);
   assert.equal(batch.ideas.length,4,batch.notice);
   assert.equal(new Set(batch.ideas.map(r=>r.texture.pulseGesture)).size,4);
   assert.deepEqual(cues(batch.ideas[0]),expected);
   for (const r of batch.ideas) {
    assert.deepEqual(r.events,V.source(riff).events);
    assert.deepEqual(r.progression,route);
    assert.deepEqual(r.creation.lab.recipe.pulseTiming,timing);
    assert.equal(r.creation.lab.sourceId,riff.id);
    for(const group of V.pulseHits(r)){
     const base=group.find(n=>n.role==='bass'),high=group.filter(n=>n.role==='inner');
     assert.ok(high.length && high.every(n=>n.midi>base.midi));
     const chord=route.find(c=>base.cueBeat>=c.beat && base.cueBeat<c.beat+c.duration);
     assert.equal(base.midi%12,chord.bass??chord.r);
     const src=riff.notes.find(n=>near(n.t,base.sourceBeat));
     assert.ok(near(base.velocity,Math.min(.82,Math.max(.05,src.v*(src.x.acc===2?1.6:src.x.acc?1.32:1)*(src.x.ghost?.35:1)*.53))));
     for(const n of group){
      assert.ok(n.beat+n.duration<=chord.beat+chord.duration+1e-7);
      assert.equal(M.TUNING[n.string]+n.fret,n.midi);
      if(timing==='after')assert.ok(riff.notes.every(s=>s.t+s.d<=n.beat+1e-7||s.t>=n.beat+n.duration-1e-7));
     }
    }
   }
   assert.deepEqual(riff,original);
  }
 }
});

test('player can compare different attacks and hear a single split hit with or without its lead',()=>{
 const {ideas}=build(pickup,'with');
 const [short,long,lowFirst,highFirst]=ideas.map(r=>V.pulseHits(r)[0]);
 assert.ok(long[0].duration>short[0].duration);
 assert.ok(lowFirst.find(n=>n.role==='bass').beat<lowFirst.find(n=>n.role==='inner').beat);
 assert.ok(highFirst.find(n=>n.role==='inner').beat<highFirst.find(n=>n.role==='bass').beat);
 for(const r of ideas){
  const selected=V.pulseHits(r)[1],a=V.pulseAudition(r,1),full=V.auditions(r);
  assert.deepEqual(a.alone.notes.map(n=>n.t).sort(),selected.map(n=>n.beat-selected[0].cueBeat).sort());
  assert.ok(a.alone.notes.every(n=>n.x.role!=='melody'));
  assert.ok(a.context.notes.some(n=>n.x.role==='melody'));
  assert.ok(a.contextLength<r.sourceSketch.length);
  assert.ok(full.alone.notes.every(n=>n.x.role!=='melody'));
  assert.ok(full.original.notes.every(n=>n.x.role==='melody'));
  assert.throws(()=>V.pulseAudition(r,99));
 }
 const history=ideas.map(r=>({engine:r.engineSignature,sound:r.soundSignature}));
 const next=V.generate(V.source(pickup),{...options,pulseTiming:'with',seed:72},history);
 assert.ok(next.ideas.length);
 assert.ok(next.ideas.every(r=>!history.some(h=>h.sound===r.soundSignature)));
});

test('density, marked accents, ghost dynamics, and other strings ringing affect actual cue choice',()=>{
 const even=study([[0,.25,3,.7],[.625,.25,3,.7],[1.25,.25,3,.7],[2,.25,3,.7]]);
 assert.deepEqual(cues(build(even,'with',{density:'sparse'}).ideas[0]),[0]);
 even.notes[0].x.ghost=true;even.notes[2].x.acc=2;
 assert.deepEqual(cues(build(even,'with',{density:'sparse'}).ideas[0]),[1.25]);
 const all=build(even,'with',{density:'flowing'}).ideas[0];
 assert.deepEqual(cues(all),[0,.625,1.25,2]);
 const hits=V.pulseHits(all);assert.ok(hits[0][0].velocity<hits[2][0].velocity/3);
 const tied=study([[0,1,3,.7],[1,1,5,.8],[2,1,3,.7]]);
 assert.match(build(tied,'after').notice,/No written rest/);
 even.notes.push({id:'ring',s:4,f:0,t:0,d:.25,v:.4,x:{lr:true}});
 assert.match(build(even,'after').notice,/No written rest/);
 const poly=build(even,'with').ideas[0];assert.ok(poly.texture.events.every(n=>n.string!==4));
 assert.ok(build(even,'with',{entry:2}).ideas.every(r=>r.texture.events.every(n=>n.beat>=2)));
});

test('older collection, range limits, selected notes and full-riff placements retain source material',()=>{
 const legacy={items:[structuredClone(pickup),{id:'sibling',notes:[]}]};
 const riff=legacy.items[0];delete riff.notes[0].x;
 riff.comments=[{id:'comment',t0:1,t1:2,text:'Keep this pickup.'}];
 riff.notes.push({id:'hit',s:0,f:0,t:.5,d:.12,v:.7,x:{thumbSlap:true,perc:true}});
 const before=structuredClone(legacy);
 const ids=riff.notes.slice(1,5).map(n=>n.id),s=V.source(riff,{ids});
 const {ideas}=V.generate(s,{...options,pulseTiming:'with'});
 assert.ok(ideas.length);for(const r of ideas){
  for(const event of r.texture.events){
   const sounding=r.arrangement.events.filter(n=>n.beat<=event.beat+1e-7&&n.beat+n.duration>event.beat+1e-7);
   const frets=sounding.map(n=>n.fret).filter(Boolean);
   assert.ok(!frets.length||Math.max(...frets)-Math.min(...frets)<=3);
   assert.equal(new Set(sounding.map(n=>n.string)).size,sounding.length);
  }
  const branch=P.place(s,r,{reach:3}).creation;
  assert.notEqual(branch.id,riff.id);
  assert.deepEqual(branch.comments.map(c=>c.text),['Keep this pickup.']);
  assert.ok(branch.notes.some(n=>n.id==='hit'&&n.x.thumbSlap));
  assert.equal(branch.lab.sourceId,riff.id);
 }
 assert.deepEqual(legacy,before);
});
