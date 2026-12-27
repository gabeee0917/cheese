// Explicit accompaniment space: actual editor/playback methods, disposable memory.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const app=require('./harm/research/version-harness.cjs'),plain=x=>JSON.parse(JSON.stringify(x));
function setup(){const a=app(),{c,hz}=a;c.C.TUNING=hz.tune.n;c.C.DEG=Object.fromEntries(Array.from({length:25},(_,i)=>[i,i]));c.C.degreeName=n=>String(n);c.window.GuitarLabCore=c.C;
 vm.runInContext(fs.readFileSync('harm/arrange.js','utf8'),c);
 const source=fs.readFileSync('harm/legacy-patch.js','utf8');
 vm.runInContext(source.slice(source.indexOf('function hzNotesOnlyBase('),source.indexOf('function voiceOption(')),c);
 c.selected=[hz.notes[1]];c.hzSelNotes=()=>c.selected;return a;
}
const own=c=>plain(c.notes.filter(n=>!n.chord));
test('Only selected generated accompaniment changes; written events, outer grips, locks and stores stay exact',()=>{
 const {c,hz,store,writes}=setup(),opt=c.curOpt(),notes=plain(hz.notes),before=c.hzCreation('full',opt),grips=plain(opt.slots[0].shapes),locks=plain(opt.locks);
 assert.equal(c.hzSetNotesOnly(true),true);const after=c.hzCreation('full',opt);
 assert.deepEqual(own(after),own(before));assert.deepEqual(plain(hz.notes),notes);
 assert.deepEqual(plain(opt.slots[0].shapes[0]),grips[0]);assert.deepEqual(plain(opt.slots[0].shapes[2]),grips[2]);assert.deepEqual(plain(opt.locks),locks);
 assert.equal(opt.slots[0].shapes[1].notesOnly,true);assert.ok(!after.notes.some(n=>n.chord&&n.t<2&&n.t+n.d>1));
 assert.ok(after.notes.some(n=>n.chord&&n.t===0&&n.x.cutAtRest));assert.equal(writes.length,0);assert.equal(store.size,0);
 assert.equal(c.hzSetNotesOnly(false),true);assert.deepEqual(plain(c.hzCreation('full',opt)),plain(before));assert.equal(opt.notesOnly,undefined);
});
test('Written additional voices, explicit let-ring, accents, grace and velocity survive a notes-only passage',()=>{
 const {c,hz}=setup();hz.notes[0].with=[{s:3,f:0,m:55,len:3}];hz.notes[0].ring=3;
 hz.notes[1].acc=2;hz.notes[1].vel=.63;hz.notes[1].x={grace:true,gf:2,gt:'n'};c.choose();
 const before=c.hzCreation('full',c.curOpt());assert.equal(c.hzSetNotesOnly(true),true);
 const opt=c.curOpt(),shape=opt.slots[0].shapes[1];assert.equal(shape.kind,'yours');
 assert.deepEqual(plain(shape.frets),[null,null,null,0,3,0]);assert.deepEqual(plain(shape.held),[5,3]);
 assert.deepEqual(own(c.hzCreation('full',opt)),own(before));assert.equal(hz.notes[1].x.grace,true);
});
test('An accompaniment release inside a tied melody does not split or shorten that melody',()=>{
 const {c,hz}=setup();hz.notes[0].conn='tie';hz.notes[1]={...hz.notes[0],conn:'pick'};c.selected=[hz.notes[1]];c.choose();
 const before=c.hzCreation('full',c.curOpt());assert.equal(c.hzSetNotesOnly(true),true);
 const after=c.hzCreation('full',c.curOpt());assert.deepEqual(own(after),own(before));assert.equal(own(after)[0].d,2);
 assert.ok(after.notes.some(n=>n.chord&&n.t===0&&n.d===1&&n.x.cutAtRest));
});
test('A new written extra voice replaces the earlier ringing fret in the notes-only diagram',()=>{
 const {c,hz}=setup();hz.notes[0].with=[{s:3,f:0,m:55,len:3}];hz.notes[1].with=[{s:3,f:2,m:57,len:1}];c.choose();
 const before=c.hzCreation('full',c.curOpt());c.selected=[hz.notes[1],hz.notes[2]];assert.equal(c.hzSetNotesOnly(true),true);
 const shape=c.curOpt().slots[0].shapes[1];assert.equal(shape.frets[3],2);assert.ok(!shape.held.includes(3));
 assert.equal(c.curOpt().slots[0].shapes[2].frets[3],null,'A replaced voice cannot reappear after its replacement ends');
 assert.deepEqual(own(c.hzCreation('full',c.curOpt())),own(before));
});
test('The line lock permits this harmony-only edit; no selection or classic mode makes no change',()=>{
 const {c,hz,writes}=setup();hz.lock=true;assert.equal(c.hzSetNotesOnly(true),true);assert.equal(hz.lock,true);assert.equal(writes.length,0);
 const before=JSON.stringify(c.curOpt());c.selected=[];assert.equal(c.hzSetNotesOnly(true),false);assert.equal(JSON.stringify(c.curOpt()),before);
 c.selected=[hz.notes[0]];c.curOpt().slots[0].shapes=null;const classic=JSON.stringify(c.curOpt());assert.equal(c.hzSetNotesOnly(true),false);assert.equal(JSON.stringify(c.curOpt()),classic);
});
test('Undo and redo restore exact chosen grips and authored notes',()=>{
 const {c,hz}=setup(),before=plain(c.hzCreation('full',c.curOpt()));c.hzSetNotesOnly(true);const after=plain(c.hzCreation('full',c.curOpt()));
 c.hzUndoStep();assert.deepEqual(plain(c.hzCreation('full',c.curOpt())),before);
 c.hzRedoStep();assert.deepEqual(plain(c.hzCreation('full',c.curOpt())),after);assert.equal(hz.hist.length,1);
});
test('Saved A/B retains both choices and the restorable original grip without loading either into the working line',()=>{
 const {c,hz,store}=setup();c.curOpt().slots[0].shapes[1].frets[0]=0;c.hzVerAdd();const before=plain(c.hzCreation('full',c.curOpt()));c.hzSetNotesOnly(true);c.hzVerAdd();
 const records=JSON.parse(store.get('guitarlab-hz-versions'));assert.equal(records.length,2);
 const saved=c.hzVerRead(records[1].state);assert.ok(saved.harmony.option.notesOnly[1]);assert.equal(saved.harmony.option.slots[0].shapes[1].notesOnly,true);
 const working=JSON.stringify(hz.notes),pair=c.hzVerComparison();assert.equal(JSON.stringify(hz.notes),working);
 const a=pair.creation.notes.filter(n=>n.id.startsWith('0-')),b=pair.creation.notes.filter(n=>n.id.startsWith('1-'));
 assert.deepEqual(own({...pair.creation,notes:a}).map(n=>[n.t,n.d,n.s,n.f]),own({...pair.creation,notes:b}).map(n=>[n.t-pair.offset,n.d,n.s,n.f]));
 assert.ok(b.filter(n=>n.chord).length<a.filter(n=>n.chord).length);
 c.hzVerLoad(1);c.selected=[hz.notes[1]];c.hzSetNotesOnly(false);assert.deepEqual(plain(c.hzCreation('full',c.curOpt())),before);
});
test('Regeneration refreshes the retained grip; applying the break twice cannot nest or replace it',()=>{
 const {c}=setup();c.hzSetNotesOnly(true);const opt=c.curOpt(),first=JSON.stringify(opt.notesOnly);c.hzApplyNotesOnly(opt);assert.equal(JSON.stringify(opt.notesOnly),first);
 const fresh={...plain(opt.notesOnly[1]),desc:'A newly selected grip',key:'fresh'};opt.slots[0].shapes[1]=fresh;c.hzApplyNotesOnly(opt);
 assert.equal(opt.notesOnly[1].key,'fresh');c.hzSetNotesOnly(false);assert.equal(opt.slots[0].shapes[1].key,'fresh');
});
test('Malformed notes-only metadata is refused while older versions remain readable',()=>{
 const {c,store}=setup();c.hzVerAdd();const raw=JSON.parse(store.get('guitarlab-hz-versions'))[0].state;assert.ok(c.hzVerRead(raw));
 for(const value of [[],true,{'99':{frets:[0,0,0,0,0,0]}},{'bad':{frets:[0,0,0,0,0,0]}},{'1':{frets:[0,0,0,0,0,-1]}},{'1':{frets:[0,0,0,0,0,0]}}]){
  const o=JSON.parse(raw);o.harmony.option.notesOnly=value;assert.equal(c.hzVerRead(JSON.stringify(o)),null);
 }
 assert.equal(JSON.parse(store.get('guitarlab-hz-versions'))[0].state,raw);
});
test('The bare-shape adapter preserves wide written grips and refuses conflicting string assignments',()=>{
 const {c}=setup(),A=c.window.GuitarLabArrange,ch={r:0,q:'maj'},n={m:64,s:5,fix:[{s:0,f:17,ring:true},{s:3,f:0}]},before=JSON.stringify(n);
 const s=A.notesOnlyShape(n,ch,[40,45,50,55,59,64]);assert.deepEqual(plain(s.frets),[17,null,null,0,null,0]);assert.equal(s.notesOnly,true);assert.equal(JSON.stringify(n),before);
 assert.equal(A.notesOnlyShape({...n,fix:[{s:5,f:2}]},ch,[40,45,50,55,59,64]),null);
});
test('Semitone explanations do not claim sounding chord support through a chosen notes-only passage',()=>{
 const {c}=setup(),source=fs.readFileSync('harm/harmony.js','utf8');
 c.window.GuitarLabMelodyContext=require('./harm/melody-context.js');c.pcsOf=()=>[0,4,7];c.hzBeatLen=()=>1;c.hzNoteLetter=String;c.slotName=()=> '1';
 vm.runInContext(source.slice(source.indexOf('function hzChromaticApproaches('),source.indexOf('function hzWhyExtras(')),c);
 const opt={segs:[{start:0,beat:0,notes:[{m:60,len:.75},{m:63,len:.25},{m:64,len:1}]}],slots:[{ch:{r:0,q:'maj'},shapes:[{},{},{}]}]};
 assert.equal(c.hzChromaticApproaches(opt).length,1);
 for(const i of[1,2]){opt.slots[0].shapes[i].notesOnly=true;assert.equal(c.hzChromaticApproaches(opt).length,0);delete opt.slots[0].shapes[i].notesOnly}
 assert.equal(c.hzChromaticApproaches(opt).length,1);
});
test('The actual saved-melody command keeps every old record when the list is full, including older over-limit lists',()=>{
 const html=fs.readFileSync('current.html','utf8'),start=html.indexOf('function hzSave(opt)'),end=html.indexOf('function hzRenderSaves()',start),code=html.slice(start,end);
 assert.ok(start>0&&end>start);
 for(const length of[40,44]){const records=Array.from({length},(_,i)=>({id:'old-'+i,name:'Disposable old save '+i,unknown:{keep:i}})),before=JSON.stringify(records);
  const c=vm.createContext({hzSaves:records,hzSay(message){c.message=message},hzStore(){throw Error('A full list must not be written')}});
  vm.runInContext(code,c);c.hzSave({});assert.equal(JSON.stringify(records),before);assert.strictEqual(c.hzSaves,records);assert.match(c.message,/existing saves are kept/);
 }
});
test('Incomplete written positions cannot create a misleading notes-only edit or undo entry',()=>{
 const {c,hz}=setup();hz.notes[1].f=null;const before=JSON.stringify(c.curOpt()),history=hz.hist.length;
 assert.equal(c.hzSetNotesOnly(true),false);assert.equal(JSON.stringify(c.curOpt()),before);assert.equal(hz.hist.length,history);assert.equal(hz.notes[1].f,null);
});
test('The existing backup merge retains new passage choices, restoration grips and old records on repeated restore',()=>{
 const {c,store}=setup();c.hzVerAdd();c.hzSetNotesOnly(true);c.hzVerAdd();const ctx=vm.createContext({});
 const source=fs.readFileSync('safe/inject.py','utf8'),merge=source.split('MERGE=r"""')[1].split('"""')[0];vm.runInContext(merge,ctx);
 const versions=JSON.parse(store.get('guitarlab-hz-versions')),kept=[{id:'new-phrase',name:'Disposable notes-only choice',notesOnly:plain(c.curOpt().notesOnly),slots:plain(c.curOpt().slots)}];
 for(const [key,incoming]of[['guitarlab-hz-versions',versions],['guitarlab-hz-saves',kept]]){
  const old={id:'old',name:'Old record',state:'{}',future:{keep:true}},once=ctx.glMergeSaved(key,JSON.stringify([old]),JSON.stringify(incoming));
  assert.deepEqual(JSON.parse(once),[old,...incoming]);assert.equal(ctx.glMergeSaved(key,once,JSON.stringify(incoming)),null);
 }
});
