// Chosen-grip playback and compatibility, using the actual built/source functions.
const test=require('node:test'),assert=require('node:assert/strict');
const app=require('./harm/research/version-harness.cjs'),engine=require('./harm/research/engine-harness.cjs');
const {strain,expectedMelody,melodyEvents}=require('./hz44.js'),plain=x=>JSON.parse(JSON.stringify(x));
function setup(note={m:62,s:4,f:3,len:1}){
 const a=app();a.hz.notes=[note];const o=a.c.choose();o.melodyOnGrip=true;
 o.slots[0].shapes=[{frets:[null,3,2,7,1,null],mel:3,kind:'full',held:[]}];return {...a,o};
}
test('A generated melody moves once to its chosen grip, retaining the other chord voice on the old string',()=>{
 const {c,hz,o}=setup(),before=JSON.stringify({notes:hz.notes,o}),full=c.hzCreation('full',o);
 const mel=full.notes.find(n=>!n.chord);assert.equal(mel.s,3);assert.equal(mel.f,7);
 assert.equal(full.notes.filter(n=>full.tuning[n.s]+n.f===62).length,1);
 assert.ok(full.notes.some(n=>n.chord&&n.s===4&&n.f===1));assert.equal(JSON.stringify({notes:hz.notes,o}),before);
});
test('Old saved arrangements without the optional setting retain the exact legacy playback',()=>{
 const {c,o}=setup();delete o.melodyOnGrip;const legacy=plain(c.hzCreation('full',o));
 assert.equal(legacy.notes.find(n=>!n.chord).s,4);assert.equal(legacy.notes.filter(n=>legacy.tuning[n.s]+n.f===62).length,2);
 o.melodyOnGrip=false;assert.deepEqual(plain(c.hzCreation('full',o)),legacy);
});
test('Notes-only mode and let-ring playback keep the authored physical notes',()=>{
 const {c,hz,o}=setup();assert.equal(c.hzCreation('mel',o).notes[0].s,4);
 hz.view.ringAll=true;assert.equal(c.hzCreation('full',o).notes.find(n=>!n.chord).s,4);
 hz.view.ringAll=false;o.slots[0].shapes[0].notesOnly=true;const full=c.hzCreation('full',o);
 assert.equal(full.notes[0].s,4);assert.equal(full.notes.length,1);
});
test('The exact authored event survives, including rest, attack level and staccato',()=>{
 const n={m:62,s:4,f:3,len:.5,gap:.25,vel:.63,acc:2,st:true}, {c,o}=setup(n);
 const before=plain(c.hzCreation('mel').notes[0]),after=plain(c.hzCreation('full',o).notes[0]);
 assert.deepEqual({...after,s:before.s,f:before.f},before);
});
test('String-dependent techniques, unknown techniques, explicit voices and long sustains stay written',()=>{
 for(const extra of[{bend:2},{vib:1},{slin:'b'},{slout:'u'},{ph:true},{ring:2},{conn:'tie'},{conn:'h'},{conn:'sl'},{conn:'ss'},
  {x:{grace:true,gf:5}},{x:{harm:'N'}},{x:{dead:true}},{x:{perc:true}},{x:{futureTechnique:true}},{with:[{s:2,f:12,len:1}]}]){
  const {c,o}=setup({m:62,s:4,f:3,len:1,...extra});assert.equal(c.hzCreation('full',o).notes[0].s,4,JSON.stringify(extra));
 }
});
test('Incoming legato and tie endpoints retain their source string',()=>{
 for(const conn of['h','sl','ss','tie']){const {c,hz,o}=setup();hz.notes.unshift({m:60,s:4,f:1,len:.5,conn});
  o.slots[0].shapes.unshift({frets:[null,null,null,null,1,null],mel:4,kind:'single'});
  assert.equal(c.hzCreation('full',o).notes.find(n=>n.ni===1).s,4);
 }
});
test('An overlapping authored voice on the target string blocks a move; a released voice permits it',()=>{
 for(const duration of[1.5,.5]){const {c,hz,o}=setup();hz.notes.unshift({m:67,s:5,f:3,len:.5,with:[{s:3,f:5,len:duration}]});
  o.slots[0].shapes.unshift({frets:[null,null,null,5,null,3],mel:5,kind:'full'});
  assert.equal(c.hzCreation('full',o).notes.find(n=>n.ni===1).s,duration>1?4:3);
 }
});
test('Intentional authored unisons are retained independently of generated melody doubling',()=>{
 const {c,o}=setup({m:62,s:4,f:3,len:1,with:[{s:3,f:7,m:62,len:1}]});
 assert.equal(c.hzCreation('full',o).notes.filter(n=>!n.chord&&n.f+c.hzTuning().n[n.s]===62).length,2);
});
test('An incoming grace reserves its string before the next written main onset',()=>{
 const {c,hz,o}=setup();hz.notes.push({m:64,s:3,f:9,len:1,x:{grace:true,gf:10}});
 o.slots[0].shapes.push({frets:[null,null,null,9,null,null],mel:3,kind:'single'});
 assert.equal(c.hzCreation('full',o).notes[0].s,4);
});
test('Invalid, octave-shifted and mismatched grip pitches cannot rewrite a melody',()=>{
 for(const change of[{mel:6},{mel:3,frets:[null,null,null,19,1,null]},{mel:3,frets:[null,null,null,-1,1,null]},{mel:3,frets:[null,null,null,null,1,null]}]){
  const {c,o}=setup();Object.assign(o.slots[0].shapes[0],change);assert.equal(c.hzCreation('full',o).notes[0].s,4);
 }
});
test('Captured A/B sources honor their own tuning and capo without loading the editor',()=>{
 const {c,hz,o}=setup();const source={notes:[{m:64,s:4,f:3,len:1}],lead:1,ts:[3,4],bpm:100,
  tune:{name:'Disposable capo',n:[40,45,50,55,59,64],capo:2},view:{ringAll:false,strum:'pluck',tone:'clean'}};
 const before=JSON.stringify(hz),creation=c.hzCreation('full',o,source);assert.equal(creation.notes[0].s,3);
 assert.equal(creation.tuning[3]+creation.capo+creation.notes[0].f,64);assert.equal(JSON.stringify(hz),before);
});
test('New saved versions retain the setting; old versions stay readable and malformed settings are rejected',()=>{
 const {c,o}=setup();const state=c.hzVerState(),read=c.hzVerRead(state);assert.equal(read.harmony.option.melodyOnGrip,true);
 delete read.harmony.option.melodyOnGrip;assert.ok(c.hzVerRead(JSON.stringify(read)));
 read.harmony.option.melodyOnGrip='true';assert.equal(c.hzVerRead(JSON.stringify(read)),null);
 assert.equal(o.melodyOnGrip,true);
});
const bank=require('./harm/fixtures/familiar-melodies.json').melodies;
const regression={id:'earlier-tied-cadence',key:0,mode:'major',ts:[4,4],lead:0,notes:[{m:64,len:1,conn:'tie',acc:2},{m:64,len:1},{m:62,len:1},{m:60,len:2}]};
test('All 24 familiar/control routes preserve source events; saved choices exactly match the baseline',()=>{
 const baseline=process.env.HZ53_BASELINE_ROOT,runtimes=new Map();let changed=0;
 for(const m of[strain(require('./harm/fixtures/memphis-first-strain.json')),bank[1],bank[2],regression])for(const [route,style] of['diatonic','borrowed','chromatic','jazz','pedal','borrowed'].entries()){
  function run(root){if(!runtimes.has(root))runtimes.set(root,engine(root?{root}:{}));const e=runtimes.get(root),a=e.api;
   for(const[k,v]of Object.entries({hzKey:String(m.key),hzMode:m.mode,hzVocab:'sevenths',hzEnding:'home',hzRhythm:'beat2bar',hzBpm:'80',hzPos:'any'}))e.document.getElementById(k).value=v;e.document.getElementById('hzOpen').checked=true;
   Object.assign(a.hz,{notes:a.hzSourceNotes(m),lead:m.lead,ts:m.ts,arr:'smart',voice:'top',style,view:{tone:'clean',strum:'pluck',ringAll:false},tune:{name:'Standard',n:[40,45,50,55,59,64],capo:0}});
   const o=(style==='pedal'?a.pedalOpts(a.hzSegments()):a.hzStyleOptions(style,a.hzSegments(),2))[route===5?1:0];a.hzArrange(o);return{a,o};}
  const {a,o}=run();const before=JSON.stringify(a.hz.notes),full=a.hzCreation('full',o);assert.equal(o.melodyOnGrip,true);
  assert.deepEqual(plain(melodyEvents(full)),expectedMelody(m));assert.equal(JSON.stringify(a.hz.notes),before);
  o.melodyOnGrip=false;const legacy=a.hzCreation('full',o);changed+=full.notes.filter(n=>!n.chord&&n.s!==legacy.notes.find(q=>q.ni===n.ni&&!q.chord)?.s).length;
  if(baseline){const b=run(baseline),saved=plain(b.o);saved.saved=true;saved.savedArr='smart';saved.slots.forEach(s=>s.savedShapes=plain(s.shapes));
   for(const flag of[undefined,false,true]){if(flag==null){delete saved.melodyOnGrip;delete b.o.melodyOnGrip}else{saved.melodyOnGrip=flag;b.o.melodyOnGrip=flag}
    a.hzArrange(saved);assert.deepEqual(plain(saved.slots.map(s=>s.shapes)),plain(b.o.slots.map(s=>s.shapes)));assert.deepEqual(plain(a.hzCreation('full',saved)),plain(b.a.hzCreation('full',b.o)));}}
 }
 assert.ok(changed>0);
});
