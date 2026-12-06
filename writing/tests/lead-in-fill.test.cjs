const assert = require('node:assert/strict');
const test = require('node:test');
const M = require('../dist/assets/riff-model.js');
const V = require('../dist/assets/vault-development-model.js');

for (const first of [.25, .75]) {
 test('Borrow spacing, articulation and stress from a legacy riff starting with '+first+' beats', () => {
  const notes = [0, first, 1, 3.5].map((t,i) => ({
   id:'n'+i, s:2, f:[2,4,5,7][i], t, d:[first*.5,1-first,.5,1][i],
   v:[.5,.6,.75,.8][i], x:i===1?{acc:2}:{}
  }));
  const riff = {id:'example',name:'Test',notes};
  const original = JSON.stringify(riff);
  const source = V.source(riff);
  const settings = {family:'fill',method:'path',fillGroove:'lead-in',attacks:3,
   gapIndex:M.melodyGaps(source.events).length-1,harmony:'none',seed:17};
  const batch = V.generate(source,settings);
  assert.equal(batch.ideas.length,4,batch.notice);
  for (const branch of batch.ideas) {
   const audio=V.auditions(branch);
   const scale=2/1.5;
   assert.equal(audio.alone.notes.length,3);
   audio.alone.notes.forEach((n,i)=>{
    assert.ok(Math.abs(n.t-[0,first,1][i]*scale)<1e-6);
    assert.ok(Math.abs(n.d-notes[i].d*scale)<1e-6);
    assert.ok(Math.abs(n.v-[.5,.96,.75][i])<1e-6);
   });
   assert.ok(audio.context.notes.some(n=>n.f===7));
   assert.equal(branch.creation.lab.recipe.feel,'lead-in');
   assert.deepEqual(branch.delta.removed,[]);
  }
  const fresh=V.generate(source,{...settings,seed:18},batch.ideas.map(r=>({sound:r.soundSignature,engine:r.engineSignature})));
  assert.equal(fresh.ideas.length,4);
  assert.ok(fresh.ideas.every(r=>batch.ideas.every(old=>r.soundSignature!==old.soundSignature)));
  assert.equal(JSON.stringify(riff),original);
 });
}
test('Borrowing requires two distinct attacks',()=>{
 const result=M.gapFills(M.parse('C4:1 E4:1@0 G4:1@3'),{feel:'lead-in'});
 assert.equal(result.ideas.length,0);
 assert.match(result.notice,/two distinct attacks/);
});
