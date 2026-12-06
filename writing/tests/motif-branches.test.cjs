const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../dist/assets/riff-model.js');
const freeze=x=>{if(x&&typeof x==='object'){Object.freeze(x);Object.values(x).forEach(freeze);}return x;};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} should equal ${b}`);
const section=(r,i)=>{const s=r.sections[i];return r.events.slice(s.eventStart,s.eventStart+s.eventCount).map(e=>({...e,beat:e.beat-s.beat}));};
const sig=events=>M.musicalSignature({events});
let cases=0,branches=0;
function verify(source,chords,r,o){
 M.validate(r.events);assert.ok(r.events.length<=256);assert.equal(r.arrangement,null);
 assert.deepEqual(r.events.slice(0,source.length),source,'Every original field and guitar position stays exact');
 const length=M.span(source),seen=new Set([sig(source)]),count=o.form==='call-answer'?2:o.form==='repeat-grow'?3:4,gap=o.gap??.5;
 assert.equal(r.sections.length,count);close(M.span(r.events),length*count+gap*(count-1));
 r.sections.forEach((s,i)=>{
  const cell=section(r,i),input=o.form==='rising-build'&&i>1?section(r,i-1):source;close(s.beat,i*(length+gap));close(s.duration,length);close(M.span(cell),length);assert.ok(cell.every(e=>e.beat>=0&&e.beat+e.duration<=length+1e-6));
  if(s.kind==='repeat'){assert.deepEqual(cell.map(({id,...e})=>e),source.map(({id,...e})=>e),'Exact repeats retain pitches, rhythm, positions and custom fields');}
  else if(i){assert.ok(!seen.has(sig(cell)),'Each changed section is musically distinct from its source and other developments');seen.add(sig(cell));}
  for(const e of cell)if(e.midi!==null){assert.ok(Number.isInteger(e.string)&&e.string>=0&&e.string<6);assert.equal(M.TUNING[e.string]+e.fret,e.midi);}
  if(['ending','sequence','invert','register','sequence-up'].includes(s.kind)){assert.deepEqual(cell.slice(0,source.length).map(e=>[e.beat,e.duration,e.midi===null]),source.map(e=>[e.beat,e.duration,e.midi===null]),'Pitch methods keep the attack grid');}
  if(s.kind==='rhythm'){const actual=cell.filter(e=>e.midi!==null).map(e=>e.midi),original=input.filter(e=>e.midi!==null).map(e=>e.midi);assert.equal(actual.length,original.length);assert.deepEqual(actual.slice(0,-1),original.slice(0,-1),'Rhythmic development keeps the pitch order before the final landing');}
  if(s.kind==='ending'){const actual=cell.filter(e=>e.midi!==null),original=input.filter(e=>e.midi!==null);assert.deepEqual(actual.slice(0,-2).map(e=>e.midi),original.slice(0,-2).map(e=>e.midi),'Changed endings keep the earlier pitches');}
  if(s.kind==='sequence-up'){const previous=section(r,i-1).filter(e=>e.midi!==null),notes=cell.filter(e=>e.midi!==null);assert.ok(notes.every((e,j)=>e.midi>previous[j].midi),'Rising middle sections genuinely rise');}
  if(i<count-1&&gap)assert.ok(r.events.some(e=>e.midi===null&&Math.abs(e.beat-(s.beat+length))<1e-6&&e.duration===gap),'Breathing space is represented in the music');
 });
 const final=section(r,count-1).filter(e=>e.midi!==null).at(-1);assert.equal(M.mod(final.midi-o.key),r.motif.landing);if(o.target!=null)assert.equal(r.motif.landing,o.target);
 if(chords){assert.ok(r.progression?.length);close(M.span(r.progression),M.span(r.events));const cycle=M.span(chords);for(const c of r.progression){const from=chords.find(old=>Math.abs(M.mod(c.beat,cycle)-old.beat)<1e-6);assert.ok(from);for(const k of ['r','q','pcs','custom'])assert.deepEqual(c[k],from[k],'The selected harmonic cycle and metadata stay intact');}}
 else assert.equal(r.progression,null);
 assert.ok(r.why&&r.kept&&r.changed&&r.development.kind==='motif-branches');assert.equal(r.signature,M.musicalSignature(r));branches++;
}
for(let key=0;key<12;key++)for(const [mode,scale] of Object.entries(M.MODES)){
 const parsed=M.parse('1:.75 2:.25 3:.5 r:.5 5:.75 3:.25 2:1',{key});
 const source=freeze(M.finger(parsed.map((e,i)=>{const index=e.midi===null?0:M.MODES.major.indexOf(M.mod(e.midi-key));return{...e,midi:e.midi===null?null:e.midi+scale[index]-M.MODES.major[index],custom:{keep:i}};})));
 const chords=freeze([{r:key,q:'maj',pcs:[0,4,7].map(n=>M.mod(key+n)),beat:0,duration:3,custom:{keep:'home'}},{r:M.mod(key+7),q:'7',pcs:[7,11,2,5].map(n=>M.mod(key+n)),beat:3,duration:2,custom:{keep:'away'}}]),before=JSON.stringify([source,chords]);
 for(const form of Object.keys(M.motifForms))for(const development of ['mix',...Object.keys(M.motifDevelopments)]){
  const o={key,mode,form,development,seed:9,level:'balanced',target:7,gap:.5,chords},batch=M.motifBranches(source,o);assert.ok(batch.ideas.length||batch.notice);assert.ok(batch.ideas.length<=4);assert.equal(new Set(batch.ideas.map(r=>r.signature)).size,batch.ideas.length);
  if(development==='mix')assert.equal(new Set(batch.ideas.map(r=>r.motif.method)).size,batch.ideas.length,'Mixed results contrast actual development methods');
  for(const r of batch.ideas)verify(source,chords,r,o);cases++;
 }
 assert.equal(JSON.stringify([source,chords]),before,'Frozen source and harmony remain untouched');
}
const source=freeze(M.finger(M.parse('1:1 2:.5 r:.5 3:.75 5:.25 2:1')));
for(const form of Object.keys(M.motifForms))for(const level of ['subtle','balanced','adventurous'])for(const groove of ['mixed','straight','syncopated','lilt'])for(const gap of [0,.25,1]){
 const o={key:0,form,level,groove,gap,target:null,seed:18},batch=M.motifBranches(source,o);assert.ok(batch.ideas.length||batch.notice);assert.deepEqual(batch,M.motifBranches(source,o),'Recipes reproduce exactly');for(const r of batch.ideas)verify(source,null,r,o);
 const fresh=M.motifBranches(source,{...o,seed:19,exclude:batch.ideas.map(r=>r.signature)});assert.ok(fresh.ideas.length||fresh.notice);for(const r of fresh.ideas){assert.ok(!batch.ideas.some(old=>old.signature===r.signature),'Another batch rejects old musical content');verify(source,null,r,o);}cases++;
}
const baseline=M.motifBranches(source,{seed:9});assert.equal(baseline.ideas.length,4);
for(const method of Object.keys(M.motifDevelopments)){const batch=M.motifBranches(source,{development:method,form:'call-answer',seed:11,target:null});assert.ok(batch.ideas.length);assert.ok(batch.ideas.every(r=>r.motif.method===method));}
for(const duration of [.0625,.075,.1,.125,.1875,.3]){const tiny=M.finger([{midi:60,beat:0,duration}]),batch=M.motifBranches(tiny,{form:'call-answer',development:'space',target:0,gap:0});assert.ok(batch.ideas.length||batch.notice);for(const r of batch.ideas)close(M.span(r.events),duration*2);}
const single=M.motifBranches(M.finger(M.parse('C4:1')),{form:'call-answer',development:'register',target:0});assert.ok(single.ideas.length<4&&single.notice,'A limited register search reports fewer real choices');
assert.throws(()=>M.motifBranches(source,{form:'unknown'}));assert.throws(()=>M.motifBranches(source,{development:'unknown'}));assert.throws(()=>M.motifBranches(source,{level:'unknown'}));assert.throws(()=>M.motifBranches(source,{gap:.01}));assert.throws(()=>M.motifBranches(source,{gap:NaN}));assert.throws(()=>M.motifBranches(source,{target:12}));assert.throws(()=>M.motifBranches(Array.from({length:100},(_,i)=>({midi:60,beat:i,duration:1})),{form:'verse-shape'}));
// Exercise the real section-audition preparation, including harmony held across a section boundary.
const ui=fs.readFileSync(require.resolve('../dist/assets/riff-lab.js'),'utf8'),start=ui.indexOf(' function motifSectionAudio('),end=ui.indexOf(' function findHarmonies(',start),context={clone:M.copy,voiceEvents:chords=>chords.map(c=>({midi:48+c.r,beat:c.beat,duration:c.duration,role:'harmony'}))};assert.ok(start>0&&end>start);vm.createContext(context);vm.runInContext(ui.slice(start,end),context);
const r=M.motifBranches(source,{seed:21,form:'verse-shape',gap:1,chords:[{r:0,q:'maj',pcs:[0,4,7],beat:0,duration:3},{r:7,q:'7',pcs:[7,11,2,5],beat:3,duration:3}]}).ideas[0],before=JSON.stringify(r);
for(let i=0;i<r.sections.length;i++){const audio=context.motifSectionAudio(r,i);close(audio.length,r.sections[i].duration);assert.ok(audio.events.every(e=>e.beat>=0&&e.beat+e.duration<=audio.length+1e-6));assert.deepEqual(JSON.parse(JSON.stringify(audio.events.filter(e=>e.role==='melody').map(({role,...e})=>e))),section(r,i));assert.ok(audio.events.some(e=>e.role==='harmony'&&e.beat===0),'The current chord is audible from the start of each section');}
assert.equal(JSON.stringify(r),before,'Audition never edits the branch');
console.log(`PASS ${cases} motif-branch scenarios / ${branches} branches: exact opening/repeat retention, eight development methods, fixed section slots, rising contours, harmonic cycles, landing degrees, distinct fresh batches and section audition.`);
