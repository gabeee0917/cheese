const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../dist/assets/vault-development-model.js');
const M = require('../dist/assets/riff-model.js');
const L = require('../dist/assets/vault-chord-lane.js');
const P = require('../dist/assets/vault-placement-model.js');
const marks = entries => entries.map(([t,text],i)=>({id:'m'+i,lane:'chord',t,text}));
const pickup = [[.25,.25,0,.55],[.875,.25,3,.86],[1.5,.25,5,.7],[2.25,.25,7,.9],[3.5,.3,3,.82],[4.25,.75,0,.55]];
const held = [[0,1.125,8,.84],[1.125,.625,7,.65],[1.75,.875,5,.8],[2.875,.5,3,.4],[3.375,.75,1,.9],[4.5,.5,0,.42]];
function riff(rows, changes) {
  return {id:'practice',name:'Practice phrase',bpm:96,notes:rows.map(([t,d,f,v],i)=>
    ({id:'n'+i,s:5,f,t,d,v,x:i===1||i===4?{acc:1}:{}})),marks:marks(changes)};
}
const a = riff(pickup,[[.5,'D6add9/F#'],[2,'N.C.'],[3.25,'Gmaj7/B']]);
const b = riff(held,[[0,'Dm9/F'],[2.5,'A7(b9)/E']]);
const other = riff(pickup,[[.5,'Dm9/F'],[2,'N.C.'],[3.25,'A7(b9)/E']]);
const opt={family:'texture',method:'pulse',groove:'straight',pulseTiming:'with',density:'flowing',seed:71};
const shape = r=>r.map(c=>[c.beat,c.duration,c.r,c.bass]);
const unchanged = fn => {const before=JSON.stringify([a,b,other]);fn();assert.equal(JSON.stringify([a,b,other]),before);};
const basses = r=>V.pulseHits(r).map(hit=>[hit[0].cueBeat,hit.find(event=>event.role==='bass').midi%12]);

test('lead-sheet changes use their real beats, compound tensions, non-chord basses and no-chord cuts', () => {
  const lane=marks([[0,'C7(b9,#11)/D'],[1.75,'N.C.'],[2,'B°7'],[3,'C[1,b3,#11]/B'],[5,'NO CHORD']]);
  const {chords,error}=L.read(lane,.5,6);
  assert.equal(error,'');
  assert.deepEqual(shape(chords),[[0,1.25,0,2],[1.5,1,11,undefined],[2.5,2,0,11]]);
  assert.deepEqual(chords[0].intervals,[0,4,7,10,13,18]);
  assert.equal(chords[0].pcs.includes(2),false);
  assert.deepEqual(chords[1].intervals,[0,3,6,9]);
  assert.deepEqual(chords[2].intervals,[0,3,18]);
  assert.deepEqual(shape(L.read(a.marks,0,5).chords),[[.5,1.5,2,6],[3.25,1.75,7,11]]);
  assert.deepEqual(L.read(lane,5,6).chords,[]);
  assert.deepEqual(shape(L.read(marks([[0,'C/E'],[0,'C major over E']]),0,1).chords),[[0,1,0,4]]);
});

test('unreadable and simultaneous changes give the exact source beat and leave other selections usable', () => {
  const labels=marks([[0,'typo'],[1,'C'],[2,'Dm'],[2,'G7'],[3,'NC']]);
  assert.match(L.read(labels,.25,.75).error,/“typo” at riff beat 1/);
  assert.equal(L.read(labels,1.25,1.75).error,'');
  assert.match(L.read(labels,2.25,2.5).error,/share riff beat 3/);
  assert.match(L.read(labels,1.98,2).error,/less than 1\/16/);
  const source=V.source({...b,marks:labels});
  assert.throws(()=>V.chooseHarmony(source),/typo/);
  assert.ok(V.chooseHarmony(source,{harmony:'suggest'}).length);
  assert.equal(V.chooseHarmony(source,{harmony:'none'}),null);
  const silent=V.source({...b,marks:marks([[0,'no chord']])});
  assert.throws(()=>V.generate(silent,opt),/No written chord sounds/);
});

test('both older timeline-only riffs follow their slash bass, phrase attacks and written gaps', () => unchanged(()=>{
  for (const [creation,expected] of [[a,[[.875,6],[1.5,6],[3.5,11],[4.25,11]]],
    [other,[[.875,5],[1.5,5],[3.5,4],[4.25,4]]],[b,[[0,5],[1.125,5],[1.75,5],[2.875,4],[3.375,4],[4.5,4]]]]) {
    const s=V.source(creation),batch=V.generate(s,opt);
    assert.equal(batch.ideas.length,4,batch.notice);
    assert.equal(new Set(batch.ideas.map(r=>r.soundSignature)).size,4);
    assert.deepEqual(basses(batch.ideas[0]),expected);
    for (const r of batch.ideas) {
      assert.deepEqual(r.events,s.events);
      assert.deepEqual(r.progression,s.markerHarmony.chords);
      assert.equal(r.creation.lab.recipe.harmonySource,'markers');
      assert.deepEqual(shape(L.read(r.creation.marks,0,s.length).chords),shape(r.progression));
      for (const event of r.texture.events) assert.ok(r.progression.some(c=>event.beat>=c.beat-1e-7&&event.beat+event.duration<=c.beat+c.duration+1e-7));
    }
  }
  const legacy=(c)=>V.generate(V.source(c),{...opt,harmony:'suggest'}).ideas[0].soundSignature;
  assert.equal(legacy(a),legacy(other));
}));

test('a saved progression and the hand-written lane stay independently selectable', ()=>{
  const existing=[{r:0,q:'maj',pcs:[0,4,7],beat:0,duration:5,custom:'saved route'}];
  const source=V.source({...b,lab:{progression:existing}});
  assert.equal(V.defaultHarmony(source.creation),'chosen');
  assert.deepEqual(V.chooseHarmony(source),existing);
  assert.equal(V.chooseHarmony(source,{harmony:'markers'})[0].r,2);
  assert.equal(V.defaultHarmony({...b,marks:[]}), 'suggest');
  const selected=V.source(a,{ids:['n1','n2']});
  assert.deepEqual(shape(V.chooseHarmony(selected)),[[0,.875,2,6]]);
  const silence=V.source(a,{ids:['n0']});
  assert.throws(()=>V.chooseHarmony(silence),/No written chord sounds/);
});

test('audition starts at the chosen change with just its bass, or its actual surrounding melody', ()=>unchanged(()=>{
  const s=V.source(b);
  const bass=V.writtenBass(s,1),mix=V.writtenBass(s,1,true);
  assert.equal(bass.bass,'E');
  assert.equal(bass.length,2);
  assert.equal(bass.creation.notes.length,1);
  assert.equal((M.TUNING[bass.creation.notes[0].s]+bass.creation.notes[0].f)%12,4);
  assert.deepEqual(mix.creation.notes.slice(1).map(n=>[n.t,n.d,n.f]),[[0,.125,5],[.375,.5,3],[.875,.75,1]]);
  assert.ok(mix.creation.notes.slice(1).every(n=>n.s!==mix.creation.notes[0].s));
  assert.throws(()=>V.writtenBass(s,99),/Choose a written chord/);
}));

test('a repeated answer leaves the trailing N.C. in each cycle; saved sketch reads back identically', ()=>{
  const src=V.source({...b,marks:marks([[.5,'Cmaj9/G'],[2,'NC']])});
  const r=V.generate(src,{family:'answer',method:'mix',seed:166}).ideas[0];
  assert.ok(r && r.progression.length>=2);
  assert.deepEqual(r.progression.slice(0,2).map(c=>[c.beat,c.duration]),[[.5,1.5],[5.5,1.5]]);
  const again=V.source(r.creation);
  assert.deepEqual(again.markerHarmony.chords,r.progression);
});

test('keeping or recolouring a selected passage preserves other timeline marks and resumes the original chord', ()=>{
  const c={...b,marks:[...marks([[0,'Dm9/F'],[2.5,'A7(b9)/E'],[5,'NC']]),{id:'lyric',lane:'lyric',t:1,text:'test'}]};
  const s=V.source(c,{ids:['n1','n2']}),base=structuredClone(c);
  const result=V.generate(s,opt).ideas[0];
  const kept=P.place(s,result,{reach:7}).creation;
  assert.deepEqual(kept.marks,c.marks);
  assert.equal(kept.lab.progression,undefined);
  assert.equal(kept.lab.settings.harmony,'markers');
  const changed=V.generate(s,{family:'recolour',method:'mix',chordIndex:0,seed:811}).ideas[0];
  const copy=P.place(s,changed,{reach:7}).creation;
  assert.deepEqual(c,base);
  assert.deepEqual(copy.marks.filter(m=>['lyric','m0','m2'].includes(m.id)),c.marks.filter(m=>['lyric','m0','m2'].includes(m.id)));
  assert.deepEqual(shape(L.read(copy.marks,0,s.offset).chords),shape(L.read(c.marks,0,s.offset).chords));
  const end=s.offset+s.length;
  assert.deepEqual(shape(L.read(copy.marks,end,5).chords),shape(L.read(c.marks,end,5).chords));
  assert.deepEqual(shape(L.read(copy.marks,s.offset,end).chords),shape(changed.progression));
  assert.deepEqual(V.chooseHarmony(V.source(copy)),L.read(copy.marks,0,5).chords);
});

