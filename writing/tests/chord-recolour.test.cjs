const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),M=require('../dist/assets/riff-model.js');
const freeze=x=>{if(x&&typeof x==='object'){Object.freeze(x);Object.values(x).forEach(freeze);}return x;},close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} should equal ${b}`);
let cases=0,branches=0;
function fixture(key,mode){
 const events=M.parse('1:3 3:0.5 5:0.5 6:1 r:0.5 5:0.5 2:1 1:1',{key}).map((e,i)=>({...e,midi:e.midi===null?null:e.midi+M.MODES[mode][M.MODES.major.indexOf(M.mod(e.midi-key))]-M.mod(e.midi-key),custom:{keep:i}}));
 const chords=[[0,'maj7'],[2,'m7'],[5,'maj7'],[7,'7']].map(([step,q],i)=>({r:M.mod(key+step),q,pcs:M.QUALITIES[q].map(n=>M.mod(key+step+n)),intervals:M.copy(M.QUALITIES[q]),beat:i*2,duration:2,custom:{retain:i}}));
 chords[1].bass=chords[1].pcs[1];return{events:freeze(M.finger(events)),chords:freeze(chords)};
}
function verify(events,chords,r,options){
 const d=r.recolour,index=options.targetIndex??0,from=chords[index],to=r.progression[index];
 assert.deepEqual(r.events,events,'Melody, rests, metadata and every stored guitar position stay exact');
 assert.equal(r.progression.length,chords.length);assert.equal(M.span(r.progression),M.span(chords));
 for(let i=0;i<chords.length;i++)if(i!==index)assert.deepEqual(r.progression[i],chords[i],'Every other chord and its custom fields stay exact');
 assert.equal(to.beat,from.beat);assert.equal(to.duration,from.duration);assert.deepEqual(to.custom,from.custom);
 assert.notDeepEqual([...new Set(to.pcs)].sort((a,b)=>a-b),[...new Set(from.pcs)].sort((a,b)=>a-b),'A new label or bass alone does not qualify as a replacement');
 assert.deepEqual(to.pcs,[...new Set(to.intervals.map(n=>M.mod(to.r+n)))]);
 assert.equal(r.signature,M.recolourSignature(events,r.progression));assert.notEqual(r.signature,M.recolourSignature(events,chords));
 const actual=M.melodySupport(events,[to],from.beat,from.beat+from.duration);assert.deepEqual(d.support,actual);
 if(actual.sounding)assert.ok(actual.matched/actual.sounding*100+1e-6>=(options.minimumSupport??0));
 assert.deepEqual(d.before,M.melodySupport(events,[from],from.beat,from.beat+from.duration));
 assert.deepEqual(d.common,[...new Set(to.pcs)].sort((a,b)=>a-b).filter(pc=>from.pcs.includes(pc)));
 assert.deepEqual(d.removed,[...new Set(from.pcs)].sort((a,b)=>a-b).filter(pc=>!to.pcs.includes(pc)));
 assert.deepEqual(d.added,[...new Set(to.pcs)].sort((a,b)=>a-b).filter(pc=>!from.pcs.includes(pc)));
 for(const cell of d.support.cells)for(const n of cell.notes){assert.equal(n.chordTone,to.pcs.includes(M.mod(n.midi)));assert.equal(n.role,M.chordToneRole(to,n.midi));assert.ok(n.beat>=from.beat&&n.beat+n.duration<=from.beat+from.duration+1e-6);}
 if(options.bassMode==='root')assert.equal(to.bass,undefined);else if(options.bassMode==='pedal')assert.equal(to.bass,from.bass??from.r);else assert.equal(to.bass,from.bass);
 assert.equal(d.bassBefore,from.bass??from.r);assert.equal(d.bassAfter,to.bass??to.r);
 if(d.method==='root')assert.equal(to.r,from.r);
 if(d.method==='common'){assert.notEqual(to.r,from.r);assert.ok(d.common.length>=2);}
 if(d.method==='mode')assert.ok(to.pcs.every(pc=>M.MODES[options.mode||'major'].includes(M.mod(pc-(options.key||0)))));
 if(d.method==='borrow'){assert.ok(to.pcs.some(pc=>!M.MODES[options.mode||'major'].includes(M.mod(pc-(options.key||0)))));assert.ok(d.parallel.length);assert.ok(d.parallel.every(name=>to.pcs.every(pc=>M.MODES[name].includes(M.mod(pc-(options.key||0))))));}
 if(d.method==='dominant'){const next=chords[index+1];assert.ok(next);assert.ok([M.mod(next.r+7),M.mod(next.r+1)].includes(to.r));assert.ok(to.pcs.includes(M.mod(to.r+4))&&to.pcs.includes(M.mod(to.r+10)));assert.ok(d.dominantKind);}
 assert.equal(r.arrangement,null);assert.ok(r.why&&r.kept&&r.changed);assert.equal(r.development.kind,'recolour');branches++;
}
const palettes=['diatonic','colour','jazz','chromatic'],methods=['mix',...Object.keys(M.recolourMethods)];
for(let key=0;key<12;key++)for(const [modeIndex,mode] of Object.keys(M.MODES).entries())for(const [methodIndex,method] of methods.entries())for(const bassMode of ['original','pedal','root']){
 const {events,chords}=fixture(key,mode),original=JSON.stringify([events,chords]),options={key,mode,method,bassMode,targetIndex:1+(key%2),palette:palettes[(key+modeIndex+methodIndex)%4],seed:37},batch=M.recolourChord(events,chords,options);
 assert.ok(batch.ideas.length<=4);assert.ok(batch.ideas.length||batch.notice);assert.equal(new Set(batch.ideas.map(r=>r.signature)).size,batch.ideas.length);
 for(const r of batch.ideas)verify(events,chords,r,options);
 if(method==='mix')assert.equal(new Set(batch.ideas.map(r=>r.recolour.method)).size,batch.ideas.length,'Mixed batches offer distinct available approaches');
 assert.equal(JSON.stringify([events,chords]),original);cases++;
}
const {events:source,chords:route}=fixture(0,'major');
for(const method of methods)for(const targetIndex of [0,1,2,3])for(const minimumSupport of [0,50,75,100]){
 const options={method,targetIndex,minimumSupport,palette:'chromatic',seed:13},batch=M.recolourChord(source,route,options);assert.ok(batch.ideas.length||batch.notice);for(const r of batch.ideas)verify(source,route,r,options);cases++;
 if(targetIndex===3&&method==='dominant')assert.equal(batch.ideas.length,0,'A following destination is required');
 if(targetIndex===1&&minimumSupport===0){assert.deepEqual(batch,M.recolourChord(source,route,options),'Seed and controls reproduce a batch');const fresh=M.recolourChord(source,route,{...options,seed:14,exclude:batch.ideas.map(r=>r.signature)});for(const r of fresh.ideas){assert.ok(!batch.ideas.some(old=>old.signature===r.signature));verify(source,route,r,options);}cases++;}
}
// Exact sounding identity ignores labels, positions, IDs and equivalent adjacent cells, but retains effective bass.
const respelt=M.copy(route);respelt.forEach(c=>{c.q='renamed';c.pcs.reverse();});assert.equal(M.recolourSignature(source,respelt),M.recolourSignature(source,route));
const touched=M.copy(source);touched.forEach(e=>{e.id='new';e.velocity=.1;e.string=null;e.fret=null;});assert.equal(M.recolourSignature(source,route),M.recolourSignature(touched,route));
const sameBass=M.copy(route);sameBass[1].r=5;assert.equal(M.recolourSignature(source,sameBass),M.recolourSignature(source,route),'An explicit bass overrides a root-label change');
sameBass[1].bass=0;assert.notEqual(M.recolourSignature(source,sameBass),M.recolourSignature(source,route));
const split=[{...route[0],duration:1},{...route[0],beat:1,duration:1},...route.slice(1)];assert.equal(M.recolourSignature(source,split),M.recolourSignature(source,route));
const silentSource=M.parse('C4:0.5 r:7.5');const silent=M.recolourChord(silentSource,route,{targetIndex:1,minimumSupport:100});assert.ok(silent.ideas.length);assert.ok(silent.ideas.every(r=>r.recolour.support.percent===null),'Silence is not 100% support');
const outsideBass=M.copy(route);outsideBass[1].bass=1;for(const r of M.recolourChord(source,outsideBass,{targetIndex:1,method:'mode',bassMode:'original'}).ideas){assert.equal(r.progression[1].bass,1);assert.match(r.why,/pedal/);}
const imported=M.copy(route);imported[1]={...imported[1],q:'m11',pcs:[2,5,9,0,4,7],intervals:[0,3,7,10,14,17],duration:1.5};for(const r of M.recolourChord(source,imported,{targetIndex:1,palette:'chromatic'}).ideas)verify(source,imported,r,{targetIndex:1});cases++;
const unusual=M.copy(route);unusual[2]={...unusual[2],q:'sus2',pcs:[5,7,0]};assert.ok(M.recolourChord(source,unusual,{targetIndex:1,method:'dominant',palette:'chromatic'}).ideas.every(r=>r.why.includes('experiment')));
const one=[{...route[0],duration:.0625}];assert.ok(M.recolourChord(source,one).ideas.length);assert.equal(M.recolourChord(source,one,{method:'dominant'}).ideas.length,0);cases++;
const long=freeze(Array.from({length:256},(_,i)=>({midi:60+i%5,beat:i*2,duration:2,custom:i}))),longRoute=freeze(Array.from({length:128},(_,i)=>({...M.copy(route[i%4]),beat:i*4,duration:4})));
for(const r of M.recolourChord(long,longRoute,{targetIndex:64,seed:8}).ideas)verify(long,longRoute,r,{targetIndex:64});cases++;
for(const options of [{key:12},{mode:'missing'},{method:'missing'},{targetIndex:-1},{targetIndex:5},{palette:'missing'},{bassMode:'missing'},{minimumSupport:-1},{minimumSupport:101},{minimumSupport:NaN},{seed:NaN},{seed:Infinity}])assert.throws(()=>M.recolourChord(source,route,options));
for(const edit of [c=>c[1].beat=1,c=>c[1].pcs=[12],c=>c[1].bass=14,c=>c[1].duration=0,c=>c[1].r=13]){const bad=M.copy(route);edit(bad);assert.throws(()=>M.recolourChord(source,bad));}
// Exercise actual UI save, adoption, audition and failure-clearing functions.
const ui=fs.readFileSync(require.resolve('../dist/assets/riff-lab.js'),'utf8'),body=name=>{const at=ui.indexOf(' function '+name+'(');assert.ok(at>=0,'Missing UI function '+name);const next=/\n (?:async )?function /.exec(ui.slice(at+5));assert.ok(next,'Missing function boundary for '+name);return ui.slice(at,at+5+next.index);};
const r=M.recolourChord(source,route,{targetIndex:1,seed:51}).ideas[0],idea={versions:[]},ctx={M:{...M,finger(){throw Error('Stored melody placements must stay exact');}},clone:M.copy,state:{fingering:{}},saveIdea:()=>idea,readIdea:()=>({key:0,mode:'major',bpm:90}),uid:()=> 'recolour-branch',now:()=> '2026-11-28',save(){},render(){},status(){}};
vm.createContext(ctx);vm.runInContext(body('saveResult','createVariations'),ctx);ctx.saveResult(r);assert.deepEqual(M.copy(idea.versions[0].events),source);assert.deepEqual(M.copy(idea.versions[0].progression),r.progression);assert.deepEqual(M.copy(idea.versions[0].development),r.development);
let accepted;const accept=ui.slice(ui.indexOf("if(action==='accept')"),ui.indexOf("  if(action==='open-idea-link')")),adopt={action:'accept',results:[r],i:0,state:{ideas:[]},clone:M.copy,readIdea:()=>({id:'idea'}),replace(...args){accepted=args;},save(){},render(){},status(){}};vm.createContext(adopt);vm.runInContext('(function(){'+accept+'})()',adopt);assert.equal(accepted[5],true);assert.deepEqual(accepted[0],source);assert.deepEqual(accepted[3],r.progression);
const audio={M,clone:M.copy,readIdea:()=>({events:source})};vm.createContext(audio);vm.runInContext(body('voiceEvents','resultAudio')+body('recolourAudio','bridgeTarget'),audio);
const before=JSON.stringify(r),a=audio.recolourAudio(r,true),b=audio.recolourAudio(r);close(a.length,b.length);assert.ok(a.events.some(e=>e.role==='melody'&&e.beat===0),'A note held across the focus entry remains audible');assert.ok(b.events.every(e=>e.beat>=0&&e.beat+e.duration<=b.length+1e-6));assert.equal(JSON.stringify(r),before);
for(let root=0;root<12;root++)for(let bass=0;bass<12;bass++)for(const midi of [40,60,72]){
 const c={r:root,q:'maj7',pcs:M.QUALITIES.maj7.map(p=>M.mod(root+p)),bass,beat:0,duration:2},notes=audio.voiceEvents([c],[{midi,beat:0,duration:4}]);
 assert.equal(M.mod(Math.min(...notes.map(n=>n.midi))),bass,'The explicit bass is the lowest audible harmony note');assert.ok(c.pcs.every(pc=>notes.some(n=>M.mod(n.midi)===pc)));assert.ok(notes.every(n=>n.midi<midi&&n.duration<=2));
}
const failure={M:{...M,recolourChord:()=>{throw Error('Invalid route');}},state:{},results:[r],readIdea:()=>({events:source,progression:route,key:0,mode:'major'}),requireIdea(){},render(){},commonOptions:()=>({}),recolourIndex:()=>1,recolourSource:'',recolourHistory:[],status(){}};vm.createContext(failure);vm.runInContext(body('createRecolours','recolourAudio'),failure);assert.throws(()=>failure.createRecolours(),/Invalid route/);assert.equal(failure.results.length,0);
console.log(`PASS ${cases} chord-recolour scenarios / ${branches} branches: exact melody and outer harmony, five real approaches, genuine fresh collections, held-note support, bass/pedal controls, reproducible searches, safe save/adopt and local auditions, plus all-root slash-bass playback.`);
