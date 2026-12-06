const assert = require('node:assert/strict');
const test = require('node:test');
const V = require('../dist/assets/vault-development-model.js');

function fixture(times, durations, frets) {
 return {name:'Disposable phrase',notes:times.map((t,i)=>({
  id:'n'+i,s:2,f:frets[i],t,d:durations[i],v:i===0?.9:.6,x:i===0?{acc:1}:{}
 }))};
}

for (const [name,riff,gap] of [
 ['staccato ascent',fixture([0,.25,.5,.75],[.125,.125,.125,.125],[2,4,5,7]),.5],
 ['descending held notes',fixture([0,1.5,3,5],[1,.75,1,2],[9,7,5,4]),3]
]) {
 test('Reply audition keeps the call ending for '+name,()=>{
  const original=JSON.stringify(riff),s=V.source(riff);
  const {ideas}=V.generate(s,{family:'answer',method:'rhyme',gap,seed:11,harmony:'none'});
  assert.equal(ideas.length,4);
  for(const r of ideas){
   const a=V.auditions(r),last=riff.notes.at(-1);
   const anchor=a.context.notes.find(n=>n.f===last.f&&Math.abs(n.t+a.start-last.t)<1e-8);
   assert.ok(anchor);assert.equal(anchor.d,last.d);
   assert.equal(a.alone.notes.length,r.dialogue.answerCount);
   assert.equal(a.alone.notes[0].t,0);
   assert.equal(r.dialogue.answerStart-last.t-last.d,gap);
  }
  assert.equal(JSON.stringify(riff),original);
 });
}
test('A late fill includes both written endpoints and their touch in context',()=>{
 const riff=fixture([0,.5,2,9],[.5,1.5,2,1],[2,4,5,7]);
 const s=V.source(riff),{ideas}=V.generate(s,{family:'fill',entry:.5,attacks:3,method:'path',seed:8,harmony:'none'});
 assert.equal(ideas.length,4);
 for(const r of ideas){
  const a=V.auditions(r);
  assert.equal(a.start,2);assert.equal(a.context.notes[0].d,2);
  assert.equal(a.context.notes.at(-1).f,7);assert.equal(a.context.notes.at(-1).t+a.start,9);
  assert.equal(a.alone.notes.length,3);assert.equal(a.alone.notes[0].t,0);
 }
});
