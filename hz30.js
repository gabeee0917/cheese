// The pedal bass is fretted with the same hand as the melody. Open strings need no finger span.
// Tests the actual arrangement module with a small theory double; the research audit uses real built core data.
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const melodies=require('./harm/fixtures/familiar-melodies.json').melodies;
function engine(){const core={TUNING:[40,45,50,55,59,64],
 CHORDS:{maj:['1','3','5'],min:['1','♭3','5'],maj7:['1','3','5','7'],m7b5:['1','♭3','♭5','♭7']},
 DEG:{'1':0,'♭3':3,'3':4,'♭5':6,'5':7,'♭7':10,'7':11},degreeName:n=>String(n),chordName:(r,q)=>r+q};
 const ctx=vm.createContext({window:{GuitarLabCore:core}});vm.runInContext(fs.readFileSync('harm/arrange.js','utf8'),ctx);
 return {api:ctx.window.GuitarLabArrange,core};
}
const span=frets=>{const f=frets.filter(x=>x>0);return f.length?Math.max(...f)-Math.min(...f):0};
for(const melody of melodies)test(melody.title+': fretted pedal bass stays within four frets of the other fingers',()=>{
 const {api,core}=engine(),notes=JSON.parse(JSON.stringify(melody.notes)),before=JSON.stringify(notes);
 for(const pedal of [melody.key,(melody.key+7)%12])for(const texture of ['smart','full','shell']){
  const out=api.arrange({notes,slots:[{r:melody.key,q:'maj7'}],segOf:notes.map((_,k)=>({i:0,k})),
   K:melody.key,mode:'major',texture,voice:'top',tuning:core.TUNING,pedal,open:true});
  assert.ok(out);assert.equal(out.shapes.length,notes.length);
  out.shapes.forEach((s,i)=>{assert.ok(span(s.frets)<=4,JSON.stringify(s.frets));
   assert.equal(core.TUNING[s.mel]+s.frets[s.mel],notes[i].m);
   const pitches=s.frets.flatMap((f,k)=>f==null?[]:[core.TUNING[k]+f]);assert.equal(Math.max(...pitches),notes[i].m);
  });
  out.alts.flat().forEach(s=>assert.ok(span(s.frets)<=4));
 }
 assert.equal(JSON.stringify(notes),before);
});
test('Reach checking includes pedal frets in transposed keys and a capo tuning',()=>{
 const {api,core}=engine();
 for(let shift=0;shift<6;shift++)for(const capo of [0,2]){
  const T=core.TUNING.map(m=>m+capo),m=74+shift,ch={r:(7+shift)%12,q:'maj7'};
  const shapes=api.shapesFor(ch,m,'full',{T,open:true,pedal:ch.r},'top');assert.ok(shapes.length);
  shapes.forEach(s=>assert.ok(span(s.frets)<=4));
 }
});
test('A wide voicing explicitly written by the player remains unchanged',()=>{
 const {api,core}=engine(),note={m:74,len:1,melS:5,fix:[{m:43,s:0,f:3}]},before=JSON.stringify(note);
 const out=api.arrange({notes:[note],slots:[{r:7,q:'maj7'}],segOf:[{i:0,k:0}],K:7,mode:'major',
  texture:'smart',voice:'top',tuning:core.TUNING,open:true,pedal:7});
 assert.ok(out);assert.equal(out.shapes[0].frets[0],3);assert.equal(out.shapes[0].frets[5],10);
 assert.equal(out.shapes[0].kind,'yours');assert.equal(JSON.stringify(note),before);
});
