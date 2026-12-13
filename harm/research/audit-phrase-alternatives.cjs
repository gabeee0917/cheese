/* Actual built-engine comparison, not browser, audio-rendering or listening evidence.
   Requires Acorn and a built current.html. Use --baseline-root for the earlier build. */
const assert=require('node:assert/strict'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const harness=require('./engine-harness.cjs'),{prepare,run,bank,regression}=require('./audit-non-chord-context.cjs');
const E=require('../ending-policy.js');
const baselineRoot=process.argv.find(a=>a.startsWith('--baseline-root='))?.slice(16);
const transient=new Set(['secondary','tritone','iiV','passing']);
const plain=x=>JSON.parse(JSON.stringify(x));
function collect(engine){
 const voices=[];
 const report=['home','open'].flatMap(ending=>run(engine,{ending,rhythms:['note','beat2','bar'],inspectArrangement:({melody,rhythm,style,option,arranged,timing})=>{
  if(ending==='home'&&rhythm==='beat2'&&option===1&&['diatonic','jazz'].includes(style))voices.push({id:melody.id,style,
   line:arranged.shapes.map((sh,i)=>{const pitches=sh.frets.flatMap((f,s)=>f==null?[]:[engine.C.TUNING[s]+f]).sort((a,b)=>a-b);
    return {t:timing[i].t,bass:pitches.length>1?pitches[0]:null,inner:pitches.slice(1,-1),melody:melody.notes[i].m}})});
 }}).report.map(r=>({...r,ending})));
 const all=report.flatMap(r=>r.settings),rows=report.map(r=>({id:r.id,rhythm:r.rhythm,ending:r.ending,settings:r.settings.length,
  changed:0,unconfirmed:r.settings.reduce((a,s)=>a+s.unconfirmed.length,0),unconfirmedBeats:r.settings.reduce((a,s)=>a+s.unconfirmed.reduce((b,n)=>b+n.len,0),0),
  routes:r.settings.map(s=>({style:s.style,option:s.option,chords:s.chords,phraseEnds:s.phraseEnds,join:s.join}))}));
 return {totals:{settings:all.length,shapes:all.reduce((a,s)=>a+s.shapes,0),unconfirmed:rows.reduce((a,r)=>a+r.unconfirmed,0),
  unconfirmedBeats:rows.reduce((a,r)=>a+r.unconfirmedBeats,0),maxFrettedSpan:Math.max(...all.map(s=>s.maxFrettedSpan))},report,rows,voices};
}
function parsed(engine,text,key,mode,rhythm){engine.document.getElementById('hzKey').value=String(key);engine.document.getElementById('hzMode').value=mode;
 const p=engine.api.parseLine(text);assert.ok(!p.error,p.error);const melody={key,mode,notes:plain(p.notes),lead:p.lead,ts:[4,4]};
 prepare(engine,melody,rhythm);return {melody,segs:engine.api.hzSegments()};
}
function probes(engine){const {api,C}=engine,output={sequence:[],jazz:[],earlier:[]};
 const names=o=>o.slots.map(s=>C.chordName(s.ch.r,s.ch.q)+(s.ch.b==null?'':'/'+C.ROOTS[s.ch.b]));
 for(let key=0;key<12;key++){
  const {segs}=parsed(engine,'5 4 3:2 4 3 2:2 3 2 1:2',key,'major','note'),before=JSON.stringify(api.hz.notes);
  for(const ending of ['home','open']){engine.document.getElementById('hzEnding').value=ending;
   for(const style of ['diatonic','chromatic']){api.hz.style=style;const opts=api.kbest(style,segs),sq=opts.find(o=>o.seq);
    output.sequence.push({key,ending,style,options:opts.length,sequence:!!sq,cadenceAt:sq?.seq.cadenceAt,
     tier:sq&&api.hzEndingTier(sq.slots.at(-1).ch,segs.at(-1),key,'major'),chords:sq&&names(sq)});
   }
  }assert.equal(JSON.stringify(api.hz.notes),before);
 }
 const lines=[['major-pickup-regression','5 1:2 3 1 3:2 2 1:2 6, 5,:2 5, 1:2 3 1 3:2 2 5:3',7,'major','beat2'],
 ['minor-jazz-regression','1 b3:2 4 5 6 5 4 2:2 b7 1 2 b3:2 1 1 7 1 2:2 7 5:2',9,'minor','beat2'],
 ['earlier-3-2-1','3 2 1:2',0,'major','note'],['fifth-sixth-return','5 6 5 3:2',0,'major','note']];
 for(const [id,text,key,mode,rhythm] of lines){const {segs}=parsed(engine,text,key,mode,rhythm),before=JSON.stringify(api.hz.notes);api.hz.style='jazz';
  const opts=api.kbest('jazz',segs);output.jazz.push({id,options:opts.length,unsettledFirstTwo:opts.slice(0,2).filter(o=>transient.has(o.slots[0].ch.cat)).length,
   laterApproach:opts.slice(2).some(o=>transient.has(o.slots[0].ch.cat)),routes:opts.map(o=>({opening:o.slots[0].ch.cat,chords:names(o)}))});
  assert.equal(JSON.stringify(api.hz.notes),before);
 }
 for(const [id,text,key,mode,rhythm] of [['earlier-simplified-ode-half-cadence','3 3 4 5 5 4 3 2 1 1 2 3 3 2 2:2',2,'major','beat2'],
  ['earlier-final-lean','3 4 5 1 7 6 5:2 6 7 1 5 4 3:2',0,'major','beat2']]){
  const {segs}=parsed(engine,text,key,mode,rhythm);for(const style of ['diatonic','borrowed','chromatic','jazz']){api.hz.style=style;const o=api.kbest(style,segs)[0];
   output.earlier.push({id,style,opening:(o.slots[0].ch.r-key+12)%12,ending:(o.slots.at(-1).ch.r-key+12)%12,chords:names(o)});
  }
 }
 return output;
}
const engine=harness(),current=collect(engine),actual=probes(engine),earlier=baselineRoot?harness({root:path.resolve(baselineRoot)}):null;
const baseline=earlier&&collect(earlier),before=earlier&&probes(earlier),changedExamples=[];let changed=0;
assert.ok(current.totals.maxFrettedSpan<=4);
assert.ok(actual.sequence.filter(s=>s.ending==='home').every(s=>s.sequence&&s.tier===2));
assert.ok(actual.sequence.filter(s=>s.ending==='open'&&s.sequence).every(s=>s.cadenceAt==null));
assert.ok(actual.jazz.every(j=>j.options>=2&&j.unsettledFirstTwo===0));
assert.ok(actual.jazz.some(j=>j.laterApproach),'Retain approach-chord openings among later alternatives');
assert.ok(actual.earlier.filter(r=>r.id==='earlier-simplified-ode-half-cadence').every(r=>r.opening===0&&[0,7].includes(r.ending)));
assert.ok(actual.earlier.filter(r=>r.id==='earlier-final-lean').every(r=>r.ending===0));
if(baseline)current.report.forEach((r,i)=>r.settings.forEach((s,j)=>{const old=baseline.report[i].settings.find(p=>p.style===s.style&&p.option===s.option);assert.ok(old);
 if(s.chords.join('|')!==old.chords.join('|')){current.rows[i].changed++;changed++;
  changedExamples.push({id:r.id,rhythm:r.rhythm,ending:r.ending,style:s.style,option:s.option,before:old.chords,after:s.chords,
   warningsBefore:old.unconfirmed,warningsAfter:s.unconfirmed,phraseEnds:s.phraseEnds,join:s.join});
 }
 if(r.ending==='home'&&s.style!=='pedal'){
  const melody=[...bank,regression].find(m=>m.id===r.id),rank=x=>E.rank(x.finalChord,{key:melody.key,mode:melody.mode,melody:melody.notes.at(-1).m,
   pitches:engine.context.window.GuitarLabArrange.chordPcs(x.finalChord)});assert.ok(rank(s)>=rank(old),'Requested arrival weakened');
 }
}));
const slim=x=>x&&({totals:x.totals,rows:x.rows.map(r=>({...r,routes:r.rhythm==='beat2'?r.routes.filter(s=>s.option===1):undefined})),voices:x.voices});
const slimProbes=x=>x&&({...x,sequence:x.sequence.map(s=>({...s,chords:s.key===0?s.chords:undefined}))});
console.log(JSON.stringify({method:'Mechanical actual-engine and app playback-event comparison at 80 BPM, clean/pluck, fixed level. No browser, sound rendering or listening.',
 baselineCommit:baselineRoot&&execFileSync('git',['rev-parse','HEAD'],{cwd:path.resolve(baselineRoot),encoding:'utf8'}).trim(),
 changedRoutes:changed,changedExamples,current:slim(current),baseline:slim(baseline),probes:{current:slimProbes(actual),baseline:slimProbes(before)}},null,2));
