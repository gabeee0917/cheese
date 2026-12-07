const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../dist/assets/riff-model.js');
const deepFreeze=value=>{if(value&&typeof value==='object'){Object.freeze(value);Object.values(value).forEach(deepFreeze);}return value;};
let cases=0,branches=0;
function support(source,chords,start,end){let total=0,matched=0;for(const e of source)if(e.midi!==null)for(const c of chords){const length=Math.max(0,Math.min(end,e.beat+e.duration,c.beat+c.duration)-Math.max(start,e.beat,c.beat));total+=length;if(c.pcs.includes(M.mod(e.midi)))matched+=length;}return{total,matched,percent:total?Number((matched/total*100).toFixed(1)):null};}
function verify(source,chords,result,options){
 const b=result.bridge,target=chords[options.targetIndex],expected=support(source,result.progression,b.start,b.end);
 assert.deepEqual(result.events,source,'Harmony branches retain every original melody field');
 assert.deepEqual(result.progression.find(c=>c.beat===target.beat),target,'The destination and all its metadata stay exact');
 assert.equal(M.span(result.progression),M.span(chords),'Changing the connection does not shift the rest of the song');
 for(let i=0;i<chords.length;i++)if(i!==options.targetIndex-1)assert.deepEqual(result.progression.find(c=>c.beat===chords[i].beat),chords[i],'Every other original chord stays exact');
 for(let i=0;i<result.progression.length;i++){const c=result.progression[i];assert.ok(c.duration>=.0625-1e-6);if(i)assert.ok(Math.abs(result.progression[i-1].beat+result.progression[i-1].duration-c.beat)<1e-6,'The changed route has neither gaps nor overlapping chords');}
 const cutPoints=[...new Set(chords.concat(result.progression).flatMap(c=>[c.beat,c.beat+c.duration]).concat([b.start,b.end]))].sort((a,c)=>a-c);
 for(let i=1;i<cutPoints.length;i++){const at=(cutPoints[i-1]+cutPoints[i])/2;if(at>=b.start&&at<b.end)continue;const old=chords.find(c=>at>=c.beat&&at<c.beat+c.duration),next=result.progression.find(c=>at>=c.beat&&at<c.beat+c.duration);assert.deepEqual([next?.r,next?.pcs],[old?.r,old?.pcs],'Harmony outside the window sounds exactly as before');}
 assert.equal(b.support.percent,expected.percent,'Support uses the actual held-note overlap, not only note attacks');
 assert.ok(Math.abs(b.support.sounding-expected.total)<1e-6&&Math.abs(b.support.matched-expected.matched)<1e-6);
 if(expected.total)assert.ok(expected.matched/expected.total*100+1e-6>=(options.minimumSupport||0),'The selected support threshold is honoured');
 for(const cell of b.support.cells)for(const note of cell.notes){assert.equal(note.chordTone,cell.chord.pcs.includes(M.mod(note.midi)));assert.ok(note.duration>0&&note.role);}
 assert.equal(result.signature,M.harmonicBridgeSignature(source,result.progression));assert.notEqual(result.signature,M.harmonicBridgeSignature(source,chords));
 assert.ok(result.kept&&result.changed&&result.why&&result.development.kind==='bridge');
 const added=b.chords,r=target.r,last=added.at(-1);for(const c of added){assert.ok(c.beat>=b.start-1e-6&&c.beat+c.duration<=b.end+1e-6);assert.deepEqual([...new Set(c.intervals.map(n=>M.mod(c.r+n)))],c.pcs);}
 if(b.method==='dominant')assert.equal(last.r,M.mod(r+7));
 if(b.method==='iiV'){assert.equal(added.length,2);assert.equal(added[0].r,M.mod(r+2));assert.equal(last.r,M.mod(r+7));const minor=target.pcs.includes(M.mod(r+3))&&!target.pcs.includes(M.mod(r+4));assert.ok(minor?added[0].q==='m7b5':['m7','m9'].includes(added[0].q));}
 if(b.method==='tritone'){assert.equal(last.r,M.mod(r+1));assert.ok([M.mod(r+5),M.mod(r+11)].every(pc=>last.pcs.includes(pc)),'The substitute keeps the dominant guide-tone tritone');}
 if(b.method==='diminished'){assert.equal(last.r,M.mod(r-1));assert.ok(['dim','dim7'].includes(last.q));}
 if(b.method==='plagal'){assert.ok(added.every(c=>c.r===M.mod(r+5)));if(added.length===2){assert.ok(added[0].pcs.includes(M.mod(last.r+4)));assert.ok(last.pcs.includes(M.mod(last.r+3)));}}
 branches++;
}
for(let key=0;key<12;key++)for(const [mode,scale] of Object.entries(M.MODES))for(const quality of ['maj7','m7']){
 const parsed=M.parse('1:2 3:0.5@1 5:2@2 r:0.5@3 6:1@4 5:1@5 2:1@6 1:1@7',{key});
 const source=deepFreeze(M.finger(parsed.map((e,i)=>{const degree=e.midi===null?0:M.MODES.major.indexOf(M.mod(e.midi-key));return{...e,midi:e.midi===null?null:e.midi+scale[degree]-M.MODES.major[degree],custom:{retain:i}};})));
 const chords=deepFreeze([[0,'maj7'],[2,'m7'],[5,quality],[7,'7']].map(([step,q],i)=>({r:M.mod(key+step),q,pcs:M.QUALITIES[q].map(n=>M.mod(key+step+n)),intervals:M.copy(M.QUALITIES[q]),beat:i*2,duration:2,custom:{keep:i}}))),frozen=JSON.stringify([source,chords]);
 for(const method of Object.keys(M.bridgeMethods))for(const timing of ['even','late','varied'])for(const space of ['half','whole']){
  const options={key,mode,method,timing,space,targetIndex:2,seed:12},batch=M.harmonyBridges(source,chords,options);assert.ok(batch.ideas.length||batch.notice);assert.equal(new Set(batch.ideas.map(r=>r.signature)).size,batch.ideas.length);for(const result of batch.ideas)verify(source,chords,result,options);
  if(key===0&&timing==='varied'&&space==='half'){assert.deepEqual(batch,M.harmonyBridges(source,chords,options),'The same seed and controls reproduce the music');const fresh=M.harmonyBridges(source,chords,{...options,seed:13,exclude:batch.ideas.map(r=>r.signature)});assert.ok(fresh.ideas.length||fresh.notice);for(const result of fresh.ideas){assert.ok(!batch.ideas.some(old=>old.signature===result.signature),'Another search excludes earlier music');verify(source,chords,result,options);}}
  cases++;
 }
 const mixed=M.harmonyBridges(source,chords,{key,mode,targetIndex:2,seed:12});assert.equal(mixed.ideas.length,4);assert.equal(new Set(mixed.ideas.map(r=>r.bridge.method)).size,4,'A mixed batch contrasts four real harmonic approaches');assert.equal(JSON.stringify([source,chords]),frozen);
}
const source=M.finger(M.parse('F#4:8')),route=[{r:6,q:'maj',pcs:[6,10,1],beat:0,duration:4},{r:0,q:'maj',pcs:[0,4,7],beat:4,duration:4}];
const impossible=M.harmonyBridges(source,route,{minimumSupport:100});assert.equal(impossible.ideas.length,0);assert.match(impossible.notice,/support|threshold/);
for(const minimumSupport of [0,50,75,100]){const batch=M.harmonyBridges(source,route,{minimumSupport,method:'mix',targetIndex:1,space:'whole'});for(const result of batch.ideas)verify(source,route,result,{minimumSupport,targetIndex:1});}
const rests=M.parse('C4:0.5 r:7.5'),silent=M.harmonyBridges(rests,route,{minimumSupport:100});assert.ok(silent.ideas.length);assert.ok(silent.ideas.every(r=>r.bridge.support.percent===null),'Silence is not reported as 100 percent melodic fit');
const renamed=M.copy(route);renamed[0].q='a label only';assert.equal(M.harmonicBridgeSignature(source,renamed),M.harmonicBridgeSignature(source,route),'A new quality label alone is not fresh music');
renamed[0].r=1;assert.equal(M.harmonicBridgeSignature(source,renamed),M.harmonicBridgeSignature(source,route),'Renaming the root of the same sounding pitch collection is not fresh music');
const split=[{...route[0],duration:2},{...route[0],beat:2,duration:2},route[1]];assert.equal(M.harmonicBridgeSignature(source,split),M.harmonicBridgeSignature(source,route),'Splitting the same pitch collection is not a new harmonic idea');
const touch=M.copy(source);touch[0].velocity=.1;touch[0].id='different';assert.equal(M.harmonicBridgeSignature(touch,route),M.harmonicBridgeSignature(source,route));
const altered=[route[0],{r:0,q:'m11',pcs:[0,3,7,10,2,5],intervals:[0,3,7,10,14,17],beat:4,duration:4,imported:true}];for(const result of M.harmonyBridges(source,altered,{method:'iiV'}).ideas)assert.equal(result.bridge.chords[0].q,'m7b5','Imported minor targets use a minor ii–V');
for(const q of ['sus2','dim','aug']){const chord={r:0,q,pcs:M.QUALITIES[q],beat:4,duration:4};const batch=M.harmonyBridges(source,[route[0],chord]);assert.ok(batch.ideas.every(r=>r.why.includes('experiment')),'Unusual destinations are not described as ordinary tonicizations');}
const tiny=[{...route[0],duration:.0625},{...route[1],beat:.0625,duration:1}];assert.ok(M.harmonyBridges(source,tiny,{space:'whole',method:'iiV'}).notice,'An impossible two-chord rhythm explains its limit');
for(const duration of [.0625,.125,.1875,.25])for(const method of Object.keys(M.bridgeMethods)){const short=[{...route[0],duration},{...route[1],beat:duration,duration:1}],batch=M.harmonyBridges(source,short,{space:'whole',method});for(const r of batch.ideas)assert.ok(r.progression.every(c=>c.duration>=.0625-1e-6),'A late entry must not leave an invalid short prefix of the old chord');}
assert.throws(()=>M.harmonyBridges(source,route,{targetIndex:0}));assert.throws(()=>M.harmonyBridges(source,route,{space:5}));assert.throws(()=>M.harmonyBridges(source,route,{method:'unknown'}));assert.throws(()=>M.harmonyBridges(source,route,{minimumSupport:NaN}));assert.throws(()=>M.harmonyBridges(source,[route[0],{...route[1],beat:5}]));assert.throws(()=>M.harmonyBridges(source,[route[0],{...route[1],beat:3}]));
// Check real audition wiring with a note held across the beginning of the excerpt.
const ui=fs.readFileSync(require.resolve('../dist/assets/riff-lab.js'),'utf8'),audioFunction=ui.slice(ui.indexOf(' function bridgeAudio('),ui.indexOf(' function createSecondVoices(')),context={voiceEvents:chords=>chords.map(c=>({midi:48+c.r,beat:c.beat,duration:c.duration,role:'harmony'}))};vm.createContext(context);vm.runInContext(audioFunction,context);
const result=M.harmonyBridges(source,route,{method:'dominant',seed:17}).ideas[0],before=JSON.stringify(result),excerpt=context.bridgeAudio(result),original=context.bridgeAudio(result,true);assert.equal(excerpt.length,original.length);assert.ok(excerpt.events.some(e=>e.role==='melody'&&e.beat===0),'A held source note is audible at the excerpt start');assert.ok(excerpt.events.every(e=>e.beat>=0&&e.beat+e.duration<=excerpt.length+1e-6));assert.equal(JSON.stringify(result),before,'Audition preparation must not edit the saved branch');
console.log(`PASS ${cases} harmony-bridge scenarios / ${branches} branches: exact melody/destination retention, fixed outer harmony, all keys/modes, five harmonic approaches, honest note-time support, fresh searches and held-note audition.`);
