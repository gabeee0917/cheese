// Full-phrase source fingering, incoming graces, independent sustains and old inputs.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const app=require('./harm/research/version-harness.cjs'),reach=require('./harm/research/source-reach.cjs');
const {strain,expectedMelody}=require('./hz44.js'),line=strain(require('./harm/fixtures/memphis-first-strain.json'));
const bank=require('./harm/fixtures/familiar-melodies.json').melodies,plain=x=>JSON.parse(JSON.stringify(x));
const engine=require('./harm/research/engine-harness.cjs');
function setup(m){const a=app(),{c}=a;c.HZ_FAMILIAR=plain([m]);vm.runInContext(fs.readFileSync('harm/legacy-patch.js','utf8').split('\n').find(s=>s.startsWith('function hzPos(')),c);vm.runInContext(fs.readFileSync('harm/examples.js','utf8'),c);return a}
const original=notes=>({id:'disposable-held-voice',key:0,mode:'major',ts:[4,4],lead:1,notes});
const events=c=>c.notes.map(n=>({m:c.tuning[n.s]+c.capo+n.f,t:n.t,d:n.d,leg:!!n.x.leg,acc:n.x.acc||0,grace:n.x.grace?c.tuning[n.s]+c.capo+n.x.gf:null}));
function loaded(a,m){assert.equal(a.c.hzLoadExample(m.id),true);const c=a.c.hzCreation('mel');assert.deepEqual(plain(events(c)),expectedMelody(m));return c}

test('The 1912 closing grace and both written voices fit four frets without losing a pitch or sustain',()=>{
 const a=setup(line),c=loaded(a,line),audit=reach(c,{source:line});assert.equal(audit.maxSpan,4);assert.deepEqual(audit.collisions,[]);
 const held=c.notes.find(n=>n.t===23.875);assert.equal(held.d,.625);assert.equal(held.s,2);assert.equal(held.f,15);
 assert.equal(a.hz.notes[65].s,a.hz.notes[66].s);assert.equal(a.hz.notes[65].f,15);assert.equal(a.hz.notes[66].f,12);
 for(let i=65;i<=69;i++)assert.ok(Math.abs(a.hz.notes[i].f-a.hz.notes[i-1].f)<=5,'The short-slur and held-voice joins avoid the interim seven-fret jump');
 assert.equal(c.notes.filter(n=>n.x.grace).length,3);assert.equal(a.writes.length,0);
});
test('The same fixed blues phrase retains its reach at slow, normal and fast playback rates',()=>{
 const a=setup(line),c=loaded(a,line);for(const bpm of[40,80,160,600])for(const speed of[.5,.75,1]){
  const audit=reach({...c,bpm},{source:line,speed});assert.ok(audit.maxSpan<=4,JSON.stringify({bpm,speed,audit}));assert.deepEqual(audit.collisions,[]);
 }
});
test('A late uniquely placed note can move an earlier sustain instead of choking or rejecting it',()=>{
 const m=original([{m:64,len:.5,ring:2},{m:84,len:1.5}]),a=setup(m),c=loaded(a,m);
 assert.equal(c.notes[0].d,2);assert.notEqual(c.notes[0].s,c.notes[1].s);assert.ok(reach(c,{source:m}).maxSpan<=4);
});
test('A hold ending before the main note still reserves its string during the incoming grace',()=>{
 const m=original([{m:79,len:.5,ring:1},{m:77,len:.5,gap:.125},{m:77,len:1,graceMidi:78}]);
 const a=setup(m),c=loaded(a,m);const audit=reach({...c,bpm:160},{source:m});assert.deepEqual(audit.collisions,[]);assert.ok(audit.maxSpan<=4);
});
test('A hold released before the largest grace window permits the string to be reused',()=>{
 const m=original([{m:84,len:.5,ring:.55},{m:65,len:.5,gap:.5},{m:82,len:1,graceMidi:84}]);
 const a=setup(m);loaded(a,m);assert.equal(a.hz.notes[0].s,5);assert.equal(a.hz.notes[2].s,5);
});
test('Open strings do not add a fretted-hand stretch',()=>{
 const m=original([{m:40,len:.5,ring:2},{m:84,len:1.5}]),a=setup(m),c=loaded(a,m);assert.equal(reach(c,{source:m}).maxSpan,0);
});
test('Short slurs and tied fragments retain their string when an overlap is refingered',()=>{
 const m=original([{m:64,len:.25,conn:'tie',ring:2},{m:64,len:.25},{m:82,len:.5,conn:'h'},{m:84,len:1}]),a=setup(m),c=loaded(a,m);
 assert.equal(a.hz.notes[0].s,a.hz.notes[1].s);assert.equal(a.hz.notes[2].s,a.hz.notes[3].s);assert.equal(c.notes[1].x.leg,true);assert.ok(reach(c,{source:m}).maxSpan<=4);
});
test('All twelve in-range transpositions preserve the fixed source and check the complete authored phrase',()=>{
 for(let step=-6;step<=5;step++){const m=plain(line);m.key=(m.key+step+12)%12;m.notes.forEach(n=>{n.m+=step;if(n.graceMidi!=null)n.graceMidi+=step});
  const a=setup(m),c=loaded(a,m);const audit=reach(c,{source:m});assert.ok(audit.maxSpan<=4,JSON.stringify({step,audit}));assert.deepEqual(audit.collisions,[]);
 }
});
test('The existing five starters retain their complete earlier note objects, including string choices',()=>{
 const hashes=['d94ab4afe1eba8d8e5bf5522cfe6757f956e2a1ffb6eaedc6bc9952783440bc7','21607c1236c7346c94120f63b32c13a30d3072b07d4b6e0499a43b430b6c8983','84040d518f99006202eb97021c954027c7fcd37443eab6caa246992b1aa7f440','7225895467b05d96dbc74cccdb2ff711b899fd8ed8caade841dbd5ecf414ad99','1e284ce4f792235f6ecaef5e4d02c45b007532d0238c4b53273107434bf3c444'];
 bank.forEach((m,i)=>{const a=setup(m),notes=a.c.hzSourceNotes(m);assert.equal(crypto.createHash('sha256').update(JSON.stringify(notes)).digest('hex'),hashes[i]);loaded(a,m)});
});
test('The earlier accented tied 3–2–1 cadence keeps all written events, rests and note metadata',()=>{
 const m=original([{m:64,len:1,conn:'tie',acc:2,x:{future:{keep:true}}},{m:64,len:1,gap:.5},{m:62,len:1},{m:60,len:2}]),a=setup(m);loaded(a,m);
 assert.equal(a.hz.notes[0].x.future.keep,true);assert.equal(a.hz.notes[1].gap,.5);assert.equal(a.writes.length,0);
});
test('Custom tuning and capo are honored by the overlap search without being rewritten',()=>{
 const a=setup(line);a.hz.tune={name:'Disposable alternate',n:[38,43,48,53,57,62],capo:2};a.c.T=a.hz.tune.n.map(n=>n+2);
 const before=JSON.stringify(a.hz.tune),c=loaded(a,line);assert.ok(reach(c,{source:line}).maxSpan<=4);assert.equal(JSON.stringify(a.hz.tune),before);
});
test('An impossible independent voice fails whole-line preflight before any editor, history, playback or storage mutation',()=>{
 const m=original([{m:64,len:1},{m:84,len:.5,ring:2},{m:83,len:1.5,graceMidi:84}]),a=setup(m);a.hz.playing={keep:true};
 const before=JSON.stringify(a.hz);assert.equal(a.c.hzLoadExample(m.id),false);assert.equal(JSON.stringify(a.hz),before);assert.equal(a.writes.length,0);
});
test('Undo and Redo retain the earlier harmony and the newly refingered source independently',()=>{
 const a=setup(line),before=a.c.hzStateK(null,null,true),sourceBefore=JSON.stringify(line);loaded(a,line);const after=a.c.hzStateK(null,null,true);
 a.c.hzUndoStep();assert.equal(a.c.hzStateK(null,null,true),before);a.c.hzRedoStep();assert.equal(a.c.hzStateK(null,null,true),after);
 a.hz.notes[0].acc=2;assert.equal(JSON.stringify(line),sourceBefore);assert.equal(a.writes.length,0);
});
function arrange(m){const e=engine(),a=e.api;
 for(const[k,v]of Object.entries({hzKey:String(m.key),hzMode:m.mode,hzVocab:'sevenths',hzEnding:'home',hzRhythm:'beat2bar',hzBpm:'80',hzPos:'any'}))e.document.getElementById(k).value=v;e.document.getElementById('hzOpen').checked=true;
 Object.assign(a.hz,{notes:a.hzSourceNotes(m),lead:m.lead,ts:m.ts,arr:'smart',voice:'top',style:'diatonic',view:{tone:'clean',strum:'pluck',ringAll:false},tune:{name:'Standard',n:[40,45,50,55,59,64],capo:0}});
 const o=a.hzStyleOptions('diatonic',a.hzSegments(),2)[0];a.hzArrange(o);return {e,a,o,c:a.hzCreation('full',o)};
}
test('The actual arrangement adapter respects a written sustain at its first attack, avoiding the old-string unison',()=>{
 const {a,o,c}=arrange(line),held=c.notes.find(n=>n.ni===67),shape=o.slots.flatMap(s=>s.shapes)[67];
 assert.equal(shape.mel,held.s);assert.equal(shape.frets[held.s],held.f);assert.equal(a.hz.notes[67].s,held.s);
 assert.ok(!c.notes.some(n=>n.chord&&n.t===held.t&&c.tuning[n.s]+n.f===65));assert.deepEqual(plain(events({...c,notes:c.notes.filter(n=>!n.chord)})),expectedMelody(line));
 const audit=reach(c,{source:line,includeChords:true,from:23.875,to:24.5});assert.ok(audit.maxSpan<=4);assert.deepEqual(audit.collisions,[]);
 const shapes=o.slots.flatMap(s=>s.shapes);for(let i=0;i<a.hz.notes.length;i++)if(a.hz.notes[i].conn==='h'||a.hz.notes[i-1]?.conn==='h'||a.hz.notes[i].x?.grace)assert.equal(shapes[i].mel,a.hz.notes[i].s);
 assert.ok(reach(c,{source:line,includeChords:true,from:23.375,to:23.875}).maxSpan<=4);
});
test('The same adapter rule protects an original held E4 from its first attack, not only later notes',()=>{
 const m=original([{m:64,len:.5,ring:2},{m:67,len:.5},{m:69,len:1}]),{a,o,c}=arrange(m),shape=o.slots.flatMap(s=>s.shapes)[0],n=a.hz.notes[0];
 assert.equal(shape.mel,n.s);assert.equal(shape.frets[n.s],n.f);assert.ok(!c.notes.some(q=>q.chord&&q.t===m.lead&&c.tuning[q.s]+q.f===64));
 assert.equal(c.notes.find(q=>!q.chord).d,2);
});
test('Existing saved arrangement choices still bypass generation and retain their exact frets',()=>{
 const m=original([{m:64,len:.5,ring:2},{m:67,len:.5},{m:69,len:1}]),{a,o}=arrange(m);
 o.saved=true;o.savedArr='smart';o.slots.forEach(s=>{s.savedShapes=plain(s.shapes)});
 const old=o.slots[0].savedShapes[0];old.frets=[null,null,null,9,null,null];old.mel=3;old.key='retained-user-choice';
 const expected=plain(o.slots.map(s=>s.savedShapes));a.hzArrange(o);assert.deepEqual(plain(o.slots.map(s=>s.shapes)),expected);
});
