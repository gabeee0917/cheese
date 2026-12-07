const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../dist/assets/riff-model.js'),V=require('../dist/assets/vault-development-model.js'),P=require('../dist/assets/vault-placement-model.js');
const copy=M.copy,freeze=x=>{if(x&&typeof x==='object'){Object.freeze(x);Object.values(x).forEach(freeze);}return x;},close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`),overlap=(a,b)=>a.t<b.t+b.d-1e-7&&a.t+a.d>b.t+1e-7,pitch=(c,n)=>c.tuning[n.s]+c.capo+n.f;
const chord=(r,q,beat,duration,extra={})=>({r,q,pcs:M.QUALITIES[q].map(n=>M.mod(n+r)),beat,duration,...extra});
const nn=(id,s,f,t,d=1,x={})=>({id,s,f,t,d,v:.7,x});
function rich(key=0,mode='major'){
 const events=M.finger(M.parse('1:1 2:0.5 3:0.5 r:1 5:1 3:1 2:1',{key}));
 const c=V.fromIdea({id:'source'+key+mode,title:'My whole song',events,bpm:127,key,mode});
 c.id='source'+key+mode;c.ts=[3,4];c.tone='nylon';c.notes.forEach(n=>n.t+=4);c.notes[0].x={vib:1};
 c.notes.push(nn('before',5,0,0),nn('bass',0,8+key,4,2,{pm:true}),nn('drum',1,0,6,.1,{perc:true}),nn('later',5,3+key,12));
 c.marks=[{id:'a',lane:'section',t:0,text:'Verse'},{id:'words',lane:'lyric',t:4,text:'My own words'},{id:'oldch',lane:'chord',t:5,text:'My chord label'},{id:'b',lane:'section',t:12,text:'Return'}];
 c.comments=[{id:'listen',t0:3,t1:11,text:'Keep this groove',color:'#FFC857',created:1}];
 c.lab={key,mode,settings:{family:'melody',scope:'selection'},progression:[chord(key,'maj7',0,7,{id:'first',custom:{retained:1}}),chord(M.mod(key+7),'7',7,9,{id:'second',custom:{retained:2}}),chord(key,'maj',16,4,{id:'tail',custom:{retained:3}})]};
 return V.sanitize(c);
}
const protectedIds=['before','bass','drum','later'];
const chosen=c=>c.notes.filter(n=>!protectedIds.includes(n.id)).map(n=>n.id);
const source=c=>V.source(c,{ids:chosen(c),line:'top',convert:c.capo!==0||c.tuning.some((v,i)=>v!==M.TUNING[i])});
const values=ns=>ns.map(n=>[n.midi,n.t,n.d]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]||a[2]-b[2]);
let cases=0,blocked=0;const successByFamily={};
for(const key of [0,2,5,7,9,11])for(const mode of ['major','minor']){
 const c=freeze(rich(key,mode)),s=freeze(source(c)),before=JSON.stringify(s);
 for(const family of ['mix','answer','melody','rhythm','fill','landing','section','harmony','recolour','bridge','counter','texture']){
  const batch=V.generate(s,{family,key,mode,seed:113,harmony:'chosen',chordIndex:1});
  for(const r of batch.ideas){
   let plan;try{plan=P.place(s,freeze(r));}catch(e){assert.match(e.message,/later notes|cannot fit|same sounding|too many|positive length/);blocked++;continue;}
   const full=plan.creation,preserved=new Set(plan.preservedIds),newIds=new Set(plan.newIds),reused=new Set(plan.reusedIds);
   assert.notEqual(full,s.creation);assert.equal(full.bpm,c.bpm);assert.equal(full.tone,c.tone);assert.deepEqual(full.ts,c.ts);assert.deepEqual(full.tuning,c.tuning);assert.equal(full.capo,c.capo);assert.deepEqual(full.comments,c.comments);
   for(const n of c.notes)if(preserved.has(n.id)||reused.has(n.id))assert.deepEqual(full.notes.find(o=>o.id===n.id),n,'Kept written notes and their techniques stay exact');
   assert.deepEqual(full.marks.filter(m=>m.lane!=='chord'&&!m.id.startsWith('placed')),c.marks.filter(m=>m.lane!=='chord'));
   assert.equal(new Set(full.notes.map(n=>n.id)).size,full.notes.length);assert.equal(full.notes.length,preserved.size+r.creation.notes.length);
   const replacedPart=full.notes.filter(n=>newIds.has(n.id)||reused.has(n.id)).map(n=>({midi:pitch(full,n),t:n.t-s.offset,d:n.d}));
   const actual=values(replacedPart),expected=values(r.creation.notes.map(n=>({midi:pitch(r.creation,n),t:n.t,d:n.d})));assert.equal(actual.length,expected.length);for(let i=0;i<actual.length;i++){assert.equal(actual[i][0],expected[i][0]);close(actual[i][1],expected[i][1]);close(actual[i][2],expected[i][2]);}
   const fixed=full.notes.filter(n=>!newIds.has(n.id)),occupied=P.sounding(full,fixed);
   for(const n of full.notes.filter(n=>newIds.has(n.id))){assert.ok(n.f>=0&&n.f<=24);for(const old of occupied.filter(o=>overlap(o,n)))assert.notEqual(n.s,old.s,'A new note must not cut a kept guitar part');}
   assert.equal(full.lab.recipe.placement.kind,'in-riff');assert.equal(full.lab.sourceId,c.id);assert.equal(full.lab.recipe.placement.preservedNotes,preserved.size);assert.deepEqual(V.sanitize(full).lab.recipe,full.lab.recipe,'Provenance survives the existing save/import sanitizer');
   assert.deepEqual(full.lab.progression.find(o=>o.id==='tail'),c.lab.progression[2]);M.validateHarmonyRoute(full.lab.progression,{empty:true});
   const a=P.auditions(plan);assert.ok(a.length>0);assert.equal(a.start,Math.max(0,plan.delta.start-1));assert.equal(a.full.notes.length,full.notes.length);
   for(const part of [a.original,a.developed])for(const n of part.notes){assert.ok(n.t>=0);assert.ok(n.t+n.d<=a.length+1e-7);assert.equal(n.x.lr,false);}
   assert.ok(a.original.notes.some(n=>n.id==='bass')||a.start>=6,'Local comparison includes a kept bass whenever it sounds in the window');
   assert.ok(plan.delta.added.length+plan.delta.removed.length>0);assert.equal(JSON.stringify(s),before);successByFamily[family]=(successByFamily[family]||0)+1;cases++;
  }
 }
}
assert.ok(cases>200);for(const family of ['melody','rhythm','fill','counter','texture'])assert.ok(successByFamily[family],family+' has fitted branches');
// Dense bass + melody can legitimately leave no room for another full chord grip.
// Harmonic branches are also tested with free strings, while earlier/later parts stay fixed.
for(const family of ['harmony','bridge','recolour']){const c=rich();c.notes.find(n=>n.id==='bass').t=1;c.notes.find(n=>n.id==='drum').t=1;const s=source(c);let fit=0;for(const r of V.generate(s,{family,key:0,mode:'major',harmony:'chosen',seed:44,chordIndex:1}).ideas)try{const p=P.place(s,r,{reach:12});for(const id of protectedIds)assert.deepEqual(p.creation.notes.find(n=>n.id===id),c.notes.find(n=>n.id===id));assert.ok(p.newIds.length);fit++;cases++;}catch(e){assert.match(e.message,/cannot fit/);}assert.ok(fit,family+' fits with available guitar strings');}

// Longer answers use available silence and the final phrase can grow; nothing later is shifted.
const tail=rich();tail.notes=tail.notes.filter(n=>n.id!=='later');const ts=source(tail),answer=V.generate(ts,{family:'answer',key:0,mode:'major',seed:37}).ideas[0],grown=P.place(ts,answer,{reach:12});assert.ok(grown.placement.extendedBeats>0);assert.equal(grown.creation.notes.find(n=>n.id==='before').t,0);
const middle=rich(),ms=source(middle),before=JSON.stringify(ms);assert.throws(()=>P.place(ms,answer),/later notes/);assert.equal(JSON.stringify(ms),before);
// The same model can keep a complete mono riff when there are no extra layers.
const mono=V.fromIdea({id:'mono',title:'Mono',events:M.finger(M.parse('C4 D4 E4 G4 E4')),bpm:90,key:0,mode:'major'}),monoSource=V.source(mono),monoR=V.generate(monoSource,{family:'answer',key:0,mode:'major',seed:2}).ideas[0];assert.ok(P.place(monoSource,monoR).placement.extendedBeats>0);
// An explicitly chosen gap after a phrase is usable if the new ending stops before the next attack.
const gap=rich();gap.notes.find(n=>n.id==='later').t=30;const gapSource=source(gap),gapR=V.generate(gapSource,{family:'answer',key:0,mode:'major',seed:37}).ideas[0],gapPlan=P.place(gapSource,gapR,{reach:12});assert.equal(gapPlan.creation.notes.find(n=>n.id==='later').t,30);
// Tuning/capo remapping only changes new positions; all retained written notes remain exact.
for(const tune of [[38,45,50,55,59,64],[38,45,50,55,57,62]]){
 const c=rich();c.tuning=tune;c.tuningName='My tuning';c.capo=2;const s=source(c),b=V.generate(s,{family:'melody',key:0,mode:'major',seed:26,harmony:'none'});let fit=0;
 for(const r of b.ideas)try{const p=P.place(s,r,{reach:12});assert.deepEqual(p.creation.tuning,tune);assert.equal(p.creation.capo,2);for(const id of protectedIds)assert.deepEqual(p.creation.notes.find(n=>n.id===id),c.notes.find(n=>n.id===id));fit++;}catch(e){assert.match(e.message,/cannot fit/);}assert.ok(fit);
}
// A new note may move to a free string, keeping pitch and dropping fret-specific effects.
const c=V.sanitize({name:'Revoice',notes:[nn('held',5,0,0,2),nn('line',4,1,0,1)]}),s=V.source(c,{ids:['line']}),part=V.sanitize({notes:[nn('new',5,0,0,1,{role:'melody',bend:'bend',bamt:2,pm:true})]});const p=P.place(s,{creation:part,title:'Another note'});const added=p.creation.notes.find(n=>p.newIds.includes(n.id));assert.notEqual(added.s,5);assert.equal(pitch(p.creation,added),64);assert.equal(added.x.bend,undefined);assert.equal(added.x.pm,true);assert.deepEqual(p.creation.notes.find(n=>n.id==='held'),c.notes[0]);
// A wide existing grip does not disable the span constraint for the newly added notes.
const wide=V.sanitize({notes:[nn('low',0,1,0,4),nn('other',1,9,0,4),nn('line',4,3,0,1)]}),wideSource=V.source(wide,{ids:['line']}),widePart=V.sanitize({notes:[nn('c',4,1,0,1,{role:'melody'}),nn('e',3,9,0,1,{role:'inner'})]}),widePlan=P.place(wideSource,{creation:widePart,title:'Two new tones'},{reach:3}),newFrets=widePlan.creation.notes.filter(n=>widePlan.newIds.includes(n.id)&&n.f).map(n=>n.f);assert.ok(Math.max(...newFrets)-Math.min(...newFrets)<=3);assert.deepEqual(widePlan.creation.notes.find(n=>n.id==='other'),wide.notes[1]);
// Let ring on a developed note still occupies a string and a fret after its written length.
const ringNew=V.sanitize({notes:[nn('line',4,3,0,3)]}),ringNewSource=V.source(ringNew),ringNewPart=V.sanitize({notes:[nn('c',4,1,0,.5,{role:'melody',lr:true}),nn('e',3,9,1,.5,{role:'melody'})]}),ringNewPlan=P.place(ringNewSource,{creation:ringNewPart,title:'Ringing pair'},{reach:3}),ringNewSound=P.sounding(ringNewPlan.creation);for(const n of ringNewSound)for(const o of ringNewSound)if(n.id!==o.id&&overlap(n,o)&&n.f&&o.f)assert.ok(Math.abs(n.f-o.f)<=3);assert.ok(P.auditions(ringNewPlan).fullLength>1.5,'Full listening retains the written Let ring tail');
const future=V.sanitize({notes:[nn('line',4,1,0,1),nn('later',5,12,6,1)]}),futureSource=V.source(future,{ids:['line']}),futurePart=V.sanitize({notes:[nn('d',3,7,0,1,{role:'melody',lr:true})]}),futurePlan=P.place(futureSource,{creation:futurePart,title:'Ringing into the next phrase'},{reach:3}),futureNote=futurePlan.creation.notes.find(n=>futurePlan.newIds.includes(n.id));assert.ok(Math.abs(futureNote.f-12)<=3,'The complete fit considers future held parts reached by a new Let ring tail');assert.deepEqual(futurePlan.creation.notes.find(n=>n.id==='later'),future.notes[1]);
// Every string occupied: guidance, not discarded notes or interrupted source layers.
const packed=V.sanitize({notes:[...Array.from({length:6},(_,i)=>nn('keep'+i,i,5,0,4)),nn('line',4,1,0,1)]}),packedSource=V.source(packed,{ids:['line']});assert.throws(()=>P.place(packedSource,{creation:part,title:'No room'},{reach:12}),/cannot fit/);
// Route edits split only the overlap, preserving metadata and resuming the original after the passage.
const old=[chord(0,'maj7',0,8,{id:'straddle',custom:'keep'}),chord(7,'7',10,2,{id:'outside'})],replacement=[chord(2,'min',0,1)],merged=P.routeInWindow(old,replacement,2,4);assert.deepEqual(merged.map(c=>[c.r,c.beat,c.duration]),[[0,0,2],[2,2,1],[0,4,4],[7,10,2]]);assert.equal(merged[2].custom,'keep');assert.deepEqual(merged[3],old[1]);assert.deepEqual(old[0].duration,8);
// Local auditions include a written Let ring bass that began before the focused window.
const ringing=V.sanitize({notes:[nn('held',1,0,0,1,{lr:true}),nn('line',4,1,4,1)]}),ringSource=V.source(ringing,{ids:['line']}),ringPart=V.sanitize({notes:[nn('new',4,3,0,1,{role:'melody'})]}),ringPlan=P.place(ringSource,{creation:ringPart,title:'Change the arrival'}),a=P.auditions(ringPlan);assert.equal(a.start,3);const held=a.original.notes.find(n=>n.id==='held');assert.ok(held);assert.equal(held.t,0);assert.equal(held.x.lr,false);assert.equal(ringing.notes[0].d,1);assert.equal(ringing.notes[0].x.lr,true);
// Invalid/timing/capacity failures leave their complete source snapshots untouched.
const labelOnly=V.fromResult(s,{events:s.events,title:'Only a label'});assert.throws(()=>P.place(s,{creation:labelOnly,title:'Renamed'}),/same sounding/);assert.throws(()=>P.place(s,{creation:part},{reach:4}),/supported/);const bad=copy(part);bad.notes[0].d=NaN;assert.throws(()=>P.place(s,{creation:bad}),/invalid note/);
const late=V.sanitize({notes:[nn('line',4,1,65535,.5)]}),lateSource=V.source(late,{ids:['line']}),longPart=V.sanitize({notes:[nn('more',4,3,0,2,{role:'melody'})]});assert.throws(()=>P.place(lateSource,{creation:longPart}),/limits/);
const maximum=V.sanitize({notes:[...Array.from({length:19999},(_,i)=>nn('old'+i,0,0,i/100,.01,{dead:true})),nn('line',4,1,1000,1)]}),maximumSource=V.source(maximum,{ids:['line']}),two=V.sanitize({notes:[nn('a',4,3,0,.5,{role:'melody'}),nn('b',4,5,.5,.5,{role:'melody'})]});const fullBefore=JSON.stringify(maximumSource);assert.throws(()=>P.place(maximumSource,{creation:two}),/limits/);assert.equal(JSON.stringify(maximumSource),fullBefore);
// Exercise the actual save and preview actions, not a second implementation of the UI.
const ui=fs.readFileSync(require.resolve('../dist/assets/vault-develop.js'),'utf8');const listeners={},saved=[],played=[],opened=[],statuses=[],r=V.generate(ms,{family:'melody',key:0,mode:'major',harmony:'none',seed:15}).ideas[0];const actualPlan=P.place(ms,r);
const context={root:{addEventListener:(type,fn)=>listeners[type]=fn},state:{results:[r],abort:{signal:null}},W:{GuitarLabVault:{playExt:async(c,o)=>{played.push({c:copy(c),o});return true;},importCreation:c=>{saved.push(copy(c));return 'saved-'+saved.length;},open:id=>opened.push(id)}},P,V,copy,context:{riff:()=>ms.creation},settings:{reach:5},stop(){},say:(...s)=>statuses.push(s),cards(){}};
vm.createContext(context);const fullPlanCode=ui.slice(ui.indexOf(' function fullPlan('),ui.indexOf(' function placementMarkup('));vm.runInContext(fullPlanCode,context);const click=ui.slice(ui.indexOf(" root.addEventListener('click',async"),ui.indexOf(";render();return{stop,draw:")+1);vm.runInContext(click,context);
(async()=>{const act=action=>listeners.click({target:{closest:()=>({dataset:{vd:action,index:'0'}})}});await act('place-save');await act('place-save');assert.equal(saved.length,1);for(const id of protectedIds)assert.ok(saved[0].notes.some(n=>n.id===id));await act('place-open');assert.deepEqual(opened,['saved-1']);await act('place-hear');assert.equal(played[0].c.notes.length,actualPlan.creation.notes.length);assert.equal(played[0].o.to,P.auditions(actualPlan).fullLength);await act('place-compare');const audio=P.auditions(actualPlan),comparison=played[1];close(comparison.o.to,2*audio.length+1);assert.equal(comparison.c.notes.length,audio.original.notes.length+audio.developed.notes.length);assert.ok(comparison.c.notes.some(n=>n.id.startsWith('pb')&&n.t>=audio.length+1));
 const beforeImports=saved.length,live=copy(ms.creation);live.notes[0].f+=1;context.context.riff=()=>live;await act('place-save');assert.equal(saved.length,beforeImports);assert.match(statuses.at(-1)[0],/source riff changed/);context.context.riff=()=>ms.creation;
 // A storage quota failure rolls back only the attempted import and reports failure.
 const vault=fs.readFileSync(require.resolve('../dist/assets/riff-vault.js'),'utf8'),store={version:1,items:[{id:'previous',name:'Keep me'}]},persistCode=vault.slice(vault.indexOf('function persistNow('),vault.indexOf('\nfunction persist(')),importCode=vault.slice(vault.indexOf('function importCreation('),vault.indexOf("\nW.addEventListener('pagehide'"));let fail=true,written=JSON.stringify(store);const ledger=require('../dist/assets/vault-storage.js')(()=>written,raw=>{if(fail)throw Error('quota');written=raw;},V.sanitize);store.items=ledger.load();const storage={store,storage:ledger,sanitize:V.sanitize,uid:()=>String(Date.now()),saveMsg(){},toast(){},clearTimeout,saveT:0,saveError:''};vm.createContext(storage);vm.runInContext(persistCode+'\n'+importCode,storage);const oldStore=JSON.stringify(store);assert.equal(storage.importCreation(actualPlan.creation),null);assert.equal(JSON.stringify(store),oldStore);fail=false;assert.ok(storage.importCreation(actualPlan.creation));assert.equal(store.items.at(-1).id,'previous');assert.equal(JSON.parse(written).items.length,2);
 console.log(`PASS ${cases} complete-riff placements (${blocked} constrained sketches kept separate): fixed layers/annotations, exact generated pitches/rhythm, string fitting, all development families, empty-space endings, tuning/capo, harmonic boundaries, ringing local previews, actual save/audio controls and atomic quota failures.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
