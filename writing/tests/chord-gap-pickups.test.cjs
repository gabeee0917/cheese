const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../dist/assets/riff-model.js');
const V = require('../dist/assets/vault-development-model.js');
const P = require('../dist/assets/vault-placement-model.js');

function study(rows) {
  return {id:'exercise',name:'Exercise',bpm:96,
    notes:rows.map(([t,d,f,x],i)=>({id:'n'+i,s:5,f,t,d,v:.75,x:x||{}})),
    marks:[[0,'Am7/E'],[1.25,'N.C.'],[4.25,'Gmaj7/B']].map(([t,text],i)=>({id:'m'+i,lane:'chord',t,text})),
    comments:[{id:'comment',t0:1,t1:2,text:'Keep some space',created:1}]};
}
const clipped=study([[.125,.25,5],[.875,.25,7],[1.625,.25,3],[2.25,.375,5,{acc:1}],[3.125,.25,7],[4.25,.5,3],[5,.5,0]]);
const held=study([[0,1.125,8],[1.125,.875,7],[2,.875,3],[3,1.75,0,{acc:1}],[4.875,.625,3]]);
const settings={family:'bridge',method:'mix',space:'gap-auto',chordIndex:1,seed:41};
const take=(s,options={},history=[])=>V.generate(s,{...settings,...options},history);
const address=n=>[n.t,n.d,n.s,n.f];
const sound=notes=>JSON.stringify(notes.map(n=>[n.t,n.d,M.TUNING[n.s]+n.f]).sort((a,b)=>a[0]-b[0]||a[2]-b[2]));
const same=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const at=(a,b)=>Math.abs(a-b)<1e-7;

test('the same pickup option follows the actual phrase release or sustained attack and retains the written arrival',()=>{
  for(const [riff,cue,entry] of [[clipped,'release',3.375],[held,'held',3]]){
    const original=JSON.stringify(riff),s=V.source(riff),route=V.chooseHarmony(s),batch=take(s);
    assert.equal(batch.ideas.length,4,batch.notice);
    assert.equal(new Set(batch.ideas.map(r=>sound(V.auditions(r).alone.notes))).size,4);
    const history=batch.ideas.map(r=>({engine:r.engineSignature,sound:r.soundSignature}));
    const more=take(s,{},history);
    assert.ok(more.ideas.length);
    for(const r of more.ideas)assert.ok(!history.some(h=>h.sound===r.soundSignature));
    for(const r of batch.ideas){
      assert.deepEqual(r.events,s.events);
      assert.deepEqual(r.progression.filter(c=>!c.bridgeRole),route);
      M.validateHarmonyRoute(r.progression);
      assert.equal(r.delta.removed.length,0);
      assert.equal(r.bridge.pickup.entry,entry);
      assert.equal(r.bridge.pickup.cue,cue);
      assert.ok(r.bridge.pickup.openBeats>=(4.25-1.25)/2);
      assert.equal(r.bridge.destination.bass,11);
      assert.deepEqual(r.creation.notes.filter(n=>n.x.role==='melody').map(address),riff.notes.map(address));
      const audition=V.auditions(r),dest=4.25-audition.start;
      same(audition.aloneLength,4.25-entry);
      same(audition.contextLength,audition.originalLength);
      assert.equal(Math.min(...audition.alone.notes.map(n=>n.t)),0);
      assert.ok(audition.alone.notes.every(n=>n.x.role!=='melody'&&n.t+n.d<=audition.aloneLength+1e-7));
      const arrivals=c=>c.notes.filter(n=>n.x.role!=='melody'&&at(n.t,dest));
      assert.ok(arrivals(audition.context).length>=2);
      assert.equal(sound(arrivals(audition.context)),sound(arrivals(audition.original)));
      assert.equal(Math.min(...arrivals(audition.context).map(n=>M.TUNING[n.s]+n.f))%12,11);
      const lead=part=>part.notes.filter(n=>n.x.role==='melody').map(({id,...note})=>note);
      assert.deepEqual(lead(audition.context),lead(audition.original));
    }
    assert.equal(JSON.stringify(riff),original);
  }
});

test('a pickup grip sounds its bass and defining tones within four consecutive frets around the written melody',()=>{
  for(const riff of [held,clipped]){
    const s=V.source(riff);
    for(const r of take(s).ideas)for(const c of r.bridge.chords){
      const grip=r.arrangement.events.filter(e=>e.id.startsWith('pickup')&&at(e.beat,c.beat));
      const sounding=s.events.filter(e=>e.beat<c.beat+grip[0].duration&&e.beat+e.duration>c.beat);
      assert.ok(grip.length>=2);
      assert.equal(Math.min(...grip.map(e=>e.midi))%12,c.bass??c.r);
      assert.ok(grip.every(e=>M.TUNING[e.string]+e.fret===e.midi&&!sounding.some(n=>n.string===e.string)));
      const stopped=[...grip,...sounding].filter(n=>n.fret>0);
      assert.ok(new Set(stopped.map(n=>n.string)).size<=4);
      assert.ok(Math.max(...stopped.map(e=>e.fret))-Math.min(...stopped.map(e=>e.fret))<=3);
      const full=sounding.filter(n=>n.beat<=c.beat&&n.beat+n.duration>=c.beat+grip[0].duration);
      const pcs=new Set([...grip,...full].map(n=>n.midi%12));
      assert.ok(c.pcs.every(pc=>pc===(c.r+7)%12||pcs.has(pc)));
    }
  }
  const strict={method:'dominant',support:100};
  assert.equal(take(V.source(clipped),strict).ideas.length,4);
  const batch=take(V.source(held),strict);
  assert.deepEqual(batch.ideas.map(r=>r.title),['D9 into Gmaj7/B']);
  assert.match(batch.notice,/1 distinct playable pickup/);
});

test('a let-ring crosses the preview boundary; staccato and a new attack on its string release it',()=>{
  const ringing=study([[0,.5,5],[1.5,.25,0,{lr:1}],[4.875,.625,3]]);
  const s=V.source(ringing),r=take(s,{space:'gap-held',method:'dominant',support:100}).ideas[0];
  assert.ok(r);
  assert.equal(r.bridge.pickup.cue,'held');
  const a=V.auditions(r);
  assert.ok(a.start>1.75);
  for(const part of [a.context,a.original]){
    const drone=part.notes.find(n=>n.x.role==='melody'&&n.s===5&&n.f===0);
    assert.equal(drone.t,0);
    same(drone.d,4.875-a.start);
    assert.equal(drone.x.lr,false);
  }
  assert.throws(()=>take(s,{space:'gap-release'}),/still sounding/);
  const choked=structuredClone(ringing);
  choked.notes.push({id:'stop',s:5,f:7,t:3,d:.5,x:{stac:1},v:.8});
  const change=take(V.source(choked)).ideas[0].bridge.pickup;
  assert.equal(change.cue,'release');
  same(change.entry,3+.5*.45);
  assert.throws(()=>take(V.source(choked),{space:'gap-held'}),/No melody note sustains/);
});

test('written silence is opt-in, has a maximum two-beat pickup, and short fast gaps refuse an inaudible split',()=>{
  const s=V.source(clipped),[left,right]=V.chooseHarmony(s);
  assert.equal(M.bridgeRoom(left,right).space,'keep-gap');
  assert.throws(()=>take(s,{space:'keep-gap'}),/Choose a pickup/);
  assert.equal(M.bridgeRoom({...left,duration:right.beat},right,'gap-auto').space,'half');
  assert.throws(()=>M.harmonyBridges(s.events,[{...left,duration:right.beat},right],{space:'gap-held'}),/no harmonic break/);
  const silent=study([[0,.5,3],[9,.5,3]]);silent.marks[2].t=9;
  const long=take(V.source(silent)).ideas[0].bridge.pickup;
  assert.equal(long.cue,'space');same(long.arrival-long.entry,2);
  const fast=study([[0,.25,3],[2.75,1,3]]);fast.bpm=400;fast.marks[2].t=2.75;
  const pair=take(V.source(fast),{method:'iiV'});
  assert.equal(pair.ideas.length,0);assert.match(pair.notice,/one-chord approach/);
  assert.ok(take(V.source(fast),{method:'dominant'}).ideas.length);
  fast.marks[2].t=2;
  assert.throws(()=>take(V.source(fast)),/too short at this tempo/);
});

test('saving a selected pickup keeps the original and every unrelated note, comment and lane marker',()=>{
  const original=JSON.stringify(clipped),s=V.source(clipped,{ids:['n1','n2','n3','n4','n5']});
  const r=take(s,{method:'dominant'}).ideas[0],plan=P.place(s,r,{reach:7});
  same(r.bridge.pickup.entry+s.offset,3.375);
  assert.equal(plan.reusedIds.length,5);
  for(const n of s.creation.notes)assert.deepEqual(plan.creation.notes.find(x=>x.id===n.id),n);
  for(const m of s.creation.marks)assert.deepEqual(plan.creation.marks.find(x=>x.id===m.id),m);
  assert.deepEqual(plan.creation.comments,s.creation.comments);
  assert.ok(plan.creation.marks.some(m=>m.lane==='chord'&&at(m.t,3.375)));
  assert.equal(JSON.stringify(clipped),original);
  assert.equal(V.source(r.creation).creation.lab.recipe.pickup.entry,r.bridge.pickup.entry);
});

test('older saved progressions retain their full extent and metadata; separately written lanes keep their meaning',()=>{
  const route=V.chooseHarmony(V.source(held)).map(c=>({...c,author:'test'}));
  route[1].duration=4;
  for(const mirrored of [true,false]){
    const c=structuredClone(held);c.lab={progression:structuredClone(route)};
    if(!mirrored)c.marks[0].text='C/E';
    const s=V.source(c),r=take(s,{method:'dominant',support:100}).ideas[0];
    assert.equal(r.creation.lab.recipe.harmonySource,'chosen');
    const saved=P.place(s,r,{reach:7}).creation;
    assert.deepEqual(saved.lab.progression.filter(c=>!c.bridgeRole),route);
    assert.equal(saved.lab.progression.filter(c=>c.bridgeRole).length,1);
    for(const mark of c.marks)assert.deepEqual(saved.marks.find(m=>m.id===mark.id),mark);
    assert.equal(saved.marks.some(m=>at(m.t,3)&&m.text==='D9'),mirrored);
    assert.deepEqual(c.lab.progression,route);
  }
});
