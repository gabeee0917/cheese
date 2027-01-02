// Actual adapter/search contract, tied playback and saved-choice compatibility.
const test=require('node:test'),assert=require('node:assert/strict');
const engine=require('./harm/research/engine-harness.cjs');
const {strain,expectedMelody,melodyEvents}=require('./hz44.js');
const plain=x=>JSON.parse(JSON.stringify(x));
const tied=()=>[{m:62,s:4,f:3,len:1,conn:'tie',acc:2},{m:62,s:4,f:3,len:1},{m:60,s:4,f:1,len:1}];
function setup(notes=tied(),options={}){
 const e=engine(),a=e.api,frames=[],A=e.context.window.GuitarLabArrange,arrange=A.arrange;
 for(const[k,v]of Object.entries({hzKey:'0',hzMode:'major',hzRhythm:'beat2bar',hzVocab:'sevenths',hzEnding:'home',hzBpm:'80',hzPos:'any'}))e.document.getElementById(k).value=v;
 e.document.getElementById('hzOpen').checked=true;
 Object.assign(a.hz,{notes,lead:0,ts:[4,4],arr:'smart',voice:'top',style:'diatonic',view:{tone:'clean',strum:'pluck',ringAll:false},tune:{name:'Standard',n:[40,45,50,55,59,64],capo:0}});
 const opt={segs:[{start:0,notes,beat:0,beats:notes.reduce((s,n)=>s+n.len+(n.gap||0),0)}],slots:[{ch:{r:0,q:'maj7'},alts:[]}],...options};
 A.arrange=input=>{frames.push(plain(input));return arrange(input)};
 const run=()=>{a.hzArrange(opt);return a.hzCreation('full',opt)};
 return {e,a,opt,frames,run,arrange};
}
test('Every tied head uses the first sounding string, with a single exact playback event',()=>{
 const x=setup(),before=JSON.stringify(x.a.hz.notes),c=x.run(),sh=x.opt.slots[0].shapes;
 assert.equal(x.frames[0].notes[0].melS,4);assert.equal(x.frames[0].notes[1].melS,4);
 assert.equal(sh[0].mel,4);assert.equal(sh[1].mel,4);const n=c.notes.filter(n=>!n.chord);
 assert.equal(n[0].d,2);assert.equal(n[0].s,4);assert.equal(n[0].x.acc,2);assert.equal(n.length,2);
 assert.ok(!c.notes.some(n=>n.chord&&n.t<2&&n.s!==4&&c.tuning[n.s]+n.f===62));assert.equal(JSON.stringify(x.a.hz.notes),before);
});
test('A multi-head tie retains its first string even when later written positions differ',()=>{
 const notes=tied();notes[1]={...notes[1],s:3,f:7,conn:'tie'};notes.splice(2,0,{m:62,s:2,f:12,len:.5});
 const x=setup(notes),before=JSON.stringify(notes),c=x.run();assert.deepEqual(x.frames[0].notes.slice(0,3).map(n=>n.melS),[4,4,4]);
 assert.equal(c.notes.filter(n=>!n.chord)[0].d,2.5);assert.equal(JSON.stringify(notes),before);
});
test('Separate tied groups have separate anchors and legacy tie booleans remain readable',()=>{
 const notes=[...tied().slice(0,2),{m:67,s:5,f:3,len:.5,tie:true},{m:67,s:5,f:3,len:1}];
 const x=setup(notes);x.run();assert.deepEqual(x.frames[0].notes.map(n=>n.melS),[4,4,5,5]);
});
test('Repeated attacks and different-pitch connections are not mistaken for sustained ties',()=>{
 for(const notes of[tied().map(({conn,...n})=>n),[{...tied()[0]},{m:64,s:5,f:0,len:1}]]){
  const x=setup(notes);x.run();assert.ok(x.frames[0].notes.every(n=>n.melS==null));
 }
});
test('Explicit voice, position and physical-technique choices keep the earlier path',()=>{
 for(const voice of['mid','low']){const x=setup();x.a.hz.voice=voice;x.run();assert.ok(x.frames[0].notes.every(n=>n.melS==null));}
 const pos=setup();pos.e.document.getElementById('hzPos').value='high';pos.run();assert.ok(pos.frames[0].notes.every(n=>n.melS==null));
 const lock=setup(tied(),{voiceLocks:{1:'mid'}});lock.run();assert.ok(lock.frames[0].notes.every(n=>n.melS==null));
 for(const extra of[{bend:2},{vib:1},{x:{grace:true,gf:4}},{x:{harm:'N'}},{x:{dead:true}},{ph:true},{x:{futureTechnique:true}}]){
  const notes=tied();Object.assign(notes[0],extra);const x=setup(notes);x.run();
  // Some techniques already pin their own head; this rule must not pin the continuation.
  assert.equal(x.frames[0].notes[1].melS,undefined,JSON.stringify(extra));
 }
});
test('Existing written voices and their string constraints are never overwritten',()=>{
 const notes=tied();notes[1]={...notes[1],s:3,f:7,with:[{s:0,f:0,m:40,len:.5}]};const x=setup(notes);x.run();
 assert.equal(x.frames[0].notes[0].melS,undefined);assert.equal(x.frames[0].notes[1].melS,3);
 assert.deepEqual(x.frames[0].notes[1].fix,[{s:0,f:0,m:40}]);
});
test('The anchor uses the active tuning and capo, retaining the written rest and attack',()=>{
 const notes=tied();notes[1].gap=.5;const x=setup(notes),tu={name:'Disposable',n:[38,43,48,53,57,62],capo:2};x.a.hz.tune=tu;
 x.e.C.TUNING.splice(0,6,...tu.n.map(n=>n+tu.capo));const before=JSON.stringify({notes,tu}),c=x.run();
 assert.equal(c.tuning[c.notes[0].s]+c.capo+c.notes[0].f,62);assert.equal(c.notes.filter(n=>!n.chord)[1].t,2.5);
 assert.equal(JSON.stringify({notes,tu}),before);assert.equal(x.frames[0].notes[0].melS,4);
});
test('An earlier explicit grip lock is honored by the original search when necessary',()=>{
 const notes=tied();notes[0].s=notes[1].s=3;notes[0].f=notes[1].f=7;
 const x=setup(notes);x.run();const inp=x.frames[0],old=x.arrange({...inp,notes:inp.notes.map(({fix,melS,...n})=>n)}),key=old.shapes[0].key;
 assert.notEqual(old.shapes[0].mel,3,'The earlier locked grip conflicts with the new tie anchor');
 x.opt.locks={0:key};x.frames.length=0;x.run();assert.equal(x.opt.slots[0].shapes[0].key,key);assert.deepEqual(x.opt.locks,{0:key});assert.equal(x.frames.length,2);
});
test('A newly chosen anchored grip stays locked when compared with the original search',()=>{
 const notes=tied();notes[0].s=notes[1].s=3;notes[0].f=notes[1].f=7;
 const x=setup(notes);x.run();const key=x.opt.slots[0].shapes[0].key;assert.equal(x.opt.slots[0].shapes[0].mel,3);x.opt.locks={0:key};x.frames.length=0;x.run();
 assert.equal(x.opt.slots[0].shapes[0].key,key);assert.equal(x.frames.length,2);
});
test('Saved grips bypass the new search and retain both older playback formats exactly',()=>{
 const x=setup();x.run();const inp=x.frames[0],old=x.arrange({...inp,notes:inp.notes.map(({fix,melS,...n})=>n)});
 old.shapes.forEach((s,ni)=>s.ni=ni);
 x.opt.slots[0].shapes=plain(old.shapes);x.opt.saved=true;x.opt.savedArr='smart';x.opt.slots[0].savedShapes=plain(old.shapes);
 for(const flag of[undefined,true]){if(flag===undefined)delete x.opt.melodyOnGrip;else x.opt.melodyOnGrip=flag;
  const before=plain(x.a.hzCreation('full',x.opt));x.frames.length=0;x.a.hzArrange(x.opt);
  assert.equal(x.frames.length,0);assert.deepEqual(plain(x.a.hzCreation('full',x.opt)),before);assert.deepEqual(plain(x.opt.slots[0].shapes),plain(old.shapes));
 }
});
test('Unpitched events and written frets outside the search range are left to the existing path',()=>{
 for(const notes of[[{m:null,s:0,f:0,len:1,conn:'tie',x:{dead:true}},{m:null,s:0,f:0,len:1,x:{dead:true}}],[{m:80,s:3,f:25,len:1,conn:'tie'},{m:80,s:3,f:25,len:1}]]){
  const x=setup(notes);x.run();assert.ok(x.frames[0].notes.every(n=>n.melS==null));
 }
});
test('A failed constrained search retains the existing valid arrangement',()=>{
 const x=setup(),A=x.e.context.window.GuitarLabArrange,original=A.arrange;let tries=0;
 A.arrange=input=>++tries===1?null:original(input);x.run();assert.equal(tries,2);assert.ok(x.opt.arr);assert.ok(x.opt.slots[0].shapes.length);
 assert.ok(x.frames[0].notes.every(n=>n.melS==null));
});
test('Already correct tied grips retain the exact original search result',()=>{
 const x=setup();x.run();const inp=x.frames.at(-1),original=x.arrange(inp);assert.deepEqual(plain(x.opt.slots[0].shapes),plain(original.shapes.map((s,ni)=>({...s,ni}))));
});
const bank=require('./harm/fixtures/familiar-melodies.json').melodies;
const cases=[strain(require('./harm/fixtures/memphis-first-strain.json')),strain(require('./harm/fixtures/handy-first-strain.json')),bank[1],bank.find(m=>m.id==='jingle-bells-maddock-verse'),{id:'earlier-tied-cadence',key:0,mode:'major',ts:[4,4],lead:0,notes:[{m:64,len:1,conn:'tie',acc:2},{m:64,len:1},{m:62,len:1},{m:60,len:2}]}];
test('Thirty fixed source settings preserve every melody event and the written source objects',()=>{
 const e=engine(),a=e.api;
 for(const m of cases)for(const [i,style]of['diatonic','borrowed','chromatic','jazz','pedal','borrowed'].entries()){
  for(const[k,v]of Object.entries({hzKey:String(m.key),hzMode:m.mode,hzVocab:'sevenths',hzEnding:'home',hzRhythm:'beat2bar',hzBpm:'80',hzPos:'any'}))e.document.getElementById(k).value=v;e.document.getElementById('hzOpen').checked=true;
  Object.assign(a.hz,{notes:a.hzSourceNotes(m),lead:m.lead,ts:m.ts,arr:'smart',voice:'top',style,view:{tone:'clean',strum:'pluck',ringAll:false},tune:{name:'Standard',n:[40,45,50,55,59,64],capo:0}});
  const opt=(style==='pedal'?a.pedalOpts(a.hzSegments()):a.hzStyleOptions(style,a.hzSegments(),2))[i===5?1:0],before=JSON.stringify(a.hz.notes);a.hzArrange(opt);
  assert.deepEqual(plain(melodyEvents(a.hzCreation('full',opt))),expectedMelody(m));assert.equal(JSON.stringify(a.hz.notes),before);assert.ok(opt.slots.every(s=>s.shapes));
 }
});
