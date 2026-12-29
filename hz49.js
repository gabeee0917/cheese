// Source examples: preserve exact grace pitches, preflight geometry and undo.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const app=require('./harm/research/version-harness.cjs');
const {strain,expectedMelody}=require('./hz44.js');
const score=require('./harm/fixtures/memphis-first-strain.json'),line=strain(score);
const bank=require('./harm/fixtures/familiar-melodies.json').melodies;
const plain=x=>JSON.parse(JSON.stringify(x));
function setup(examples=[line]){const a=app(),{c}=a;c.HZ_FAMILIAR=plain(examples);
 const patch=fs.readFileSync('harm/legacy-patch.js','utf8');
 vm.runInContext(patch.split('\n').find(s=>s.startsWith('function hzPos(')),c);
 vm.runInContext(fs.readFileSync('harm/examples.js','utf8'),c);return a;
}
const events=c=>c.notes.map(n=>({m:c.tuning[n.s]+c.capo+n.f,t:n.t,d:n.d,leg:!!n.x.leg,acc:n.x.acc||0,
 grace:n.x.grace?c.tuning[n.s]+c.capo+n.x.gf:null}));

test('The enlarged 1912 score retains its rising bar-3 slur and bar-4 G, not the earlier transcription',()=>{
 assert.deepEqual(score.bars[2].slice(1,3),[[73,.25,'slur'],[74,.25]]);
 assert.deepEqual(score.bars[3][3],[79,.5]);
 assert.equal(line.notes.length,72);assert.equal(line.notes.filter(n=>n.conn==='tie').length,4);
 assert.equal(line.notes.filter(n=>n.conn==='h').length,8);assert.equal(line.notes.filter(n=>n.graceMidi===79).length,3);
 assert.equal(expectedMelody(line).length,68);assert.equal(line.lead,2);assert.deepEqual(line.phraseEnds,[10,18,26]);
 assert.deepEqual(score.bars[10].at(-1),[65,.125,null,null,.625]);
});
test('The built starter comes from the one verified fixture and leaves all earlier example data exact',()=>{
 const html=fs.readFileSync('current.html','utf8'),embedded=JSON.parse(html.match(/const HZ_FAMILIAR=(.*);\n/)[1]);
 assert.deepEqual(embedded.slice(0,bank.length),bank);assert.equal(embedded.length,bank.length+1);
 const starter=embedded.at(-1);assert.equal(starter.id,line.id);assert.deepEqual(starter.notes,line.notes);
 for(const key of['source','sourceSha256','edition','key','mode','ts','lead','phraseEnds','verification'])assert.deepEqual(starter[key],line[key]);
});
test('The complete written line keeps every pitch, tie, slur, accent and incoming grace through actual playback creation',()=>{
 const {c,hz,writes}=setup(),before=JSON.stringify(line);assert.equal(c.hzLoadExample(line.id),true);
 const creation=c.hzCreation('mel');assert.deepEqual(plain(events(creation)),expectedMelody(line));
 assert.equal(creation.notes.filter(n=>n.x.grace).length,3);
 const held=creation.notes.find(n=>n.t===23.875),arrival=creation.notes.find(n=>n.t===24);
 assert.equal(held.d,.625);assert.notEqual(held.s,arrival.s,'The source tie continues under the new moving note');
 for(const n of hz.notes){assert.equal(c.T[n.s]+n.f,n.m);if(n.graceMidi!=null)assert.equal(c.T[n.s]+n.x.gf,n.graceMidi)}
 assert.equal(JSON.stringify(line),before);assert.equal(writes.length,0);
});
test('Contrasting familiar hymn and carol remain exact through the same loader and player',()=>{
 for(const melody of[bank[1],bank.find(m=>m.id==='jingle-bells-maddock-verse')]){
  const {c,writes}=setup([melody]);assert.equal(c.hzLoadExample(melody.id),true);
  assert.deepEqual(plain(events(c.hzCreation('mel'))),expectedMelody(melody));assert.equal(writes.length,0);
 }
});
test('An earlier accented tied 3–2–1 exercise keeps its written events when an incoming grace is supplied',()=>{
 const m={id:'original-accented-grace-control',key:0,mode:'major',ts:[4,4],lead:0,
  notes:[{m:64,len:1,conn:'tie',acc:2,graceMidi:62},{m:64,len:1},{m:62,len:1},{m:60,len:1}]};
 const {c,writes}=setup([m]);c.hzLoadExample(m.id);assert.deepEqual(plain(events(c.hzCreation('mel'))),expectedMelody(m));assert.equal(writes.length,0);
});
test('Grace placement generalizes through twelve transpositions without shifting either pitch',()=>{
 for(let step=0;step<12;step++){
  const m={id:'original-grace-transposition',key:step,mode:'major',ts:[4,4],lead:0,
   notes:[{m:60+step,len:1,graceMidi:58+step},{m:64+step,len:1,graceMidi:65+step}]};
  const {c}=setup([m]);assert.equal(c.hzLoadExample(m.id),true);
  assert.deepEqual(plain(events(c.hzCreation('mel'))),expectedMelody(m));
 }
});
test('A fitting alternate string is chosen when the nearest melody position cannot carry the grace',()=>{
 const m={id:'original-wide-grace',key:0,mode:'major',ts:[4,4],lead:0,notes:[{m:60,len:1,graceMidi:49}]};
 const {c,hz}=setup([m]);assert.equal(c.hzPos(60,5).s,3);assert.equal(c.hzLoadExample(m.id),true);
 assert.equal(hz.notes[0].s,1);assert.equal(hz.notes[0].f,15);assert.equal(hz.notes[0].x.gf,4);
 assert.deepEqual(plain(events(c.hzCreation('mel'))),expectedMelody(m));
});
test('A continuing written voice cannot be shortened by the next source note taking its string',()=>{
 const m={id:'original-continuing-voice',key:0,mode:'major',ts:[4,4],lead:0,
  notes:[{m:64,len:.5,ring:2},{m:66,len:.5},{m:67,len:1}]};
 const {c,hz,writes}=setup([m]);assert.equal(c.hzLoadExample(m.id),true);
 assert.notEqual(hz.notes[0].s,hz.notes[1].s);assert.deepEqual(plain(events(c.hzCreation('mel'))),expectedMelody(m));
 assert.equal(c.hzCreation('mel').notes[0].d,2);assert.equal(writes.length,0);
});
test('Capo and custom-tuning references use sounding pitches without rewriting the tuning or source',()=>{
 const {c,hz,writes}=setup();hz.tune={name:'Disposable custom tuning',n:[38,45,50,55,59,64],capo:2};
 c.T=hz.tune.n.map(n=>n+hz.tune.capo);const tune=JSON.stringify(hz.tune);
 assert.equal(c.hzLoadExample(line.id),true);assert.deepEqual(plain(events(c.hzCreation('mel'))),expectedMelody(line));
 assert.equal(JSON.stringify(hz.tune),tune);assert.equal(writes.length,0);
});
test('A later unsupported or malformed grace aborts before notes, harmony, history, playback or stores change',()=>{
 for(const grace of[10,NaN,Infinity,62.5,'62']){
  const m={id:'unsupported-grace',key:0,mode:'major',ts:[4,4],lead:0,notes:[{m:64,len:1},{m:60,len:1}]};
  const {c,hz,writes}=setup([m]);c.HZ_FAMILIAR[0].notes[1].graceMidi=grace;hz.playing={keep:true};
  const before=JSON.stringify(hz);assert.equal(c.hzLoadExample(m.id),false);assert.equal(JSON.stringify(hz),before);assert.equal(writes.length,0);
 }
});
test('Loaded grace metadata is an independent copy and undo/redo retain the exact earlier line and harmony',()=>{
 const m={id:'original-grace-copy',key:0,mode:'major',ts:[4,4],lead:0,notes:[{m:64,len:1,graceMidi:62,x:{future:{keep:true}}}]};
 const {c,hz,writes}=setup([m]),before=c.hzStateK(null,null,true);c.hzLoadExample(m.id);const loaded=c.hzStateK(null,null,true);
 c.hzUndoStep();assert.equal(c.hzStateK(null,null,true),before);c.hzRedoStep();assert.equal(c.hzStateK(null,null,true),loaded);
 hz.notes[0].x.future.keep=false;assert.equal(c.HZ_FAMILIAR[0].notes[0].x.future.keep,true);assert.equal(writes.length,0);
});
test('The source-bar reader retains initial and internal rests, ties, accents and grace pitches without input mutation',()=>{
 const code="import json,sys;from harm.score_examples import expand_score;s=json.load(sys.stdin);before=json.dumps(s);r=expand_score(s);assert json.dumps(s)==before;print(json.dumps(r))";
 const source={id:'original-source-reader',ts:[2,4],lead:1,phraseEnds:[5],bars:[[[null,.5],[60,.5],[62,1,'tie']],[[62,1],[null,.5],[64,.5,65,2]]]};
 const out=JSON.parse(execFileSync('python3',['-c',code],{input:JSON.stringify(source),encoding:'utf8'}));
 assert.equal(out.lead,1.5);assert.deepEqual(out.notes,[{m:60,len:.5},{m:62,len:1,conn:'tie'},{m:62,len:1,gap:.5},{m:64,len:.5,graceMidi:65,acc:2}]);
 for(const bad of[{...source,bars:[[[60,1]]]}, {...source,bars:[[[60,2,'tie']],[[62,2]]]}]){
  assert.throws(()=>execFileSync('python3',['-c',code],{input:JSON.stringify(bad),encoding:'utf8',stdio:['pipe','pipe','pipe']}));
 }
});
