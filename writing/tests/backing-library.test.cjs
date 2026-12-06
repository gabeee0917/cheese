const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const L=require('../dist/assets/backing-library-data.js');
const coreSource=fs.readFileSync('dist/assets/legacy-3.js','utf8');
const core=coreSource.slice(coreSource.indexOf('const ROOTS='),coreSource.indexOf('function cleanFrets'));
const factory=coreSource.slice(coreSource.indexOf('function factoryShape('),coreSource.indexOf('function options('));
const ctx={console,Math,Float32Array,WeakMap,Set,Map,Uint8Array,ArrayBuffer,DataView,Blob,
 localStorage:{getItem:()=>null,setItem:()=>{}},document:{getElementById:id=>id==='btStatus'?{textContent:''}:null},
 setTimeout:()=>1,clearTimeout:()=>{},CustomEvent:class{constructor(type){this.type=type;}}};
vm.createContext(ctx);vm.runInContext(core+factory+';testCore={ROOTS,TUNING,DEG,CHORDS,mod,chordName,factoryShape};',ctx);
ctx.window={GuitarLabCore:ctx.testCore,GuitarLabBackingLibraryData:L,dispatchEvent:()=>{}};
let source=fs.readFileSync('dist/assets/legacy-11.js','utf8');
// Keep the real data, state, chord logic and scheduler; bypass DOM rendering.
source=source.replace(/\ninit\(\);\n/, '\nrenderAll=()=>{TL=timeline();};\n');
vm.runInContext(source,ctx);
const B=ctx.window.GuitarLabBacking;
assert.equal(L.GROOVES.length,100);assert.equal(new Set(L.GROOVES.map(g=>g.id)).size,100);
assert.equal(L.FAMILIES.length,11);
let arrangements=0;
for(const row of L.GROOVES){
 const g=B.GENRES[row.id];assert(g,row.id);assert(L.FAMILIES.some(f=>f[0]===row.family));
 assert(B.DRUMS[g.drums],row.id+' drum pattern');assert(B.BASS[g.bass],row.id+' bass pattern');assert(B.GTR[g.gtr],row.id+' guitar pattern');assert(B.KEYS[g.keys],row.id+' keys pattern');assert(B.KITS[g.kit]);
 assert(g.bpm>=40&&g.bpm<=400);assert(B.METERS[g.meter]);
 for(const id of g.progs){assert(B.PROGS[id],id);const p=B.parseProg(B.PROGS[id][2]);assert(p.length);for(const c of p){assert(Number.isFinite(c.bars)&&c.bars>0);assert(c.q==='auto'||ctx.testCore.CHORDS[c.q],id+' '+c.q);}}
 B.loadGroove(row.id);assert.equal(B.S.genre,row.id);assert.equal(B.S.bpm,g.bpm);assert.equal(B.S.meter,g.meter);
 assert.equal(B.S.parts.drums.on,g.drumsOn!==false);assert.equal(B.S.parts.gtr.on,g.gtrOn!==false);
 const patterns=B.patterns(),n=B.METERS[g.meter].steps;
 for(const [voice,seq]of Object.entries(patterns.drums)){assert(/^[.Xxog]+$/.test(seq),row.id+' drum tokens '+voice);assert.equal(seq.length%n,0,row.id+' drum bar length '+voice);}
 for(const seq of [patterns.bass,...patterns.gtr,patterns.keys].filter(s=>s&&s!=='P'))assert.equal(seq.length%n,0,row.id+' pitched pattern bar length');
 for(let key=0;key<12;key++){
  B.S.key=key;const t=B.timeline();assert(t.total>0&&Number.isFinite(t.total));
  for(const c of t.chords){assert(c.r>=0&&c.r<12);assert(ctx.testCore.CHORDS[c.q],row.id+' '+c.q);assert(c.keys.every(Number.isFinite));assert.equal(c.grip.length,6);}
  arrangements++;
 }
}
// A genre change with "keep chords" must retain actual chord qualities, not
// reinterpret old Auto chords through a new genre's dominant-chord policy.
B.loadGroove('pop');B.S.key=2;B.S.bpm=137;
const before=B.timeline().chords.map(c=>[c.r,c.q,c.steps]);
B.loadGroove('funk',{keepProg:true,keepTempo:true});
assert.deepEqual(Array.from(B.timeline().chords,c=>Array.from([c.r,c.q,c.steps])),Array.from(before,c=>Array.from(c)));
assert.equal(B.S.key,2);assert.equal(B.S.bpm,137);
B.loadGroove('pop');B.S.meter='3/4';assert.doesNotThrow(()=>B.patterns());assert.equal(B.patterns().drums.k.length,12);
B.loadGroove('afro_six');B.S.meter='12/8';assert.equal(B.patterns().drums.bell.length,24);
B.loadGroove('reggae');assert.equal(B.patterns().drums.k[0],'.');assert.equal(B.patterns().drums.k[8],'X');
assert.equal(B.GTR.lib_skank['4/4'],'..C...C...C...C.');
assert(!source.includes('b_swirl'),'the old overlapping brush wash must be gone');
assert(!B.KITMAP.brush.acc,'brush taps must not jump to the aggressive slap layer');
for(const id of ['jazz','country','waltz'])assert.equal(B.GENRES[id].kit,'acoustic');
assert.equal(B.parseProg('1@1/0').length,0);assert.equal(B.parseProg('1@1/2')[0].bars,.5);
assert.equal(B.parseProg(B.PROGS.jb[2]).reduce((n,c)=>n+c.bars,0),12);
console.log(`PASS ${arrangements} arrangements in all keys; 100 preset references, pattern lengths, chord preservation, meter conversion, reggae placement and brush changes`);

// Isolate audio I/O to exercise the real preview transaction and cancellation.
// The original object identities matter: mixer controls close over each part.
(async()=>{
 const timers=[],engines=[],steps=[],storage=[];
 const audio={state:'running',currentTime:10,destination:{}};
 const fx=()=>{const e={ctx:audio,loops:[{stop(){this.stopped=true;},disconnect(){}}],crackle:{stop(){this.stopped=true;},disconnect(){}},out:{gain:{cancelScheduledValues(){},setTargetAtTime(){}},disconnect(){}}};engines.push(e);return e;};
 const c={...ctx,setTimeout:f=>{timers.push(f);return timers.length;},localStorage:{getItem:()=>null,setItem:(...v)=>storage.push(v)},
  previewEngine:fx,previewStep:(e,g,t)=>steps.push({g,t}),window:{GuitarLabCore:{...ctx.testCore,prepareAudio:async()=>{},getAudioCtx:()=>audio},GuitarLabBackingLibraryData:L,dispatchEvent:()=>{}}};
 vm.createContext(c);
 const previewSource=source.replace('renderAll=()=>{TL=timeline();};','renderAll=()=>{TL=timeline();};engine=previewEngine;scheduleStep=previewStep;loadBand=async()=>true;');
 vm.runInContext(previewSource,c);
 const A=c.window.GuitarLabBacking,parts=A.S.parts,drums=A.S.parts.drums,progression=A.S.prog,prior=JSON.stringify(A.S);
 assert.equal(await A.previewGroove('bossa'),true);
 assert.equal(JSON.stringify(A.S),prior);assert.equal(A.S.parts,parts);assert.equal(A.S.parts.drums,drums);assert.equal(A.S.prog,progression);assert.equal(storage.length,0);
 assert.equal(steps.length,32);const delta=steps[1].t-steps[0].t;
 for(let i=1;i<steps.length;i++)assert(Math.abs(steps[i].t-steps[i-1].t-delta)<1e-9,'preview timing must use one fixed clock origin');
 A.stopPreview();assert.equal(A.PREVIEW.id,null);assert(engines[0].disposed);for(const f of timers)f();assert(engines[0].loops.every(l=>l.stopped));assert(engines[0].crackle.stopped);
 let release;c.window.GuitarLabCore.prepareAudio=()=>new Promise(r=>release=r);
 const pending=A.previewGroove('reggae');A.stopPreview();release();assert.equal(await pending,false);assert.equal(engines.length,1);assert.equal(JSON.stringify(A.S),prior);
 c.window.GuitarLabCore.prepareAudio=async()=>{throw Error('Audio unavailable');};await assert.rejects(A.previewGroove('funk'),/Audio unavailable/);assert.equal(A.PREVIEW.id,null);assert.equal(JSON.stringify(A.S),prior);
 console.log('PASS preview state isolation, fixed scheduling clock, cancellation, failure cleanup and looping-source disposal');
})().catch(e=>{console.error(e);process.exitCode=1;});
