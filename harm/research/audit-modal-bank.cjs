/* Fixed complete phrases through the actual built engines and playback-event creator.
   Requires Acorn and a built current.html. No browser, rendered sound or listening. */
const assert=require('node:assert/strict'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const harness=require('./engine-harness.cjs'),{run,bank,regression}=require('./audit-non-chord-context.cjs');
const baselineRoot=process.argv.find(a=>a.startsWith('--baseline-root='))?.slice(16);
function collect(engine){const voices=[];
 const report=['home','open'].flatMap(ending=>run(engine,{ending,cases:[...bank,regression],rhythms:['beat2','bar'],
  inspectArrangement:({melody,rhythm,style,option,arranged,timing})=>{
   if(ending!=='home'||rhythm!=='bar'||option!==1||!['diatonic','jazz'].includes(style))return;
   if(!['drunken-sailor-terry-verse','greensleeves-fontaine-verse'].includes(melody.id))return;
   voices.push({id:melody.id,style,line:arranged.shapes.map((s,i)=>{const pitches=s.frets.flatMap((f,k)=>f==null?[]:[engine.C.TUNING[k]+f]).sort((a,b)=>a-b);
    return {at:timing[i].t,melody:melody.notes[i].m,bass:pitches.length>1?pitches[0]:null,inner:pitches.slice(1,-1),frets:s.frets};})});
  }}).report.map(r=>({...r,ending})));
 const all=report.flatMap(r=>r.settings);
 return {report,voices,totals:{settings:all.length,shapes:all.reduce((a,s)=>a+s.shapes,0),maxFrettedSpan:Math.max(...all.map(s=>s.maxFrettedSpan)),
  warnings:all.reduce((a,s)=>a+s.unconfirmed.length,0),warningBeats:all.reduce((a,s)=>a+s.unconfirmed.reduce((b,n)=>b+n.len,0),0)}};
}
function summary(data){return {...data,examples:data.examples.map(r=>({id:r.id,ending:r.ending,rhythm:r.rhythm,settings:r.settings,
 distinctFirstRoutes:r.distinctFirstRoutes,warningNotes:r.routes.reduce((a,s)=>a+s.warnings.length,0),
 warningBeats:r.routes.reduce((a,s)=>a+s.warnings.reduce((b,n)=>b+n.len,0),0),
 routes:['drunken-sailor-terry-verse','greensleeves-fontaine-verse'].includes(r.id)?r.routes.map(s=>({style:s.style,option:s.option,chords:s.chords,pedal:s.pedal,
  phraseEnds:r.ending==='home'&&r.rhythm==='bar'?s.phraseEnds:undefined,
  join:r.ending==='home'&&r.rhythm==='bar'?s.join:undefined,warnings:s.warnings})):undefined}))};}
module.exports={summary};
if(require.main===module){
const current=collect(harness()),baseline=baselineRoot?collect(harness({root:path.resolve(baselineRoot)})):null;
assert.ok(current.totals.maxFrettedSpan<=4);let unchanged=0;
if(baseline){assert.equal(current.report.length,baseline.report.length);
 current.report.forEach((r,i)=>{assert.equal(r.settings.length,baseline.report[i].settings.length);
  r.settings.forEach((s,j)=>{assert.equal(s.signature,baseline.report[i].settings[j].signature,'Bank extension changed a generated route');unchanged++});
 });
 assert.deepEqual(current.totals,baseline.totals);
}
const examples=current.report.map(r=>({id:r.id,ending:r.ending,rhythm:r.rhythm,settings:r.settings.length,
 distinctFirstRoutes:new Set(r.settings.filter(s=>s.option===1).map(s=>JSON.stringify([s.chords,s.pedal??null]))).size,
 routes:r.settings.map(s=>({style:s.style,option:s.option,chords:s.chords,pedal:s.pedal,phraseEnds:s.phraseEnds,
  warnings:s.unconfirmed,join:s.join,shapes:s.shapes,maxFrettedSpan:s.maxFrettedSpan,
  melodyPitchAndTopPreserved:s.melodyPitchAndTopPreserved,playbackEventsPreserved:s.playbackEventsPreserved}))}));
const data={method:'Mechanical actual-engine/own-playback-event checks at 80 BPM, clean/pluck and fixed programmed level. No browser, sound rendering or listening.',
 baselineCommit:baselineRoot&&execFileSync('git',['rev-parse','HEAD'],{cwd:path.resolve(baselineRoot),encoding:'utf8'}).trim(),
 unchangedRoutes:unchanged,totals:{current:current.totals,baseline:baseline?.totals},
 sources:bank.map(m=>({id:m.id,edition:m.edition,source:m.source,mode:m.mode,notes:m.notes.length,phraseEnds:m.phraseEnds})),examples,voices:current.voices};
console.log(JSON.stringify(process.argv.includes('--full')?data:summary(data),null,2));
}
