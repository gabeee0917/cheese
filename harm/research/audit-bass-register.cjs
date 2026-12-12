/* Actual built-arranger comparison, with fixed harmony and app playback events.
   Build both checkouts first; requires Acorn. No browser, rendered audio or listening. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process'),harness=require('./engine-harness.cjs');
const {run,prepare,bank,regression}=require('./audit-non-chord-context.cjs');
const baselineRoot=process.argv.find(a=>a.startsWith('--baseline-root='))?.slice(16);
const firstPhrase={...bank[0],id:'ode-to-joy-first-phrase',notes:bank[0].notes.slice(0,15),phraseEnds:[16]};
const cadenceGrid={...firstPhrase,id:'ode-to-joy-source-cadence-grid',notes:firstPhrase.notes.map((n,i)=>({...n,chord:i===13}))};
const cases=[...bank,firstPhrase,regression];
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function voices({melody,arranged,timing}){const T=[40,45,50,55,59,64],line=arranged.shapes.map((s,i)=>{
 const p=s.frets.flatMap((f,k)=>f==null?[]:[T[k]+f]).sort((a,b)=>a-b);
 return {at:timing[i].t,melody:melody.notes[i].m,bass:p.length>1?p[0]:null,inner:p.slice(1,-1),sounding:p.length,kind:s.kind};
 });
 let bassPairs=0,bassMotion=0,bassExcess=0,bassOverFifth=0,bassOverOctave=0,innerPairs=0,innerMotion=0,innerCommonPitches=0;
 for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i];
  if(a.bass!=null&&b.bass!=null){const d=Math.abs(a.bass-b.bass);bassPairs++;bassMotion+=d;bassExcess+=Math.max(0,d-7);if(d>7)bassOverFifth++;if(d>12)bassOverOctave++}
  // A diagnostic only: ordered inner pitches, excluding the separately tracked bass and fixed melody.
  // Compare equal-sized inner groups; record opportunities so changing density cannot fake improvement.
  if(a.inner.length===b.inner.length){for(let j=0;j<a.inner.length;j++){innerPairs++;innerMotion+=Math.abs(a.inner[j]-b.inner[j]);if(a.inner[j]===b.inner[j])innerCommonPitches++}}
 }
 const largeBassJoins=line.flatMap((b,i)=>{const a=line[i-1];return a&&a.bass!=null&&b.bass!=null&&Math.abs(a.bass-b.bass)>7?[{semitones:Math.abs(a.bass-b.bass),from:a,to:b}]:[]});
 return {signature:hash(arranged.shapes.map(s=>({frets:s.frets,mel:s.mel,held:s.held,kind:s.kind}))),largeBassJoins,
  stats:{bassPairs,bassMotion,bassExcess,bassOverFifth,bassOverOctave,innerPairs,innerMotion,innerCommonPitches,
   melodyOnly:line.filter(x=>x.sounding===1).length,soundingNotes:line.reduce((n,x)=>n+x.sounding,0)},line};
}
function collect(root,ending){const engine=harness(root?{root:path.resolve(root)}:{}),motions=new Map();
 const inspectArrangement=x=>motions.set([x.melody.id,x.rhythm,x.style,x.option].join('|'),voices(x));
 const r=run(engine,{ending,cases,inspectArrangement});r.report.push(...run(engine,{ending,cases:[cadenceGrid],rhythms:['manual'],inspectArrangement}).report);
 return {engine,r,motions};
}
function lowControls(baselineRoot){
const lowControl={id:'original-low-melody-control',key:0,mode:'major',ts:[4,4],lead:0,phraseEnds:[4],notes:[48,52,55,50].map(m=>({m,len:1}))};
let count=0;
for(const open of [false,true])for(const texture of ['smart','full','triad','open','quartal','shell','dyad','frag','bass']){
 const x=harness(),y=harness({root:path.resolve(baselineRoot)});prepare(x,lowControl,'bar');prepare(y,lowControl,'bar');
 const get=e=>{const inp={notes:e.api.hz.notes,slots:[{r:0,q:'maj7'}],segOf:lowControl.notes.map((_,k)=>({i:0,k})),
  K:0,mode:'major',texture,voice:'low',tuning:e.C.TUNING,open,closeBass:true};const a=e.context.window.GuitarLabArrange.arrange(inp);assert.ok(a);
  a.shapes.forEach((s,i)=>{const pitches=s.frets.flatMap((f,k)=>f==null?[]:[e.C.TUNING[k]+f]);assert.equal(Math.min(...pitches),lowControl.notes[i].m)});return hash(a.shapes)};
 assert.equal(get(x),get(y),'Lowest-voice melody changed: '+texture);count++;
}return count;
}
module.exports={collect,lowControls,cases:[...cases,cadenceGrid]};
if(require.main===module){
if(!baselineRoot)throw Error('Supply --baseline-root for the fixed-harmony comparison');
const earlier=JSON.parse(fs.readFileSync(path.join(baselineRoot,'harm/fixtures/familiar-melodies.json'),'utf8')).melodies;
for(const m of bank){const b=earlier.find(x=>x.id===m.id);for(const f of ['id','notes','key','mode','ts','lead','phraseEnds'])assert.deepEqual(m[f],b[f],m.id+' source events changed')}
const results=[];let settings=0,shapes=0,harmonySignatures=0,changedArrangements=0;
const improvedMelodies=new Set(),fields=['bassPairs','bassMotion','bassExcess','bassOverFifth','bassOverOctave','innerPairs','innerMotion','innerCommonPitches','melodyOnly','soundingNotes'];
const empty=()=>Object.fromEntries(fields.map(k=>[k,0])),totals={before:empty(),after:empty()};
for(const ending of ['home','open']){const a=collect(undefined,ending),b=collect(baselineRoot,ending),rows=[];
 for(const [ri,r] of a.r.report.entries()){const old=b.r.report[ri];assert.equal(r.id,old.id);assert.equal(r.rhythm,old.rhythm);assert.equal(r.settings.length,old.settings.length);
  for(const [si,s] of r.settings.entries()){const prev=old.settings[si],key=[r.id,r.rhythm,s.style,s.option].join('|'),after=a.motions.get(key),before=b.motions.get(key);
   assert.equal(s.style,prev.style);assert.equal(s.option,prev.option);assert.equal(s.signature,prev.signature,'Harmonic route changed: '+key);harmonySignatures++;
   assert.ok(s.maxFrettedSpan<=4);assert.ok(s.melodyPitchAndTopPreserved&&s.playbackEventsPreserved);settings++;shapes+=s.shapes;
   for(const f of fields){totals.before[f]+=before.stats[f];totals.after[f]+=after.stats[f]}
   const changed=before.signature!==after.signature;if(changed)changedArrangements++;
   if(bank.some(m=>m.id===r.id)&&after.stats.bassExcess<before.stats.bassExcess)improvedMelodies.add(r.id);
   rows.push({id:r.id,rhythm:r.rhythm,style:s.style,option:s.option,changed,
    before:before.stats,after:after.stats,beforeJoin:prev.join,afterJoin:s.join,remainingLargeBassJoins:after.largeBassJoins,
    // Retain complete phrase pitches for representative first routes, including unchanged cases.
    phrase: s.option===1&&s.style==='diatonic'&&r.rhythm==='bar'?{before:before.line,after:after.line}:undefined});
  }
 }
 results.push({ending,rows});
}
assert.ok(totals.after.bassExcess<totals.before.bassExcess,'Large bass register movement did not improve');
assert.equal(totals.after.bassPairs,totals.before.bassPairs,'Bass opportunities changed');
assert.ok(totals.after.melodyOnly<=totals.before.melodyOnly,'Register score dropped harmony to avoid the comparison');
assert.ok(improvedMelodies.size>=2,'The improvement must generalize to contrasting familiar melodies');
const grace=results[0].rows.find(x=>x.id===bank[1].id&&x.rhythm==='bar'&&x.style==='diatonic'&&x.option===1);
assert.equal(Math.abs(grace.beforeJoin.finalMelody.bass-grace.beforeJoin.previousChord.bass),15);
assert.ok(Math.abs(grace.afterJoin.finalMelody.bass-grace.afterJoin.previousChord.bass)<=7);
// A lowest-voice melody is fixed, not a generated accompaniment bass to move.
const lowMelodySignatures=lowControls(baselineRoot);
const compact=process.argv.includes('--summary');
function compactResult(r){const groups=new Map();for(const x of r.rows){const k=x.id+'|'+x.rhythm;
 if(!groups.has(k))groups.set(k,{id:x.id,rhythm:x.rhythm,settings:0,changed:0,before:empty(),after:empty()});const g=groups.get(k);g.settings++;if(x.changed)g.changed++;
 for(const f of fields){g.before[f]+=x.before[f];g.after[f]+=x.after[f]}}
 return {ending:r.ending,comparisons:[...groups.values()],
  remaining:r.rows.filter(x=>x.remainingLargeBassJoins.length).map(x=>({id:x.id,rhythm:x.rhythm,style:x.style,option:x.option,joins:x.remainingLargeBassJoins})),
  references:r.rows.filter(x=>x.phrase).map(x=>({id:x.id,rhythm:x.rhythm,style:x.style,before:x.before,after:x.after,beforeJoin:x.beforeJoin,afterJoin:x.afterJoin,
   phrase:{onsets:x.phrase.after.map(n=>n.at),melody:x.phrase.after.map(n=>n.melody),bassBefore:x.phrase.before.map(n=>n.bass),bassAfter:x.phrase.after.map(n=>n.bass),
    innerBefore:x.phrase.before.map(n=>n.inner),innerAfter:x.phrase.after.map(n=>n.inner)}}))};
}
console.log(JSON.stringify({method:'Mechanical actual built-arranger, fixed-harmony and exact app playback-event comparison; no browser, rendered audio or listening claim.',
 baselineCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:baselineRoot,encoding:'utf8'}).trim(),
 summary:{settings,shapes,harmonySignaturesIdentical:harmonySignatures,changedArrangements,improvedFamiliarMelodies:[...improvedMelodies],lowMelodySignaturesIdentical:lowMelodySignatures,totals},
 results:compact?results.map(compactResult):results},null,2));
}
