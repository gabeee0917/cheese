/* Mechanical comparison of actual built engines, including app playback-event creation.
   Build current source and optionally a disposable baseline worktree first. Requires Acorn.
   No browser initialization, user storage, audio rendering or listening takes place. */
const assert=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const harness=require('./engine-harness.cjs'),NCT=require('../melody-context.js');
const bank=require('../fixtures/familiar-melodies.json').melodies;
const regression={id:'earlier-3-2-1',key:0,mode:'major',ts:[4,4],lead:0,phraseEnds:[4],
 notes:[{m:64,len:1},{m:62,len:1},{m:60,len:2}]};
const baselineRoot=process.argv.find(a=>a.startsWith('--baseline-root='))?.slice(16);
const styles=['diatonic','borrowed','chromatic','jazz','pedal'];
const plain=x=>JSON.parse(JSON.stringify(x));
function prepare(engine,m,rhythm,ending='home'){const {api,C,document}=engine;
 Object.entries({hzKey:String(m.key),hzMode:m.mode,hzVocab:'sevenths',hzEnding:ending,hzRhythm:rhythm,hzBpm:'80'})
  .forEach(([id,value])=>document.getElementById(id).value=value);
 let prev=5;api.hz.notes=m.notes.map(n=>{const p=api.hzPos(n.m,prev);assert.ok(p);prev=p.f;return {...plain(n),...p,_m:n.m}});
 api.hz.lead=m.lead;api.hz.ts=m.ts.slice();api.hz.view={tone:'clean',strum:'pluck',ringAll:false};
 api.hz.tune={name:'Standard',n:plain(C.TUNING),capo:0};
}
function run(engine,options={}){const {api,C,context}=engine,report=[];
 for(const m of options.cases||[...bank,regression])for(const rhythm of options.rhythms||['beat2','bar']){
  prepare(engine,m,rhythm,options.ending||'home');const sourceBefore=JSON.stringify(api.hz.notes),segs=api.hzSegments(),timing=api.hzTiming();
  const settings=[];for(const style of styles){api.hz.style=style;
   const opts=(style==='pedal'?api.pedalOpts(segs):api.hzStyleOptions(style,segs,options.searchOptions||2)).slice(0,2);assert.ok(opts.length);
   opts.forEach((o,option)=>{const signature=crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex'),finalChord=plain(o.slots.at(-1).ch);const segOf=o.segs.flatMap((s,i)=>s.notes.map((_,k)=>({i,k,carry:k===0&&o.holdStarts?.includes(s.start)}))),issues=[],resolved=[];
    o.slots.forEach((s,i)=>o.segs[i].notes.forEach((n,k)=>{if(!k||api.hzFit(s.ch,n.m,style).ok)return;
     const analysis=NCT.analyse(o.segs[i].notes,k,{chordPcs:context.window.GuitarLabArrange.chordPcs(s.ch),
      startBeat:o.segs[i].beat,beatLength:m.ts[1]===8&&m.ts[0]>3&&m.ts[0]%3===0?1.5:4/m.ts[1]});
     const note={index:o.segs[i].start+k,t:timing[o.segs[i].start+k].t,len:n.len,kind:analysis.kind,reason:analysis.reason};
     (analysis.kind==='passing'||analysis.kind==='neighbor'?resolved:issues).push(note);
    }));
    const arranged=context.window.GuitarLabArrange.arrange({notes:api.hz.notes,segOf,slots:o.slots.map(s=>s.ch),
     K:m.key,mode:m.mode,texture:'smart',voice:'top',tuning:C.TUNING,open:true,pedal:o.pedal,style,closeBass:(options.ending||'home')==='home'&&['major','minor'].includes(m.mode)});
    assert.ok(arranged);assert.equal(arranged.shapes.length,m.notes.length);let maxSpan=0;const wideShapes=[];
    arranged.shapes.forEach((s,i)=>{const pitches=s.frets.flatMap((f,k)=>f==null?[]:[C.TUNING[k]+f]);
     assert.equal(C.TUNING[s.mel]+s.frets[s.mel],m.notes[i].m);assert.equal(Math.max(...pitches),m.notes[i].m);
     const fretted=s.frets.filter(f=>f>0),span=fretted.length?Math.max(...fretted)-Math.min(...fretted):0;maxSpan=Math.max(maxSpan,span);
     if(span>4)wideShapes.push({note:i,kind:s.kind,span,frets:plain(s.frets)});
    });
    o.slots.forEach((s,i)=>s.shapes=arranged.shapes.slice(o.segs[i].start,o.segs[i].start+o.segs[i].notes.length));
    const playback=api.hzCreation('full',o),events=playback.notes.filter(n=>n.ni!=null)
     .map(n=>[playback.tuning[n.s]+playback.capo+n.f,n.t,n.d,n.x.acc||0,n.v]);
    let t=m.lead;assert.deepEqual(plain(events),m.notes.map(n=>{const e=[n.m,t,n.len,n.acc||0,Math.max(.05,Math.min(1,n.vel??.82))];t+=n.len+(n.gap||0);return e}));
    assert.equal(playback.bpm,80);assert.equal(playback.tone,'clean');assert.equal(JSON.stringify(api.hz.notes),sourceBefore);
    if(options.inspectArrangement)options.inspectArrangement({melody:m,rhythm,style,option:option+1,optionObject:o,playback,arranged,segOf,timing});
    const phraseEnds=m.phraseEnds.map(end=>{let ni=-1;timing.forEach((n,k)=>{if(n.t<end-1e-6)ni=k});
     let si=0;o.segs.forEach((s,k)=>{if(s.start<=ni)si=k});const ch=o.slots[si].ch;
     return {end,melody:m.notes[ni].m,chord:C.chordName(ch.r,ch.q),root:ch.r,bass:o.pedal??ch.b??ch.r};
    });
    const snapshot=ni=>{const sh=arranged.shapes[ni],pitches=sh.frets.flatMap((f,k)=>f==null?[]:[C.TUNING[k]+f]).sort((a,b)=>a-b);return {at:timing[ni].t,bass:pitches[0],inner:pitches.slice(1,-1),melody:m.notes[ni].m}};
    const join={previousChord:o.segs.length>1?snapshot(o.segs.at(-2).start):null,lastChord:snapshot(o.segs.at(-1).start),finalMelody:snapshot(m.notes.length-1)};
    settings.push({style,option:option+1,signature,finalChord,join,chords:o.slots.map(s=>C.chordName(s.ch.r,s.ch.q)+(s.ch.b!=null?'/'+C.ROOTS[s.ch.b]:'')),
     pedal:o.pedal,unconfirmed:issues,resolved,phraseEnds,shapes:arranged.shapes.length,maxFrettedSpan:maxSpan,
     wideShapes,melodyPitchAndTopPreserved:true,playbackEventsPreserved:true});
   });
  }
  report.push({id:m.id,rhythm,notes:m.notes.length,segmentBeats:plain(segs.map(s=>s.beat)),settings});
 }
 prepare(engine,bank[1],'beat2');
 const seg={beat:8,beats:3,start:5,notes:api.hz.notes.slice(5,7)};
 const probe={source:'Amazing Grace, A quarter then G half, aligned beats 8–11',
  D:api.segWeight({r:2,q:'maj',cat:'diatonic',deg:'5'},seg,3,10,'diatonic',7).w,
  G:api.segWeight({r:7,q:'maj',cat:'diatonic',deg:'1'},seg,3,10,'diatonic',7).w};
 prepare(engine,bank[0],'bar');const end=api.hzSegments().at(-1),g=api.segWeight({r:7,q:'maj',cat:'diatonic',deg:'1'},end,7,8,'diatonic',7);
 const boundaryProbe={source:'Ode to Joy, final A dotted quarter to G eighth and G half, with the preceding B',G:g&&g.w};
 return {probe,boundaryProbe,report};
}
module.exports={prepare,run,bank,regression};
if(require.main===module){
const current=run(harness()),baseline=baselineRoot?run(harness({root:path.resolve(baselineRoot)})):undefined;
const baselineCommit=baselineRoot?execFileSync('git',['rev-parse','HEAD'],{cwd:baselineRoot,encoding:'utf8'}).trim():undefined;
function totals(r){const all=r.report.flatMap(x=>x.settings);return {settings:all.length,shapes:all.reduce((a,x)=>a+x.shapes,0),
 unconfirmed:all.reduce((a,x)=>a+x.unconfirmed.length,0),unconfirmedBeats:all.reduce((a,x)=>a+x.unconfirmed.reduce((b,n)=>b+n.len,0),0),
 resolved:all.reduce((a,x)=>a+x.resolved.length,0),maxFrettedSpan:Math.max(...all.map(x=>x.maxFrettedSpan)),wideShapes:all.reduce((a,x)=>a+x.wideShapes.length,0)}}
assert.ok(totals(current).maxFrettedSpan<=4,'Generated shapes exceed the four-fret reach limit');
assert.ok(current.probe.G>current.probe.D,'The resolved Amazing Grace candidate should outrank the held non-chord tone');
assert.ok(Number.isFinite(current.boundaryProbe.G),'The longer boundary passing tone should admit G');
for(const r of current.report.filter(x=>x.id===regression.id))assert.equal(r.settings[0].phraseEnds.at(-1).root,0);
function summary(r){return {...r,report:r.report.map(x=>({id:x.id,rhythm:x.rhythm,...totals({report:[x]}),
 plainChords:x.settings[0].chords,plainPhraseEnds:x.settings[0].phraseEnds}))}}
const compact=process.argv.includes('--summary');
console.log(JSON.stringify({method:'Mechanical actual-engine and app playback-event checks; not a browser, audio rendering or listening assessment.',
 baselineCommit,totals:{current:totals(current),baseline:baseline&&totals(baseline)},current:compact?summary(current):current,baseline:compact&&baseline?summary(baseline):baseline},null,2));

}
