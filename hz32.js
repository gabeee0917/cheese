// Bass-register movement is a separate soft preference, not a ban on deliberate leaps.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('harm/arrange.js','utf8'),ctx=vm.createContext({});
vm.runInContext(source.split('\n').find(l=>l.startsWith('function bassMove(')),ctx);
vm.runInContext(source.split('\n').find(l=>l.startsWith('function bassAfter(')),ctx);
const shape=(bass,voice='top')=>({bass:voice==='low'?null:bass,inner:[bass,59,66],voice});
test('A bass octave is register movement even when its pitch class stays the same',()=>{
 assert.ok(ctx.bassMove(shape(43),shape(55))>ctx.bassMove(shape(43),shape(43)));
});
test('Ordinary fourths and fifths receive no extra register penalty',()=>{
 for(const d of [-7,-5,0,5,7])assert.equal(ctx.bassMove(shape(43),shape(43+d)),0);
});
test('The larger the register jump, the stronger the soft preference for another grip',()=>{
 const cost=d=>ctx.bassMove(shape(40),shape(40+d));
 assert.ok(cost(15)>cost(12)&&cost(12)>cost(8)&&cost(8)>cost(7));
 for(const d of [8,12,15])assert.equal(cost(d),cost(-d));
});
test('Common upper pitches do not hide Amazing Grace\'s recorded E2 to G3 bass jump',()=>{
 const a={bass:40,inner:[40,45,50,59],voice:'top'},b={bass:55,inner:[55,59],voice:'top'};
 assert.ok(ctx.bassMove(a,b)>ctx.bassMove(a,{bass:47,inner:[47,50,55,66],voice:'top'}));
});
test('A fixed melody in the lowest voice is not treated as a movable accompaniment bass',()=>{
 assert.equal(ctx.bassMove(shape(55,'low'),shape(72,'low')),0);
 assert.equal(ctx.bassMove(shape(40),shape(72,'low')),0);
});
test('Solo melody and unpitched shapes break the generated-bass comparison',()=>{
 for(const s of [{kind:'single'},{kind:'dead',inner:[]},{kind:'harm'}]){
  assert.equal(ctx.bassMove(shape(40),s),0);assert.equal(ctx.bassMove(s,shape(72)),0);
 }
});
test('Written notes above a lowest melody do not become an accompaniment bass',()=>{
 assert.equal(ctx.bassMove(shape(40),{bass:null,inner:[67,71],voice:'top'}),0);
});
test('A solo fill retains the bass register reference without claiming a held note',()=>{
 const x=Object.freeze({kind:'single'});assert.equal(ctx.bassAfter(x,40,'top'),40);
 assert.equal(ctx.bassAfter(x,undefined,'top'),undefined);assert.equal(x.held,undefined);
});
test('Percussion, harmonic-only and lowest-voice events release the remembered bass register',()=>{
 for(const kind of ['dead','harm','yours'])assert.equal(ctx.bassAfter({kind},40,'top'),undefined);
 assert.equal(ctx.bassAfter({kind:'single'},40,'low'),undefined);
 assert.equal(ctx.bassAfter({kind:'full',bass:47},40,'top'),47);
});
test('The register preference transposes without key names or song cases',()=>{
 const original=ctx.bassMove(shape(40),shape(55));
 for(let n=-24;n<=24;n++)assert.equal(ctx.bassMove(shape(40+n),shape(55+n)),original);
});
test('Scoring does not change either input voice list',()=>{
 const a=Object.freeze({bass:40,inner:Object.freeze([40,50,59]),voice:'top'}),b=Object.freeze({bass:55,inner:Object.freeze([55,59]),voice:'top'});
 ctx.bassMove(a,b);assert.deepEqual(a.inner,[40,50,59]);assert.deepEqual(b.inner,[55,59]);
});
function engine(){const core={TUNING:[40,45,50,55,59,64],CHORDS:{maj:['1','3','5'],min:['1','♭3','5'],
 maj7:['1','3','5','7'],m7:['1','♭3','5','♭7'],'7':['1','3','5','♭7'],sus2:['1','2','5'],m7b5:['1','♭3','♭5','♭7']},
 DEG:{'1':0,'2':2,'♭3':3,'3':4,'♭5':6,'5':7,'♭7':10,'7':11},degreeName:n=>String(n),chordName:(r,q)=>r+q};
 const c=vm.createContext({window:{GuitarLabCore:core}});vm.runInContext(source,c);return {api:c.window.GuitarLabArrange,core};}
function graceInput(shift=0){const m=require('./harm/fixtures/familiar-melodies.json').melodies[1],notes=JSON.parse(JSON.stringify(m.notes));
 notes.forEach(n=>n.m+=shift);let t=m.lead,last=-1,k=0;const segOf=notes.map(n=>{const j=Math.floor(t/3);k=j===last?k+1:0;last=j;t+=n.len;return {i:j,k}});
 // The native bar-grid first route is held fixed to isolate the guitar arranger.
 const slots=[[7,'maj7'],[0,'maj7'],[11,'m7'],[9,'m7'],[2,'7'],[7,'maj7'],[9,'sus2'],[7,'maj7']].map(([r,q])=>({r:(r+shift)%12,q}));
 return {notes,slots,segOf,K:(7+shift)%12,mode:'major',texture:'smart',voice:'top',tuning:[40,45,50,55,59,64].map(p=>p+shift),open:true};
}
const pitches=(s,T)=>s.frets.flatMap((f,k)=>f==null?[]:[T[k]+f]).sort((a,b)=>a-b);
test('Amazing Grace keeps the tune and chosen chords while reducing the recorded final bass jump',()=>{
 const {api}=engine(),inp=graceInput(),before=JSON.stringify(inp),a=api.arrange(inp);assert.ok(a);
 const bass=a.shapes.slice(-2).map(s=>pitches(s,inp.tuning)[0]);assert.ok(Math.abs(bass[1]-bass[0])<=7);
 a.shapes.forEach((s,i)=>assert.equal(Math.max(...pitches(s,inp.tuning)),inp.notes[i].m));
 assert.equal(JSON.stringify(inp),before);
});
test('An explicitly locked large jump remains the player\'s choice',()=>{
 const {api}=engine(),inp=graceInput();inp.locks={[inp.notes.length-2]:'0.0.0.x.0.5|5',[inp.notes.length-1]:'x.x.x.0.0.10|5'};
 const a=api.arrange(inp),last=a.shapes.slice(-2);assert.equal(last[0].key,inp.locks[inp.notes.length-2]);assert.equal(last[1].key,inp.locks[inp.notes.length-1]);
 assert.equal(Math.abs(pitches(last[1],inp.tuning)[0]-pitches(last[0],inp.tuning)[0]),15);
});
test('A locked solo fill does not erase the register reference or add a sounding bass',()=>{
 const {api}=engine(),inp=graceInput();inp.notes=inp.notes.slice(-3);inp.slots=inp.slots.slice(-2);inp.segOf=[{i:0,k:0},{i:0,k:1},{i:1,k:0}];
 inp.locks={0:'0.0.0.x.0.7|5',1:'x.x.x.x.x.5|5|s'};const a=api.arrange(inp);
 assert.equal(a.shapes[0].key,inp.locks[0]);assert.equal(a.shapes[1].key,inp.locks[1]);
 assert.equal(pitches(a.shapes[0],inp.tuning)[0],40);assert.deepEqual(Array.from(pitches(a.shapes[1],inp.tuning)),[69]);
 assert.equal(a.shapes[1].held.length,0);assert.equal(pitches(a.shapes[2],inp.tuning)[0],47);
});
test('A transposed tuning and melody retain the same guitar geometry',()=>{
 const {api}=engine(),a=api.arrange(graceInput());
 for(const shift of [1,2,5]){const inp=graceInput(shift),b=api.arrange(inp);
  assert.deepEqual(b.shapes.map(s=>s.frets),a.shapes.map(s=>s.frets));b.shapes.forEach((s,i)=>assert.equal(pitches(s,inp.tuning).at(-1),inp.notes[i].m));
 }
});
test('The built engine includes the bass register preference in actual path selection',()=>{
 const html=fs.readFileSync('current.html','utf8');assert.ok(html.includes('voiceMove(a,b)+bassMove({bass:lastBass},b)'));
 assert.ok(html.includes(source.slice(source.indexOf('function bassMove('),source.indexOf('\nfunction moveCost('))));
});
