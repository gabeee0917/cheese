const M = require('../dist/assets/riff-model.js');
const V = require('../dist/assets/vault-development-model.js');
const P = require('../dist/assets/vault-placement-model.js');
const test = require('node:test');
const assert = require('node:assert/strict');

const settings = {family:'fill',method:'turn',fillGroove:'lead-in',attacks:3,gapIndex:0,
 key:0,mode:'major',approach:'any',harmony:'none',leap:7,seed:37};

function example(falling) {
 const input = falling ? [[5,5,0,.75,.7],[5,3,.75,.25,.45],[5,0,1,.5,.9]] :
  [[4,1,0,.25,.55],[4,3,.25,.75,.8],[4,5,1,.5,.7]];
 input.push([4,1,3.5,.85,.83]);
 return {id:'example',name:falling?'Falling phrase':'Rising phrase',bpm:100,
  notes:input.map(([s,f,t,d,v],i)=>({id:'n'+i,s,f,t,d,v,x:i===(falling?2:1)?{acc:1}:{}}))};
}

for (const falling of [false,true]) {
 test('Three-note enclosure follows a '+(falling?'falling':'rising')+' legacy riff and preserves its attacks',()=>{
  const input=example(falling),original=JSON.stringify(input),source=V.source(input),batch=V.generate(source,settings);
  assert.ok(batch.ideas.length>=2,batch.notice);
  for (const result of batch.ideas) {
   const added=result.gapFill.events, target=result.gapFill.right.event;
   const [opposite,approach]=added.slice(-2);
   assert.equal(Math.sign(approach.midi-target.midi),falling?1:-1);
   assert.ok((opposite.midi-target.midi)*(approach.midi-target.midi)<0);
   assert.ok(added.every(e=>e.midi!==target.midi));
   const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);
   const previous=source.events.slice(0,3),ratio=(target.beat-result.gapFill.start)/1.5;
   added.forEach((e,i)=>{
    close(e.beat,result.gapFill.start+previous[i].beat*ratio);
    close(e.duration,previous[i].duration*ratio);
    close(e.velocity,Math.min(1,previous[i].velocity*(previous[i].vault.x.acc?1.32:1)));
   });
   const a=V.auditions(result);
   assert.deepEqual(a.enclosure.creation.notes.map(n=>M.TUNING[n.s]+n.f),[opposite.midi,approach.midi,target.midi]);
   close(a.enclosure.creation.notes[0].t,0);
   close(a.enclosure.creation.notes[2].t,target.beat-opposite.beat);
   close(a.enclosure.length,target.beat-opposite.beat+target.duration);
   assert.equal(a.alone.notes.length,added.length);
   assert.deepEqual(a.context.notes.filter(n=>n.t>=0).map(n=>M.TUNING[n.s]+n.f).at(-1),target.midi);
   const plan=P.place(source,result);
   assert.equal(plan.reusedIds.length,input.notes.length);
   for(const note of source.creation.notes)assert.deepEqual(plan.creation.notes.find(n=>n.id===note.id),note);
  }
  assert.equal(JSON.stringify(input),original);
 });
}

test('The player can reverse the final approach and keep harmony, parts and selected boundaries',()=>{
 const input=example(false);
 input.notes.push({id:'slap',s:0,f:0,t:3,d:.125,v:.7,x:{thumbSlap:true,perc:true}});
 const ids=['n0','n1','n2','n3'];
 input.notes.forEach(n=>n.t+=2);
 input.lab={key:0,mode:'major',progression:[{r:0,q:'maj7',pcs:[0,4,7,11],beat:0,duration:8}]};
 const original=JSON.stringify(input),source=V.source(input,{ids});
 const batch=V.generate(source,{...settings,approach:'above',harmony:'chosen',attacks:4});
 assert.ok(batch.ideas.length);
 for(const r of batch.ideas) {
  assert.equal(r.gapFill.events.at(-1).midi,61);
  assert.equal(r.gapFill.events.at(-2).midi,59);
  assert.deepEqual(r.progression,source.progression);
  const plan=P.place(source,r),slap=plan.creation.notes.find(n=>n.id==='slap');
  assert.deepEqual(slap,source.creation.notes.find(n=>n.id==='slap'));
  assert.equal(plan.creation.notes.find(n=>n.id==='n3').t,5.5);
 }
 assert.equal(JSON.stringify(input),original);
});

test('A range-edge landing with no lower neighbour explains the limitation',()=>{
 const source=V.source({notes:[{s:0,f:2,t:0,d:.5},{s:0,f:0,t:2,d:1}]});
 const batch=V.generate(source,{...settings,attacks:2,fillGroove:'straight'});
 assert.equal(batch.ideas.length,0);
 assert.match(batch.notice,/above and below/);
});

test('Two locked notes have one real answer; repeating the search never relabels it',()=>{
 const source=V.source(example(false)),o={...settings,attacks:2,approach:'below'};
 const first=V.generate(source,o);
 assert.equal(first.ideas.length,1);
 const history=first.ideas.map(r=>({sound:r.soundSignature,engine:r.engineSignature}));
 const next=V.generate(source,{...o,seed:54},history);
 assert.equal(next.ideas.length,0);
 assert.match(next.notice,/fewer distinct enclosures/);
});

test('Saved enclosures keep the audible note path beside a long parent name',()=>{
 const input=example(false);
 input.name='Slow acoustic verse with thumb and index '.repeat(2).slice(0,80);
 const source=V.source(input),batch=V.generate(source,settings);
 assert.ok(batch.ideas.length>1);
 const names=new Set();
 for(const r of batch.ideas){
  const path=r.gapFill.events.map(e=>M.noteName(e.midi)).join('–')+' into C4';
  assert.equal(r.title,path+' · riff rhythm');
  assert.equal(r.creation.lab.branchLabel,r.title);
  assert.equal(r.creation.lab.sourceName,source.creation.name);
  assert.ok(r.creation.name.endsWith(r.title));
  const full=P.place(source,r).creation;
  assert.ok(full.name.endsWith(r.title+' · full riff'));
  assert.ok(r.creation.name.length<=80&&full.name.length<=80);
  names.add(r.creation.name);
 }
 assert.equal(names.size,batch.ideas.length);
});

test('Takes with the same two pitches describe their timing and release',()=>{
 const source=V.source(example(false));
 const batch=V.generate(source,{...settings,fillGroove:'mixed',attacks:2,approach:'below'});
 assert.equal(batch.ideas.length,4,batch.notice);
 const names=new Set();
 for(const r of batch.ideas){
  const [first,last]=r.gapFill.events,target=r.gapFill.right.event;
  const a=last.beat-first.beat,b=target.beat-last.beat,ratio=first.duration/a;
  const pattern=Math.abs(a-b)<1e-6?'even':a>b?'long–short':'short–long';
  const release=ratio<.65?'staccato':ratio<.9?'detached':'held';
  assert.equal(r.title,'D4–B3 into C4 · '+pattern+', '+release);
  names.add(r.title);
 }
 assert.equal(names.size,batch.ideas.length);
});

test('An accompaniment sustain does not hide the final melodic attack',()=>{
 const input={notes:[
  {id:'bass',s:3,f:0,t:0,d:2},
  {id:'opening',s:5,f:8,t:0,d:.25},
  {id:'middle',s:5,f:5,t:.5,d:.25},
  {id:'last',s:5,f:0,t:1,d:.5},
  {id:'target',s:4,f:1,t:4,d:1}
 ]};
 const source=V.source(input,{line:'all'}),batch=V.generate(source,{...settings,fillGroove:'straight',attacks:2});
 assert.ok(batch.ideas.length);
 for(const r of batch.ideas){
  assert.equal(r.gapFill.start,2);
  assert.ok(r.gapFill.events[0].midi<60&&r.gapFill.events[1].midi>60);
  assert.match(r.why,/fall from A4 to E4/);
 }
});

test('A lead-in with one pitch explains how its landing supplies the direction',()=>{
 const source=V.source({notes:[{s:3,f:0,t:0,d:1},{s:4,f:1,t:3,d:.75}]});
 const batch=V.generate(source,{...settings,fillGroove:'straight',attacks:2});
 assert.ok(batch.ideas.length);
 for(const r of batch.ideas){
  assert.ok(r.gapFill.events.at(-1).midi<60);
  assert.match(r.why,/stays on G3.*moves up/);
 }
});
