const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../dist/assets/riff-model.js');
const V = require('../dist/assets/vault-development-model.js');
const P = require('../dist/assets/vault-placement-model.js');
const storage = require('../dist/assets/vault-storage.js');

const options = {family:'counter', method:'imitation', register:'below', echoPitches:'octave', harmony:'none'};
const chord = {r:0, q:'maj7', pcs:[0,4,7,11], beat:0, duration:8};
function study(name, frets, times, lengths, touches) {
  return {id:name, name, bpm:96, notes:frets.map((f,i) => ({
    id:'n'+i, s:5, f, t:times[i], d:lengths[i], v:touches[i][0], x:touches[i][1]||{}
  }))};
}
const rise = study('Ascent',[0,1,3,5,3,0],[0,.5,1.5,2,3,4],[.5,.5,.25,.5,.5,1],
  [[.85,{stac:true}],[.6,{ghost:true}],[.85,{acc:2}],[.5],[.72],[.7]]);
const fall = study('Descent',[5,3,1,0,3,0],[0,.75,1.25,2.75,3.5,4.25],[.65,.32,1.2,.6,.5,1.5],
  [[.48],[.9,{acc:1}],[.75],[.5],[.79,{stac:true}],[.7]]);
const near = (actual,wanted) => assert.ok(Math.abs(actual-wanted)<1e-7,actual+' vs '+wanted);

test('the same entrance follows each riff’s written pitches, accents, gates and rests',()=>{
  for (const riff of [rise,fall]) {
    const before = JSON.stringify(riff), s = V.source(riff);
    s.progression = [chord];
    for (const style of ['octave','chord']) {
      const batch = V.generate(s,{...options,echoPitches:style,octaveEntry:.5,entry:.5,harmony:'chosen',seed:17});
      const result = batch.ideas[0], voice = result.dialogue.events;
      assert.equal(voice.length,riff.notes.length);
      for (const [i,n] of voice.entries()) {
        const lead = riff.notes[i], x=lead.x;
        near(n.beat,lead.t+.5);
        near(n.duration,Math.min(lead.d*(x.stac?.45:1),s.length-n.beat));
        near(n.velocity,.6*lead.v*(x.ghost?.35:1)*(x.acc===2?1.6:x.acc?1.32:1));
        assert.equal(n.sourceMidi,M.TUNING[lead.s]+lead.f);
        if (style==='octave') assert.equal(n.midi,n.sourceMidi-12);
        else assert.ok(chord.pcs.includes(M.mod(n.midi)));
        const written = result.creation.notes.find(note=>note.x.role==='countermelody' && note.t===n.beat);
        assert.equal(M.TUNING[written.s]+written.f,n.midi);
        near(written.v,n.velocity);
        near(written.d,n.duration);
      }
      assert.deepEqual(result.events,s.events);
    }
    assert.equal(JSON.stringify(riff),before);
  }
});

test('four entrances change the overlap, fixed entrances reproduce one take and contextual A/B shares an opening',()=>{
  const s = V.source(rise);
  const choices = V.generate(s,options).ideas;
  assert.deepEqual(choices.map(r=>r.dialogue.entry),[.25,.5,1,2]);
  assert.equal(new Set(choices.map(r=>r.soundSignature)).size,4);
  assert.equal(new Set(choices.map(r=>r.creation.name)).size,4);
  for(const r of choices) {
    const a=V.auditions(r);
    assert.equal(a.start,0);
    assert.equal(a.alone.notes[0].t,0);
    assert.ok(a.alone.notes.every(n=>n.x.role==='countermelody'));
    assert.equal(a.context.notes.filter(n=>n.x.role==='countermelody')[0].t,r.dialogue.entry);
    assert.equal(a.original.notes[0].t,a.context.notes[0].t);
    const fixed=V.generate(s,{...options,seed:9307,octaveEntry:r.dialogue.entry}).ideas;
    assert.equal(fixed.length,1);
    assert.deepEqual(fixed[0].dialogue.events,r.dialogue.events);
  }
  const sparse=V.generate(s,{...options,octaveEntry:.5,density:'sparse'}).ideas[0];
  assert.notEqual(sparse.creation.name,choices[1].creation.name);
  assert.deepEqual(sparse.dialogue.events.map(n=>n.sourceBeat),[0,1.5,3]);
});

test('a held pedal cannot replace a fresh melodic attack, including a simultaneous chord',()=>{
  const c={...rise,notes:[{id:'pedal',s:0,f:0,t:0,d:4.75,v:.8,x:{}},...rise.notes]};
  const s=V.source(c,{line:'all'});
  // The high echo has to fit the fresh melody and the held bass together.
  const optionsAbove={...options,register:'above',octaveEntry:.5};
  const r=V.generate(s,optionsAbove).ideas[0];
  assert.ok(r);
  for(const n of r.dialogue.events){
    const newAttack=rise.notes.find(e=>e.t===n.sourceBeat);
    assert.equal(n.sourceMidi,64+newAttack.f);
    assert.equal(n.midi,n.sourceMidi+12);
  }
  assert.ok(r.dialogue.events.some(e=>e.sourceBeat>0 && e.sourceBeat<4));
  const withBass={...rise,notes:[{id:'bass',s:2,f:7,t:0,d:4,v:.8},...rise.notes]};
  const low=V.source(withBass,{line:'all'});
  low.progression=[chord];
  const regular=V.generate(low,{...options,echoPitches:'chord',harmony:'chosen',entry:.5}).ideas[0];
  assert.ok(regular.dialogue.events.some(e=>e.sourceBeat>0 && e.sourceBeat<4));
  for(const n of regular.dialogue.events) assert.equal(n.sourceMidi,64+rise.notes.find(e=>e.t===n.sourceBeat).f);
});

test('exact echoes can cross a chord boundary and the player gets a reason for an impossible register',()=>{
  const s=V.source(fall);
  s.progression=[{...chord,duration:.8},{r:7,q:'7',pcs:[7,11,2,5],beat:.8,duration:5}];
  const r=V.generate(s,{...options,harmony:'chosen',octaveEntry:.5}).ideas[0];
  assert.ok(r.dialogue.events[0].beat+r.dialogue.events[0].duration>.8);
  assert.deepEqual(r.progression,s.progression);
  const low=V.source({name:'Low E',notes:[{s:0,f:0,t:0,d:2}]});
  const failed=V.generate(low,{...options,octaveEntry:.5});
  assert.equal(failed.ideas.length,0);
  assert.match(failed.notice,/register/);
  assert.ok(V.generate(low,{...options,register:'above',octaveEntry:.5}).ideas.length);
});

test('older saved riffs keep their notes, original timing, comments, percussion, and sibling branches',()=>{
  const c=structuredClone(rise);
  c.notes.forEach(n=>n.t+=8);
  c.notes.push({id:'hand',s:0,f:0,t:9,d:.125,v:.7,x:{thumbSlap:true,perc:true}});
  c.notes.push({id:'outside',s:3,f:0,t:16,d:1,v:.65,x:{lr:true}});
  c.comments=[{id:'lyric',t0:8,t1:9,text:'Verse idea',color:'#FFC857'}];
  c.legacyMetadata={private:'draft'};
  const sibling={...structuredClone(fall),lab:{sourceId:c.id,branchLabel:'Earlier version'}};
  let disk=JSON.stringify({version:1,items:[c,sibling]});
  const db=storage(()=>disk,raw=>{disk=raw;},V.sanitize),items=db.load();
  const s=V.source(items[0],{ids:rise.notes.map(n=>n.id)});
  const r=V.generate(s,{...options,octaveEntry:.5}).ideas[0];
  const full=P.place(s,r).creation;
  for(const note of s.creation.notes) assert.deepEqual(full.notes.find(n=>n.id===note.id),note);
  assert.deepEqual(full.comments,s.creation.comments);
  assert.ok(full.notes.some(n=>n.x.role==='countermelody'&&n.t===8.5));
  assert.equal(r.creation.lab.recipe.echoPitches,'octave');
  assert.equal(r.creation.lab.recipe.sourceOffset,8);
  assert.equal(r.creation.lab.recipe.entry,.5);
  db.save([...items,r.creation]);
  const after=JSON.parse(disk);
  assert.deepEqual(after.items.slice(0,2),[c,sibling]);
  assert.equal(after.items.length,3);
});
test('an octave entrance leaves the original let-ring string free through its audible tail',()=>{
  const c={...rise,bpm:60,notes:[{id:'ring',s:3,f:5,t:0,d:.25,v:.6,x:{lr:true}},...rise.notes]};
  const s=V.source(c),r=V.generate(s,{...options,octaveEntry:.5}).ideas[0];
  const duringTail=r.dialogue.events.filter(n=>n.beat>.25&&n.beat<5);
  assert.ok(duringTail.length>=3);
  for(const n of duringTail){
    assert.notEqual(n.string,3);
    assert.ok(n.midi<=57,'The echo below the riff leaves room for the ringing C4.');
  }
  assert.deepEqual(r.events,s.events);
});
