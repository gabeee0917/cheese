const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),M=require('../dist/assets/riff-model.js');
const freeze=x=>{if(x&&typeof x==='object'){Object.freeze(x);Object.values(x).forEach(freeze);}return x;};
const close=(a,b,message)=>assert.ok(Math.abs(a-b)<1e-6,message||`${a} should equal ${b}`),withoutTiming=e=>Object.fromEntries(Object.entries(e).filter(([k])=>!['beat','duration'].includes(k)));
let cases=0,branches=0;
function verify(source,chords,r,o={}){
 const from=o.from??0,to=o.to??source.length-1,selected=source.slice(from,to+1),changed=r.events.slice(from,to+1),sounding=selected.map((e,i)=>e.midi===null?-1:i).filter(i=>i>=0),locks=[];
 if(['both','start'].includes(o.anchors||'both'))locks.push(sounding[0]);if(['both','end'].includes(o.anchors||'both'))locks.push(sounding.at(-1));
 M.validate(r.events);assert.equal(r.events.length,source.length);assert.deepEqual(r.progression,chords,'Harmony timing/metadata stays exact, including deliberately short routes');assert.equal(r.arrangement,null);assert.equal(r.signature,M.rhythmSignature(r));assert.ok(r.why&&r.kept&&r.changed);assert.equal(r.development.kind,'rhythm-workshop');assert.deepEqual(r.events.slice(0,from),source.slice(0,from));assert.deepEqual(r.events.slice(to+1),source.slice(to+1),'Every outside event remains exact');
 close(M.span(r.events),M.span(source),'No change to the whole phrase ending');close(M.span(changed),M.span(selected),'The selected final release stays in place');assert.equal(changed[0].beat,selected[0].beat,'The entry frame stays fixed');
 for(let i=0;i<changed.length;i++){
  const e=changed[i],before=selected[i];assert.deepEqual(withoutTiming(e),withoutTiming(before),'Pitches, rests, custom fields, IDs, touch and valid source positions stay exact');
  if(locks.includes(i))assert.deepEqual(e,before,'Protected attack and duration remain exact');
  if(i+1<changed.length)assert.ok(e.beat+e.duration<=changed[i+1].beat+1e-6,'A rhythmic branch stays one non-overlapping line');
  if(['push','pull'].includes(r.rhythm.method)){
   if(e.midi===null)assert.deepEqual(e,before,'Displacement retains the complete explicit rest');
   else if(r.rhythm.method==='push')assert.ok(e.beat<=before.beat+1e-6,'Anticipations never delay attacks');else assert.ok(e.beat>=before.beat-1e-6,'Laid-back attacks never anticipate');
  }
  if(r.rhythm.method==='releases')assert.equal(e.beat,before.beat,'Release methods leave every entry exact');
 }
 assert.ok(changed.some((e,i)=>e.midi!==null&&(Math.abs(e.beat-selected[i].beat)>.00001||Math.abs(e.duration-selected[i].duration)>.00001)),'A fresh result changes actual sounding-note timing');
 assert.equal(r.rhythm.shifted,changed.filter((e,i)=>e.midi!==null&&Math.abs(e.beat-selected[i].beat)>1e-7).length);assert.equal(r.rhythm.released,changed.filter((e,i)=>e.midi!==null&&Math.abs(e.duration-selected[i].duration)>1e-7).length);
 branches++;
}
// Musical behaviour is independent of pitch/key, while every stored field stays intact.
for(let key=0;key<12;key++)for(const mode of Object.keys(M.MODES)){
 const source=freeze(M.finger(M.parse('r:0.5 1:0.5 2:0.5 3:0.75 5:0.25 r:0.5 6:0.5 5:0.5 3:0.5 2:0.5 1:1',{key})).map((e,i)=>({...e,tag:{original:i},articulation:i===4?'hammer':'normal'}))),chords=freeze([{r:key,q:'maj9',pcs:[key,M.mod(key+4),M.mod(key+7),M.mod(key+11),M.mod(key+2)],beat:0,duration:2,bass:M.mod(key+4),note:{kept:true}}]);
 const original=JSON.stringify([source,chords]);
 for(const method of ['mix',...Object.keys(M.rhythmMethods)])for(const level of ['subtle','balanced','adventurous']){
  const o={method,level,key,mode,seed:57,chords};const batch=M.rhythmBranches(source,o);assert.ok(batch.ideas.length||batch.notice);assert.equal(new Set(batch.ideas.map(r=>r.signature)).size,batch.ideas.length);for(const r of batch.ideas)verify(source,chords,r,o);if(method==='mix')assert.equal(new Set(batch.ideas.map(r=>r.rhythm.method)).size,batch.ideas.length);cases++;
 }
 assert.equal(JSON.stringify([source,chords]),original,'Both frozen inputs remain unchanged');
}
const source=freeze(M.finger(M.parse('C4:0.5 D4:0.25 E4:0.75 G4:0.5 r:0.5 A4:0.5 G4:0.5 E4:0.5 D4:0.5 C4:1')).map((e,i)=>({...e,id:'original-'+i,custom:{doNotLose:i}}))),chords=freeze([{r:0,q:'maj',pcs:[0,4,7],beat:0,duration:3,custom:'first'},{r:5,q:'maj',pcs:[5,9,0],beat:3,duration:3,custom:'second'}]);
for(const method of ['mix',...Object.keys(M.rhythmMethods)])for(const anchors of ['both','start','end','none'])for(const unit of [.125,.25,.5])for(const groove of ['straight','syncopated','lilt']){
 const o={method,anchors,unit,groove,seed:63,chords,from:1,to:8};const batch=M.rhythmBranches(source,o);assert.ok(batch.ideas.length||batch.notice);for(const r of batch.ideas){verify(source,chords,r,o);assert.deepEqual(r.passage.events,r.rhythm.events);assert.deepEqual(r.passage.original,source.slice(1,9));}cases++;
}
for(const method of ['mix',...Object.keys(M.rhythmMethods)]){
 const o={method,anchors:'none',unit:.125,seed:41,chords},a=M.rhythmBranches(source,o),b=M.rhythmBranches(source,o);assert.deepEqual(a,b,'A stored recipe regenerates exactly');const fresh=M.rhythmBranches(source,{...o,seed:42,exclude:a.ideas.map(r=>r.signature)});assert.ok(fresh.ideas.length||fresh.notice);for(const r of fresh.ideas)assert.ok(!a.ideas.some(p=>p.signature===r.signature));cases++;
}
// Freshness is based on heard music, not rest spelling, IDs, roles, touch, positions or chord labels.
const r=M.rhythmBranches(source,{seed:41,chords}).ideas[0],relabel=M.copy(r);relabel.events.forEach((e,i)=>{e.id='different-'+i;e.velocity=.1;e.role='new';e.string=null;e.fret=null;if(e.midi===null)e.duration/=2;});relabel.progression.forEach(c=>{c.r=M.mod(c.r+7);c.q='another label';c.pcs.reverse();});assert.equal(M.rhythmSignature(r),M.rhythmSignature(relabel));
// Tiny, overlapping, extreme and protected inputs yield valid music or honest constraints.
for(const text of ['C4:0.0625','C4:0.0625 D4:0.0625 E4:0.0625','C4:1 E4:1@0 G4:1@1','C4:2 D4:1@1','r:1 C4:1 r:1','E2:1 E6:1 E2:1','C4:0.13 D4:0.2 E4:0.3 F4:0.4','C4:1@3 D4:1 E4:1 G4:1'])for(const method of Object.keys(M.rhythmMethods)){
 const raw=M.parse(text),b=M.rhythmBranches(raw,{method,seed:51});assert.ok(b.ideas.length||b.notice);for(const r of b.ideas){M.validate(r.events);assert.equal(r.events.length,raw.length);assert.deepEqual(r.events.map(e=>e.midi),raw.map(e=>e.midi));close(M.span(r.events),M.span(raw));for(const e of r.events)if(e.midi!==null)assert.equal(M.TUNING[e.string]+e.fret,e.midi);}cases++;
}
const two=M.rhythmBranches(M.parse('C4:1 D4:1'),{anchors:'both'});assert.equal(two.ideas.length,0);assert.match(two.notice,/protect|timing/i);
const held=M.finger(M.parse('C4:4 D4:0.5@1 E4:0.5 F4:0.5 G4:0.5'));assert.equal(M.rhythmBranches(held,{from:1,to:4}).ideas.length,0,'An outside sustain crossing the passage is explained');
const long=freeze(M.finger(Array.from({length:256},(_,i)=>({midi:60+(i%5)*2,beat:i*2,duration:2,custom:i}))));for(const method of Object.keys(M.rhythmMethods)){const b=M.rhythmBranches(long,{method,seed:41});assert.ok(b.ideas.length||b.notice);for(const r of b.ideas)verify(long,null,r);cases++;}
// Missing placements are supplied without refingering existing valid positions.
const mixed=M.copy(source);delete mixed[3].string;delete mixed[3].fret;const mixedBatch=M.rhythmBranches(mixed,{seed:41});assert.ok(mixedBatch.ideas.length);for(const r of mixedBatch.ideas)for(let i=0;i<mixed.length;i++)if(i!==3)assert.deepEqual(withoutTiming(r.events[i]),withoutTiming(mixed[i]));
assert.throws(()=>M.rhythmBranches(source,{method:'unknown'}));assert.throws(()=>M.rhythmBranches(source,{unit:.3}));assert.throws(()=>M.rhythmBranches(source,{anchors:'pitch-only'}));assert.throws(()=>M.rhythmBranches(source,{level:'random'}));assert.throws(()=>M.rhythmBranches(source,{from:4,to:2}));
// Whole-melody Variations routes through this engine and keeps even short chosen harmony.
for(const seed of [1,5,41,56]){const b=M.developIdeas(source,{family:'rhythm',seed,chords});assert.ok(b.ideas.length);for(const r of b.ideas)verify(source,chords,r);cases++;}
let integrated=0;for(let seed=0;seed<20;seed++){const b=M.developIdeas(source,{seed,chords});for(const r of b.ideas.filter(r=>r.rhythm)){verify(source,chords,r);integrated++;}}assert.ok(integrated,'Mixed development also uses the workshop');
// Exercise actual UI save, adoption, excerpt preparation and failure clearing.
const ui=fs.readFileSync(require.resolve('../dist/assets/riff-lab.js'),'utf8'),body=(name,next)=>ui.slice(ui.indexOf(' function '+name+'('),ui.indexOf(' function '+next+'(',ui.indexOf(' function '+name+'(')));
const idea={versions:[]},ctx={M:{...M,finger(){throw Error('Saving must retain rhythm placements');}},clone:M.copy,state:{fingering:{}},saveIdea:()=>idea,readIdea:()=>({key:11,mode:'major',bpm:90}),uid:()=> 'rhythm-version',now:()=> '2026-11-27',save(){},render(){},status(){}};vm.createContext(ctx);vm.runInContext(body('saveResult','createVariations'),ctx);ctx.saveResult(r);assert.deepEqual(M.copy(idea.versions[0].events),r.events);assert.deepEqual(M.copy(idea.versions[0].development),r.development);
let accepted;const accept=ui.slice(ui.indexOf("if(action==='accept')"),ui.indexOf("  if(action==='open-idea-link')"));const adopt={action:'accept',results:[r],i:0,state:{ideas:[],current:{id:'idea'},fingering:{}},clone:M.copy,readIdea:()=>({id:'idea'}),replace(...args){accepted=args;},save(){},render(){},status(){}};vm.createContext(adopt);vm.runInContext('(function(){'+accept+'})()',adopt);assert.equal(accepted[5],true,'Adoption must preserve placements');assert.deepEqual(accepted[0],r.events);
const local=M.rhythmBranches(source,{from:1,to:8,seed:41,chords}).ideas[0];let heardChords;const audio={M,clone:M.copy,readIdea:()=>({key:11}),voiceEvents(cs){heardChords=cs;return[];}};vm.createContext(audio);vm.runInContext(body('rhythmAudio','createPassageBranches'),audio);const excerpt=audio.rhythmAudio(local);assert.equal(excerpt.length,local.rhythm.length);assert.equal(heardChords[0].beat,0);close(M.span(heardChords),local.rhythm.length);assert.ok(excerpt.events.every(e=>e.beat>=0&&e.beat+e.duration<=excerpt.length+1e-6));const pulse=audio.rhythmAudio(local,false,true);assert.ok(pulse.events.filter(e=>e.midi!==null).every(e=>e.midi===71&&e.articulation===null));assert.deepEqual(M.copy(pulse.events.map(e=>[e.beat,e.duration])),M.copy(excerpt.events.map(e=>[e.beat,e.duration])));
const failure={M:{rhythmSignature:()=> 'same',rhythmBranches:()=>({ideas:[],notice:'No fresh rhythm fits'})},state:{},results:[r],readIdea:()=>({events:source,progression:chords}),requireIdea(){},render(){},commonOptions:()=>({}),rhythmSource:'same',rhythmHistory:[],save(){},status(){}};vm.createContext(failure);vm.runInContext(body('createRhythmBranches','rhythmAudio'),failure);assert.throws(()=>failure.createRhythmBranches(),/No fresh rhythm/);assert.equal(failure.results.length,0,'A failed constrained search cannot leave stale cards');
console.log(`PASS ${cases} rhythm-workshop scenarios / ${branches} branches: real early/late attacks, five methods, pitch/rest order and exact metadata, protected timing, fixed phrase slots, guitar placements, exact harmony, fresh/reproducible searches, excerpt playback and saved/adopted branches.`);
