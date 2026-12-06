const assert=require('node:assert/strict');
const M=require('../dist/assets/riff-model.js');
require('../dist/assets/phrase-composer.js');
const MC=global.GuitarLabComposer,P=global.GuitarLabProgressions;
const vm=require('node:vm'),fs=require('node:fs');
const core={CHORDS:{maj:['1','3','5']},LABELS:{},DEG:{'1':0,'2':2,'♭3':3,'3':4,'4':5,'♭5':6,'5':7,'♯5':8,'6':9,'♭7':10,'7':11,'♭9':1,'9':2,'♯9':3,'11':5,'♯11':6,'♭13':8,'13':9}};
vm.runInNewContext(fs.readFileSync(require.resolve('../dist/assets/chord-vocabulary.js'),'utf8'),{window:{GuitarLabCore:core,GuitarLabProgressions:P},document:{getElementById:()=>null}});
for(const [q,[,intervals]]of Object.entries(P.qualities))assert.deepEqual(Array.from(core.CHORDS[q],d=>core.DEG[d]).sort((a,b)=>a-b),intervals.map(i=>M.mod(i)).sort((a,b)=>a-b),'Shared chord formula '+q);
let checks=0;
const check=(ok,message)=>{assert.ok(ok,message);checks++;};
const base='1:0.75 2:0.25 3:0.5 r:0.5 5:0.75 3:0.25 2:1';
assert.deepEqual(M.parse('C4 D4 Eb4 G4').map(e=>e.midi),[60,62,63,67]);
assert.deepEqual(M.parse("1, 1 1' 9").map(e=>e.midi),[48,60,72,74]);
for(const invalid of ['NaN','H4','C0','C8','1:0','2:Infinity','1@-1','1@NaN','r r'])assert.throws(()=>M.parse(invalid));
for(let key=0;key<12;key++){
 const original=M.parse(base,{key}),snapshot=JSON.stringify(original);
 for(const notation of ['notes','degrees']){
  const parsed=M.parse(M.text(original,key,notation),{key});
  assert.deepEqual(parsed.map(e=>[e.midi,e.beat,e.duration]),original.map(e=>[e.midi,e.beat,e.duration]));checks++;
 }
 const positioned=M.parse('1:1@0 3:0.5@0.5 5:1@2',{key});
 assert.deepEqual(M.parse(M.text(positioned,key),{key}).map(e=>[e.midi,e.beat,e.duration]),positioned.map(e=>[e.midi,e.beat,e.duration]));
 for(const mode of Object.keys(M.MODES)){
  for(const kind of M.variants){const v=M.variation(original,kind,{key,mode,seed:31});M.validate(v.events);const f=M.finger(v.events);for(const e of f)if(e.midi!==null)check(e.midi===M.TUNING[e.string]+e.fret,'Tab and pitch must agree');if(kind==='rhythm')assert.deepEqual(v.events.map(e=>e.midi),original.map(e=>e.midi));if(kind==='answer')assert.deepEqual(v.events.slice(0,original.length),original);}
  const lead=M.lead(original,7,{key,mode,approach:'chromatic'});assert.deepEqual(lead.events.slice(0,original.length),original);check(M.mod(lead.events.at(-1).midi-key)===7,'Landing is the requested fifth');
  for(const form of ['call-answer','repeat-grow','verse-shape','rising-build'])for(const development of ['ending','sequence','invert','space','register']){const motif=M.motifForm(original,{key,mode,form,development,target:7,seed:23});M.validate(motif.events);check(motif.sections.length>1,'Motif form contains explained sections');assert.deepEqual(motif.events.slice(0,original.length).map(e=>[e.midi,e.beat,e.duration]),original.map(e=>[e.midi,e.beat,e.duration]));const firstLength=M.span(original);for(const section of motif.sections)check(section.duration===firstLength&&section.explanation,'Each motif section keeps the source length and explains its change');if(form==='repeat-grow')assert.deepEqual(motif.events.slice(original.length,original.length*2).map(e=>[e.midi,e.beat-firstLength,e.duration]),original.map(e=>[e.midi,e.beat,e.duration]));}
 }
 for(const vocabulary of ['diatonic','colour','jazz','chromatic']){
  const paths=M.harmonies(original,{key,vocabulary,count:4,seed:7});check(paths.length===4,'Four ranked harmonic choices');check(new Set(paths.map(p=>p.chords.map(c=>c.r+':'+c.q).join('|'))).size===paths.length,'Routes are distinct');
  check(new Set(paths.map(p=>p.profile.title)).size===4,'Harmony routes have four distinct musical purposes');check(paths[0].profile.key==='fit','Default harmony search leads with melody fit');for(const path of paths)check(Number.isFinite(path.metrics.voiceLeading)&&Number.isFinite(path.metrics.melodyFit),'Harmony route exposes comparison metrics');
  for(const path of paths){for(const c of path.chords){check(!!M.QUALITIES[c.q],'Supported chord');check(c.duration===1,'Four-beat phrase divides into four one-beat chords');if(vocabulary==='diatonic')check(c.inside,'Diatonic vocabulary remains inside selected mode');}
   for(const kind of ['fingerpick','countermelody','sparse']){const arrangement=M.arrange(original,path.chords,kind);assert.deepEqual(arrangement.events.filter(e=>e.role==='melody').map(e=>[e.midi,e.beat,e.duration]),original.filter(e=>e.midi!==null).map(e=>[e.midi,e.beat,e.duration]));for(const e of arrangement.events){check(e.midi===M.TUNING[e.string]+e.fret,'Arrangement tab and playback agree');if(e.role!=='melody'){const c=path.chords.find(c=>e.beat>=c.beat&&e.beat<c.beat+c.duration)||path.chords.at(-1);check(c.pcs.includes(M.mod(e.midi)),'Added accompaniment is a chord tone');}}
    const onsets=new Map();for(const e of arrangement.events){const at=onsets.get(e.beat)||new Set();check(!at.has(e.string),'No two simultaneous attacks occupy the same string');at.add(e.string);onsets.set(e.beat,at);}
    const layers=M.arrangementLayers(arrangement,{includeMuted:true});check(layers.some(layer=>layer.role==='melody'),'Arrangement inspector always exposes the original melody');check(layers.flatMap(layer=>layer.events).length===arrangement.events.length,'Arrangement inspector exposes every playable event');
    const added=arrangement.events.findIndex(e=>e.role!=='melody');if(added>=0){const source=arrangement.events[added],edited=M.editArrangementEvent(arrangement,added,{duration:1,velocity:.5,fret:source.fret});check(edited.events.some(e=>e.role===source.role&&e.string===source.string&&e.fret===source.fret&&e.duration===1&&e.velocity===.5),'Added arrangement notes can be edited without changing their role or position');assert.throws(()=>M.editArrangementEvent(arrangement,arrangement.events.findIndex(e=>e.role==='melody'),{fret:2}));}
   }
  }
 }
 const smoothFirst=M.harmonies(original,{key,intent:'smooth',seed:19});check(smoothFirst[0].profile.key==='smooth','Requested harmony intention appears first');
 check(JSON.stringify(original)===snapshot,'All exploration preserves the source idea');
}
assert.throws(()=>M.finger(M.parse('E6'),{minFret:0,maxFret:3,strings:'low'}));
const oneString=M.finger(M.parse('C4 D4 E4'),{strings:'single',string:4,maxFret:24});check(oneString.every(e=>e.string===4),'Single-string fingering is enforced');
let composed=0;
for(const tech of MC.techniques){const result=MC.compose({from:{r:0,q:'maj7',pcs:[0,4,7,11],frets:[null,3,2,0,0,0]},to:{r:9,q:'m7',pcs:[9,0,4,7],frets:[null,0,2,0,1,0]},key:0,keyMode:'major',tech:tech.id,bars:2,count:8,seed:123,variants:12});if(!result.variants.length){check(!!result.error,'A constrained technique explains why it cannot fit');continue;}composed++;for(const v of result.variants){check(v.events.length>0,'Composer produced notes');for(const e of v.events){check(Number.isFinite(e.beat)&&Number.isFinite(e.duration),'Composer timing is finite');for(const n of e.notes)check(n.harmonic||n.m===M.TUNING[n.s]+n.f+(String(n.g||'').startsWith('b')?Number(n.g.slice(1)):0),'Imported composer pitch matches its tab, including bends');}}}
check(composed>=20,'Wide technique coverage produces playable phrases');
for(const family of Object.keys(P.families)){const p=P.generate({family,length:4,mode:'major',seed:40});check(p.atoms.length>=2&&p.atoms.length<=16,'Progression family produces a bounded musical form');for(const c of p.atoms)check(!!P.qualities[c.q],'Progression chord vocabulary exists');}
console.log(`PASS ${checks} riff and composer checks: all keys, six modes, rhythm preservation, target landings, harmonic choices, guitar placement, arrangements, and imported progression families.`);
