const test=require('node:test'),assert=require('node:assert/strict');
const V=require('../dist/assets/vault-development-model.js');
function phrase(length){
 return {notes:[0,1,2,3].map((t,i)=>({id:'n'+i,s:4,f:[5,7,8,5][i],t,d:length,v:.8,x:{}}))};
}
const options={family:'texture',method:'offbeat',groove:'straight',seed:41};
for(const duration of [.25,.875]){
 test('Dyads fit a melody of notes lasting '+duration+' beats',()=>{
  const riff=phrase(duration),before=JSON.stringify(riff),s=V.source(riff);
  const regular=V.generate(s,options),batch=V.generate(s,{...options,innerTiming:'rests'});
  assert.ok(regular.ideas[0].texture.events.some(e=>e.role==='inner'&&e.beat===.5));
  assert.equal(batch.ideas.length,4,batch.notice);
  for(const r of batch.ideas){
   assert.deepEqual(r.events,s.events);
   const inner=r.texture.events.filter(e=>e.role==='inner');
   assert.equal(inner[0].beat,Math.max(.5,duration));
   assert.ok(inner.every(e=>riff.notes.slice(0,-1).some(n=>e.beat>=n.t+n.d&&e.beat+e.duration<=n.t+1)));
   assert.ok(r.texture.events.filter(e=>e.role==='bass').every(e=>e.beat%2===0));
   assert.equal(r.creation.lab.recipe.innerTiming,'rests');
   const a=V.auditions(r);assert.ok(a.alone.notes.every(n=>n.x.role!=='melody'));assert.ok(a.context.notes.some(n=>n.x.role==='melody'));
  }
  assert.equal(JSON.stringify(riff),before);
 });
}
test('Connected melody offers actionable feedback',()=>{
 const r=V.generate(V.source(phrase(1)),{...options,innerTiming:'rests'});
 assert.equal(r.ideas.length,0);assert.match(r.notice,/no internal written rest/);
});
