/* Build both checkouts first. Mechanical checks of actual built engines and app playback events.
   Requires Acorn. This does not initialize a browser, render audio or assess listening. */
const assert=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const harness=require('./engine-harness.cjs'),E=require('../ending-policy.js');
const {run,prepare,bank,regression}=require('./audit-non-chord-context.cjs');
const baselineRoot=process.argv.find(a=>a.startsWith('--baseline-root='))?.slice(16);
if(!baselineRoot)throw Error('Supply --baseline-root for the unchanged/open compatibility comparison');
const firstPhrase={...bank[0],id:'ode-to-joy-first-phrase',notes:bank[0].notes.slice(0,15),phraseEnds:[16]};
// Source bar 4 changes from G support on B to D support at the written A eighth.
// This reduced cadence grid is a benchmark, not a production-engine song rule or full source accompaniment.
const cadenceGrid={...firstPhrase,id:'ode-to-joy-source-cadence-grid',notes:firstPhrase.notes.map((n,i)=>({...n,chord:i===13}))};
const cases=[...bank,firstPhrase,regression],results=[];let openSignatures=0,closedFirstImproved=0;
function tier(engine,m,s,ending){return E.rank(s.finalChord,{key:m.key,mode:m.mode,melody:m.notes.at(-1).m,
 pitches:engine.context.window.GuitarLabArrange.chordPcs(s.finalChord),open:ending==='open'})}
function collect(ending,root){const engine=harness(root?{root:path.resolve(root)}:{}),r=run(engine,{ending,cases});r.report.push(...run(engine,{ending,cases:[cadenceGrid],rhythms:['manual']}).report);return {engine,r}}
for(const ending of ['home','open']){
 const current=collect(ending),before=collect(ending,baselineRoot);let settingCount=0,shapeCount=0,beforeSettings=0,beforeShapes=0,lowerAlternativesBefore=0,lowerAlternativesAfter=0;
 const rows=current.r.report.map((r,i)=>{const b=before.r.report[i],m=[...cases,cadenceGrid].find(x=>x.id===r.id);
  assert.equal(r.id,b.id);assert.equal(r.rhythm,b.rhythm);
  if(ending==='open'){assert.deepEqual(r.settings.map(x=>x.signature),b.settings.map(x=>x.signature),r.id+' open route changed');openSignatures+=r.settings.length}
  const firstByStyle=r.settings.filter(s=>s.option===1).map(s=>{const old=b.settings.find(x=>x.style===s.style&&x.option===1),nt=tier(current.engine,m,s,ending),bt=tier(before.engine,m,old,ending);
   if(ending==='home'){assert.ok(nt>=bt,r.id+' closed destination priority regressed');if(nt>bt)closedFirstImproved++;
    r.settings.filter(x=>x.style===s.style).forEach(x=>assert.ok(tier(current.engine,m,x,ending)>=nt,'Template undid ending'));
    if(r.rhythm==='bar'&&r.id!=='ode-to-joy-first-phrase')assert.equal(nt,2,r.id+' bar-grid home ending');
    if(r.id==='ode-to-joy-first-phrase'&&r.rhythm==='beat2')assert.equal(nt,1,'Ode first phrase keeps a dominant question');
    if(r.id===cadenceGrid.id)assert.equal(nt,1,'The source cadence grid keeps the dominant arrival');
   }
   return {style:s.style,before:{lastTwo:old.chords.slice(-2),tier:bt,phraseEnds:old.phraseEnds,join:old.join},
    after:{lastTwo:s.chords.slice(-2),tier:nt,phraseEnds:s.phraseEnds,join:s.join}};
  });
  if(ending==='home')for(const r0 of [r,b])for(const style of ['diatonic','borrowed','chromatic','jazz','pedal']){
   const ss=r0.settings.filter(x=>x.style===style),e=r0===r?current.engine:before.engine;
   const count=ss.filter(x=>tier(e,m,x,ending)<tier(e,m,ss[0],ending)).length;
   if(r0===r)lowerAlternativesAfter+=count;else lowerAlternativesBefore+=count;
  }
  beforeSettings+=b.settings.length;beforeShapes+=b.settings.reduce((n,s)=>n+s.shapes,0);
  r.settings.forEach(s=>{assert.ok(s.maxFrettedSpan<=4);assert.ok(s.melodyPitchAndTopPreserved&&s.playbackEventsPreserved);settingCount++;shapeCount+=s.shapes});
  return {id:r.id,rhythm:r.rhythm,beforeSettings:b.settings.length,afterSettings:r.settings.length,firstByStyle};
 });
 results.push({ending,beforeSettings,beforeShapes,settings:settingCount,shapes:shapeCount,lowerAlternativesBefore,lowerAlternativesAfter,localProbe:current.r.probe,boundaryProbe:current.r.boundaryProbe,rows});
}
// These original controls check that the new tonal policy does not impose a tonal cadence on modal settings.
const modalControl={id:'original-modal-compatibility-control',key:0,ts:[4,4],lead:0,phraseEnds:[8],notes:
 [60,62,65,67,65,62,60].map((m,i)=>({m,len:i===6?2:1}))};
let modalSignatures=0;
for(const mode of ['dorian','phrygian','lydian','mixolydian'])for(const rhythm of ['beat2','bar']){
 const m={...modalControl,mode},a=harness(),b=harness({root:path.resolve(baselineRoot)});prepare(a,m,rhythm);prepare(b,m,rhythm);
 for(const style of ['diatonic','borrowed','chromatic','jazz','pedal']){
  const get=e=>{e.api.hz.style=style;const segs=e.api.hzSegments(),o=style==='pedal'?e.api.pedalOpts(segs).slice(0,2):e.api.kbest(style,segs,2);return Array.from(o,x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'))};
  const x=get(a),y=get(b);assert.deepEqual(x,y,mode+' route changed');modalSignatures+=x.length;
 }
}
const compact=process.argv.includes('--summary');
console.log(JSON.stringify({method:'Mechanical actual-engine, exact melody/playback-event/level and guitar-reach comparison; no browser, rendered audio or listening claim.',
 baselineCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:baselineRoot,encoding:'utf8'}).trim(),
 summary:{settings:results.reduce((n,r)=>n+r.settings,0),shapes:results.reduce((n,r)=>n+r.shapes,0),closedFirstImproved,openSignaturesIdentical:openSignatures,modalSignaturesIdentical:modalSignatures},
 results:compact?results.map(r=>({...r,rows:undefined,changes:r.rows.flatMap(row=>row.firstByStyle.filter(s=>s.after.tier>s.before.tier).map(s=>({id:row.id,rhythm:row.rhythm,style:s.style,before:s.before.lastTwo,after:s.after.lastTwo,fromTier:s.before.tier,toTier:s.after.tier}))),
 referenceRoutes:r.rows.filter(row=>(row.id===bank[0].id||row.id===bank[1].id)&&row.rhythm==='bar'||row.id===cadenceGrid.id).map(row=>({id:row.id,rhythm:row.rhythm,diatonic:row.firstByStyle.find(s=>s.style==='diatonic')}))})):results},null,2));
