/* Inspect actual selected pitches, independently of the production alignment cost.
   Build both checkouts. Requires Acorn. No browser, audio rendering or listening. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process'),{collect,lowControls,cases}=require('./audit-bass-register.cjs');
const {bank}=require('./audit-non-chord-context.cjs');
const E=require('../ending-policy.js');
const root=process.argv.find(a=>a.startsWith('--baseline-root='))?.slice(16);
if(!root)throw Error('Supply --baseline-root for the previous review build');
const oldBank=JSON.parse(fs.readFileSync(path.join(root,'harm/fixtures/familiar-melodies.json'),'utf8')).melodies;
for(const m of bank)for(const field of ['id','notes','key','mode','ts','lead','phraseEnds'])assert.deepEqual(m[field],oldBank.find(b=>b.id===m.id)[field]);
// Exact pitch multiset intersection, not the production DP, weights or insert/delete cost.
function shared(A,B){let i=0,j=0,n=0;while(i<A.length&&j<B.length){if(A[i]===B[j]){n++;i++;j++}else if(A[i]<B[j])i++;else j++}return n}
function stats(motion,melody){const s={...motion.stats,innerOpportunities:0,commonInnerPitches:0,innerPitchEdits:0,densityDelta:0,densityChanges:0,innerNotes:0,connectedBassOverOctave:0};
 motion.line.forEach((b,i)=>{s.innerNotes+=b.inner.length;if(!i)return;const a=motion.line[i-1],n=shared(a.inner,b.inner),delta=Math.abs(a.inner.length-b.inner.length);
  s.innerOpportunities+=Math.min(a.inner.length,b.inner.length);s.commonInnerPitches+=n;s.innerPitchEdits+=a.inner.length+b.inner.length-2*n;s.densityDelta+=delta;if(delta)s.densityChanges++;
  if(a.bass!=null&&b.bass!=null&&Math.abs(a.bass-b.bass)>12&&b.at<=a.at+melody.notes[i-1].len+1e-6)s.connectedBassOverOctave++;
 });return s;
}
function controlled(before,after){const c={pairs:0,opportunities:0,beforeEdits:0,afterEdits:0,beforeCommon:0,afterCommon:0};
 for(let i=1;i<before.line.length;i++){const a=before.line[i-1].inner,b=before.line[i].inner,x=after.line[i-1].inner,y=after.line[i].inner;
  if(a.length!==x.length||b.length!==y.length)continue;const old=shared(a,b),now=shared(x,y);c.pairs++;c.opportunities+=Math.min(a.length,b.length);
  c.beforeEdits+=a.length+b.length-2*old;c.afterEdits+=x.length+y.length-2*now;c.beforeCommon+=old;c.afterCommon+=now;
 }return c;
}
const rows=[],beforeTotal={},afterTotal={},controlledTotal={},improved=new Set();let settings=0,shapes=0,changed=0,homeBassChecks=0;
const add=(to,from)=>{for(const [k,v] of Object.entries(from))to[k]=(to[k]||0)+v};
for(const ending of ['home','open']){const a=collect(undefined,ending),b=collect(root,ending);
 for(const [ri,r] of a.r.report.entries()){const old=b.r.report[ri];assert.equal(r.id,old.id);assert.equal(r.rhythm,old.rhythm);assert.equal(r.settings.length,old.settings.length);
  const melody=cases.find(m=>m.id===r.id);assert.ok(melody);
  for(const [si,s] of r.settings.entries()){const prev=old.settings[si],key=[r.id,r.rhythm,s.style,s.option].join('|'),am=a.motions.get(key),bm=b.motions.get(key);
   assert.equal(s.style,prev.style);assert.equal(s.option,prev.option);assert.equal(s.signature,prev.signature,'Harmonic route changed: '+key);
   assert.ok(s.maxFrettedSpan<=4&&s.melodyPitchAndTopPreserved&&s.playbackEventsPreserved);settings++;shapes+=s.shapes;
   const before=stats(bm,melody),after=stats(am,melody),c=controlled(bm,am),diff=am.signature!==bm.signature;if(diff)changed++;
   if(ending==='home'&&s.pedal==null&&s.finalChord.b==null&&E.rank(s.finalChord,{key:melody.key,mode:melody.mode,melody:melody.notes.at(-1).m,pitches:a.engine.context.window.GuitarLabArrange.chordPcs(s.finalChord)})===2){
    const pc=((am.line.at(-1).bass-melody.key)%12+12)%12;assert.ok([0,melody.mode==='minor'?3:4].includes(pc),'Home arrival weakened to an unsupported bass: '+key);homeBassChecks++;
   }
   add(beforeTotal,before);add(afterTotal,after);add(controlledTotal,c);
   if(bank.some(m=>m.id===r.id)&&c.afterEdits<c.beforeEdits)improved.add(r.id);
   rows.push({ending,id:r.id,rhythm:r.rhythm,style:s.style,option:s.option,changed:diff,before,after,controlled:c,beforeJoin:prev.join,afterJoin:s.join,
    phrase:ending==='home'&&s.style==='diatonic'&&s.option===1&&r.rhythm==='bar'?{
     onsets:am.line.map(n=>n.at),melody:am.line.map(n=>n.melody),bassBefore:bm.line.map(n=>n.bass),bassAfter:am.line.map(n=>n.bass),
     innerBefore:bm.line.map(n=>n.inner),innerAfter:am.line.map(n=>n.inner)}:undefined});
  }
 }
}
assert.equal(afterTotal.bassPairs,beforeTotal.bassPairs,'An accompaniment bass disappeared');
assert.ok(afterTotal.melodyOnly<=beforeTotal.melodyOnly,'Dropped accompaniment created apparent voice-leading gains');
assert.ok(afterTotal.connectedBassOverOctave<=beforeTotal.connectedBassOverOctave,'A connected phrase acquired an octave-plus bass jump');
assert.ok(controlledTotal.afterEdits<controlledTotal.beforeEdits,'No improvement on joins with identical before/after voice counts: '+JSON.stringify(controlledTotal));
assert.ok(improved.size>=2,'The controlled improvement must generalize to contrasting familiar tunes');
const lowMelodySignaturesIdentical=lowControls(root),groups=new Map();
for(const x of rows){const k=[x.ending,x.id,x.rhythm].join('|');if(!groups.has(k))groups.set(k,{ending:x.ending,id:x.id,rhythm:x.rhythm,settings:0,changed:0,before:{},after:{},controlled:{}});
 const g=groups.get(k);g.settings++;if(x.changed)g.changed++;add(g.before,x.before);add(g.after,x.after);add(g.controlled,x.controlled);
}
const compact=process.argv.includes('--summary'),rank=x=>x.controlled.beforeEdits-x.controlled.afterEdits;
console.log(JSON.stringify({method:'Mechanical actual-engine, exact playback-event and selected-pitch comparison; pitch intersection metrics are independent of the production matcher. No rendered audio or listening claim.',
 baselineCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),
 summary:{settings,shapes,harmonicRoutesIdentical:settings,changedArrangements:changed,improvedFamiliarMelodies:[...improved],lowMelodySignaturesIdentical,homeBassChecks,
  before:beforeTotal,after:afterTotal,controlled:controlledTotal},
 results:compact?{comparisons:[...groups.values()],references:rows.filter(x=>x.phrase),
  improvements:rows.filter(x=>rank(x)>0).sort((a,b)=>rank(b)-rank(a)).slice(0,8),
  regressions:rows.filter(x=>rank(x)<0).sort((a,b)=>rank(a)-rank(b)).slice(0,5)}:rows},null,2));
