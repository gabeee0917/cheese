/* Complete phrases through the actual built harmony/arrangement engines and
   the app's version/playback declarations. Mechanical; no sound or listening. */
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const engineHarness=require('./engine-harness.cjs'),versionHarness=require('./version-harness.cjs');
const {prepare,bank,regression}=require('./audit-non-chord-context.cjs');
const plain=x=>JSON.parse(JSON.stringify(x)),key='guitarlab-hz-versions',engine=engineHarness();
const previous=execFileSync('git',['show','a26fd16:harm/ideas.js'],{encoding:'utf8'});
const result=[],audition=process.argv.includes('--audition');
for(const melody of [...bank,regression]){
 prepare(engine,melody,'bar');const {api,C,context}=engine,segs=api.hzSegments(),a=versionHarness(),old=versionHarness({ideas:previous}),rows=[];
 for(const [style,target] of [['diatonic','warm / settled baseline'],['borrowed','wistful comparison'],['jazz','jazz colours'],['pedal','floating / open']]){
  api.hz.style=style;const option=plain(style==='pedal'?api.pedalOpts(segs)[0]:api.kbest(style,segs,1)[0]);
  const arranged=context.window.GuitarLabArrange.arrange({notes:api.hz.notes,segOf:option.segs.flatMap((s,i)=>s.notes.map((_,k)=>({i,k}))),slots:option.slots.map(s=>s.ch),K:melody.key,mode:melody.mode,texture:'smart',voice:'top',tuning:C.TUNING,open:true,pedal:option.pedal,style,closeBass:['major','minor'].includes(melody.mode)});
  assert.ok(arranged);option.slots.forEach((s,i)=>{s.shapes=plain(arranged.shapes.slice(option.segs[i].start,option.segs[i].start+option.segs[i].notes.length));s.v=s.shapes[0]});
  for(const dest of [a,old]){Object.assign(dest.hz,{notes:plain(api.hz.notes),lead:melody.lead,ts:melody.ts.slice(),style,opts:{[style]:[plain(option)]},idx:{[style]:0},tune:plain(api.hz.tune)});
   dest.c.C.CHORDS=plain(C.CHORDS);dest.fields.get('hzKey').value=String(melody.key);dest.fields.get('hzMode').value=melody.mode;dest.c.hzVerAdd()}
  const playback=plain(a.c.hzCreation('full',a.c.curOpt())),line=playback.notes.filter(n=>n.ni!=null).map(n=>[playback.tuning[n.s]+playback.capo+n.f,n.t,n.d,n.x.acc||0,n.v]);
  let t=melody.lead;assert.deepEqual(line,melody.notes.map(n=>{const e=[n.m,t,n.len,n.acc||0,n.vel??.82];t+=n.len+(n.gap||0);return e}));
  rows.push({style,target,chords:option.slots.map(s=>C.chordName(s.ch.r,s.ch.q)),pedal:option.pedal,playback,grips:option.slots.map(s=>s.shapes.map(sh=>sh.frets)),shapes:arranged.shapes.length});
 }
 const raw=a.store.get(key),fresh=versionHarness({seed:{[key]:raw}});fresh.c.C.CHORDS=plain(C.CHORDS);
 for(const dest of [a,fresh])for(const [i,row]of rows.entries()){
  assert.equal(dest.c.hzVerLoad(i),true);assert.equal(dest.hz.style,row.style);
  assert.deepEqual(plain(dest.c.hzCreation('full',dest.c.curOpt())),row.playback,'Full playback changed after A/B restore');
  assert.deepEqual(plain(dest.c.curOpt().slots.map(s=>s.shapes.map(sh=>sh.frets))),row.grips);
 }
 // Earlier code reloads only the notes, so its selected harmony is regenerated.
 old.c.hzVerLoad(0);assert.deepEqual(plain(old.hz.notes),plain(api.hz.notes));assert.notDeepEqual(plain(old.c.curOpt()?.slots?.map(s=>C.chordName(s.ch.r,s.ch.q))||[]),rows[0].chords);
 const auditions=[];if(audition)for(let target=1;target<rows.length;target++){
  a.hz.verCur=target;a.hz.prevVer=0;const before=a.c.hzStateK(null,null,true),pair=a.c.hzVerComparison();assert.ok(pair);let start=0;
  for(const [i,row]of [rows[0],rows[target]].entries()){const ns=row.playback.notes;assert.deepEqual(plain(pair.creation.notes.slice(start,start+ns.length).map(n=>({...n,id:n.id.slice(2),t:n.t-(i?pair.offset:0)}))),ns);start+=ns.length}
  assert.equal(a.c.hzStateK(null,null,true),before);auditions.push({styles:[rows[0].style,rows[target].style],secondStart:pair.offset,end:pair.end,events:pair.creation.notes.length,workingStateKept:true,exactPlaybackEvents:true});
 }
 assert.equal(a.store.get(key),raw);assert.deepEqual(a.writes,[key,key,key,key]);assert.deepEqual(fresh.writes,[]);
 result.push({id:melody.id,notes:melody.notes.length,phraseEnds:melody.phraseEnds,lead:melody.lead,ts:melody.ts,
  auditions:audition?auditions:undefined,distinctRoutes:new Set(rows.map(r=>JSON.stringify([r.chords,r.pedal]))).size,versionBytes:Buffer.byteLength(raw),roundTrips:8,
  allWrittenEventsAndFullPlaybackPreserved:true,chosenGripsPreserved:true,previousVersionLostHarmony:true,
  routes:rows.map(({playback,grips,...r})=>({...r,joins:melody.phraseEnds.map(end=>{const sounding=playback.notes.filter(n=>n.t<end&&n.t+n.d>=end-.0001);return {end,pitches:sounding.map(n=>playback.tuning[n.s]+playback.capo+n.f).sort((a,b)=>a-b)}})}))});
}
console.log(JSON.stringify({method:audition?'Whole-phrase A/B event composition through the actual app builder at 80 BPM clean/pluck. Disposable memory; native playback/audio rendering/listening are separate.':'Actual built engines and own playback-event creator, 80 BPM clean/pluck at fixed note levels. Version storage is disposable in-memory storage. No browser, sound rendering or listening.',baseline:'a26fd16',totals:{melodies:result.length,versions:result.length*4,roundTrips:result.length*8,chosenGrips:result.reduce((n,r)=>n+r.routes.reduce((s,v)=>s+v.shapes,0),0)},examples:audition&&process.argv.includes('--summary')?result.map(({id,notes,phraseEnds,lead,ts,auditions,distinctRoutes})=>({id,notes,phraseEnds,lead,ts,auditions,distinctRoutes})):result},null,2));
