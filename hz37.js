// A/B must retain chosen harmony without changing the line, playback controls or other stores.
const test=require('node:test'),assert=require('node:assert/strict');
const app=require('./harm/research/version-harness.cjs'),key='guitarlab-hz-versions',plain=x=>JSON.parse(JSON.stringify(x));
function pair(a=app()){a.c.hzVerAdd();a.hz.style='jazz';a.c.choose('m7');a.c.hzVerAdd();return a}
const legacy={name:'Old A',at:1,state:JSON.stringify({notes:[{m:64,len:2,s:5,f:0}],lead:1,ts:[3,4]}),future:{kept:true}};
test('Same melody A/B restores chosen chords, individual grips, locks and the selected style after reload',()=>{
 const {c,hz,store}=pair();const b=JSON.parse(JSON.parse(store.get(key))[1].state).harmony.option.slots,raw=store.get(key);assert.equal(c.hzVerFlip(),true);
 assert.equal(hz.style,'diatonic');assert.equal(c.curOpt().slots[0].ch.q,'maj');assert.ok(hz.opts.jazz[0].fresh);
 assert.equal(c.hzVerFlip(),true);assert.deepEqual(plain(c.curOpt().slots),b);
 assert.equal(c.curOpt().locks[0],'selected');assert.equal(c.curOpt().voiceLocks[1],'top');
 assert.strictEqual(c.curOpt().segs[0].notes[0],hz.notes[0]);assert.match(c.$('hzStatus').textContent,/Same melody events/);
 const reloaded=app({seed:{[key]:raw}});assert.equal(reloaded.c.hzVerLoad(1),true);assert.deepEqual(plain(reloaded.c.curOpt().slots),b);
 assert.equal(JSON.parse(JSON.parse(raw)[1].state).harmony.option.arr,undefined);
});
test('Key, mode, tuning, harmonic rhythm and texture travel with a version; tempo and sound remain shared',()=>{
 const {c,hz,fields,writes}=app();fields.get('hzKey').value='7';fields.get('hzMode').value='dorian';fields.get('hzRhythm').value='beat2';fields.get('hzTexture').value='shell';
 hz.tune={name:'Drop D',n:[38,45,50,55,59,64],capo:2};hz.arr='shell';hz.voice='mid';c.hzVerAdd();
 fields.get('hzKey').value='2';fields.get('hzMode').value='minor';fields.get('hzRhythm').value='note';fields.get('hzTexture').value='full';fields.get('hzBpm').value='93';hz.view.tone='nylon';hz.view.speed=.75;
 hz.tune={name:'Standard',n:[40,45,50,55,59,64],capo:0};hz.arr='smart';hz.voice='low';c.hzVerLoad(0);
 assert.equal(fields.get('hzKey').value,'7');assert.equal(fields.get('hzMode').value,'dorian');assert.equal(fields.get('hzRhythm').value,'beat2');assert.equal(fields.get('hzTexture').value,'shell');
 assert.deepEqual(plain(c.T),[40,47,52,57,61,66]);assert.equal(hz.arr,'shell');assert.equal(hz.voice,'mid');assert.equal(fields.get('hzBpm').value,'93');assert.equal(hz.view.tone,'nylon');assert.equal(hz.view.speed,.75);
 assert.deepEqual(writes,[key]);
});
test('Switching is one undoable step with the previous edited harmony and all composition controls',()=>{
 const {c,hz,fields}=pair();fields.get('hzVocab').value='triads';fields.get('hzOpen').checked=false;hz.voice='low';hz.arr='bass';const before=c.hzStateK(null,null,true);
 c.hzVerLoad(0);const loaded=c.hzStateK(null,null,true);c.hzUndoStep();assert.equal(c.hzStateK(null,null,true),before);c.hzRedoStep();assert.equal(c.hzStateK(null,null,true),loaded);
});
test('A locked melody can compare harmony; pitch, rhythm, rest, tie and accent changes are rejected before history',()=>{
 for(const mutate of [n=>n.m++,n=>n.len++,n=>n.gap=.5,n=>n.conn='tie',n=>n.acc=2]){
  const {c,hz,store}=pair();hz.lock=true;assert.equal(c.hzVerFlip(),true);mutate(hz.notes[0]);const before=c.hzStateK(null,null,true),hist=hz.hist.length,raw=store.get(key);
  assert.equal(c.hzVerFlip(),false);assert.equal(c.hzStateK(null,null,true),before);assert.equal(hz.hist.length,hist);assert.equal(store.get(key),raw);
 }
});
test('Different melody or articulation is labelled, while all written events survive the switch',()=>{
 const {c,hz}=app();Object.assign(hz.notes[0],{acc:2,vel:.7,conn:'tie',gap:.5,ring:2,x:{pm:true},vib:1});hz.notes[1].m=64;c.hzVerAdd();const before=c.hzState();hz.notes[0].acc=0;
 c.hzVerLoad(0);assert.equal(c.hzState(),before);assert.match(c.$('hzStatus').textContent,/articulation differs/);
});
test('Old note-only versions remain readable and explicitly disclose that harmony was not stored',()=>{
 const {c,hz,store}=app({seed:{[key]:JSON.stringify([legacy])}});const raw=store.get(key);assert.equal(c.hzVerLoad(0),true);assert.deepEqual(plain(hz.notes),JSON.parse(legacy.state).notes);
 assert.match(c.$('hzStatus').textContent,/Older melody version/);assert.equal(store.get(key),raw);assert.equal(hz.lead,1);
 c.choose();assert.equal(c.hzVerUpdate(),true);assert.deepEqual(JSON.parse(store.get(key))[0].future,{kept:true});
});
test('Failed add, update, rename and delete do not change saved bytes, selection or in-memory versions',()=>{
 for(const operation of ['add','update','rename','delete']){const a=pair(),{c,hz,store}=a,raw=store.get(key),list=JSON.stringify(hz.vers),sel=hz.verCur;
  c.writeFails=true;if(operation==='add')c.hzVerAdd();if(operation==='update')c.hzVerUpdate();if(operation==='delete')c.hzVerDelete();
  if(operation==='rename'){const b=c.hzVerRenameBtn(hz.vers);b.go();b.replaced.value='New title';b.replaced.events.blur()}
  assert.equal(store.get(key),raw,operation);assert.equal(JSON.stringify(hz.vers),list,operation);assert.equal(hz.verCur,sel);assert.match(c.$('hzStatus').textContent,/Could not save/);
 }
});
test('A stale tab refuses add/update/delete/rename and adopts the newer intact version list',()=>{
 for(const operation of ['add','update','delete','rename']){const {c,hz,store}=pair(),newer=JSON.stringify([...hz.vers,{...legacy,name:'From another tab'}]);store.set(key,newer);
  if(operation==='add')c.hzVerAdd();if(operation==='update')c.hzVerUpdate();if(operation==='delete')c.hzVerDelete();
  if(operation==='rename'){const b=c.hzVerRenameBtn(hz.vers);b.go();b.replaced.value='Stale title';b.replaced.events.blur()}
  assert.equal(store.get(key),newer);assert.equal(hz.vers.length,3);assert.equal(hz.verCur,null);assert.match(c.$('hzStatus').textContent,/changed in storage/);
 }
});
test('Unreadable or malformed stores cannot be overwritten; the thirteenth preexisting version is retained',()=>{
 for(const raw of ['{bad','{}','[null]',JSON.stringify([{name:2,state:'{}'}])]){const {c,store}=app({seed:{[key]:raw}});assert.equal(c.hzVerAdd(),false);assert.equal(store.get(key),raw)}
 const a=app({seed:{[key]:JSON.stringify(Array.from({length:13},(_,i)=>({...legacy,name:'Keep '+i,at:i})))}});assert.equal(a.c.hzVersions().length,13);assert.equal(a.c.hzVerAdd(),false);assert.equal(JSON.parse(a.store.get(key)).length,13);
 const b=app();b.c.readFails=true;assert.equal(b.c.hzVerAdd(),false);assert.equal(b.writes.length,0);
});
test('Malformed/future version payloads never replace a working line, including invalid grips and chord names',()=>{
 const seed=pair().store.get(key),entries=JSON.parse(seed);
 for(const mutate of [o=>o.notes[0].len=-1,o=>o.harmony.format=99,o=>o.harmony.style='__proto__',o=>o.harmony.settings.voice='sideways',o=>o.harmony.settings.arr={},o=>o.harmony.option.slots[0].shapes[0].frets=null,o=>o.harmony.option.slots[0].ch.q='not-a-chord']){
  const data=plain(entries),o=JSON.parse(data[0].state);mutate(o);data[0].state=JSON.stringify(o);const raw=JSON.stringify(data),{c,hz,store}=app({seed:{[key]:raw}}),before=c.hzStateK(null,null,true);
  assert.equal(c.hzVerLoad(0),false);assert.equal(c.hzStateK(null,null,true),before);assert.equal(hz.hist.length,0);assert.equal(store.get(key),raw);
 }
});
test('Updating retains unknown record, state and harmony metadata; flipping and read-only playback never write',()=>{
 const a=pair(),entries=JSON.parse(a.store.get(key)),o=JSON.parse(entries[0].state);o.laterField={untouched:1};o.harmony.laterColour='kept';entries[0].future='keep';entries[0].state=JSON.stringify(o);
 const {c,hz,store,writes}=app({seed:{[key]:JSON.stringify(entries),'guitarlab-vault-v1':'private-sentinel','guitarlab-hz-saves':'saved-sentinel'}});
 c.hzVerLoad(0);c.hzCreation('full',c.curOpt());assert.deepEqual(writes,[]);assert.equal(c.hzVerUpdate(),true);const updated=JSON.parse(store.get(key))[0],state=JSON.parse(updated.state);
 assert.equal(updated.future,'keep');assert.deepEqual(state.laterField,{untouched:1});assert.equal(state.harmony.laterColour,'kept');assert.equal(store.get('guitarlab-vault-v1'),'private-sentinel');assert.equal(store.get('guitarlab-hz-saves'),'saved-sentinel');assert.deepEqual(writes,[key]);
});
test('Your chords version restores an independent working progression; rendering cannot rewrite its personal store',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),{c,hz,store,writes}=app({seed:{'guitarlab-hz-prog':'personal-bytes'}});
 hz.style='yours';hz.prog={title:'Disposable chords',chords:[{r:0,q:'maj',pcs:[0,4,7],len:4}]};const chosen=c.choose();chosen.yours=true;chosen.slots[0].pi=0;
 c.hzVerAdd();hz.prog.chords[0].r=7;hz.prog.title='Changed working copy';c.hzVerLoad(0);
 assert.equal(hz.prog.title,'Disposable chords');assert.equal(hz.prog.chords[0].r,0);c.curOpt().slots[0].ch.r=2;
 c.hzProgStore=()=>{throw Error('Must not persist a loaded comparison into the personal progression')};
 vm.runInContext(fs.readFileSync('harm/songflow.js','utf8').split('\n').find(s=>s.startsWith('function hzProgSyncFromOpt(')),c);c.hzProgSyncFromOpt();
 assert.equal(hz.prog.chords[0].r,0);assert.equal(store.get('guitarlab-hz-prog'),'personal-bytes');assert.deepEqual(writes,[key]);
 c.hzUndoStep();assert.equal(hz.prog.title,'Changed working copy');
});
test('A live flip schedules the app restart with the restored option before playback resumes',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),{c,hz}=pair();let restart,received;
 c.setTimeout=f=>{restart=f;return 1};c.clearTimeout=()=>{};
 vm.runInContext(fs.readFileSync('harm/play.js','utf8').split('\n').find(s=>s.startsWith('function hzLive(')),c);
 const change=c.hzChanged;c.hzChanged=()=>{change();c.hzLive()};c.hzPlayFrom=(mode,at,opt,settings)=>{received={mode,at,settings,chord:c.curOpt().slots[0].ch.q}};
 hz.playing={mode:'full',a:0,b:4,loop:false};hz.lastQ=1.5;c.hzVerFlip();assert.ok(restart);restart();
 assert.deepEqual(plain(received),{mode:'full',at:1.5,settings:{loop:false,resume:1.5,noCount:true,range:null},chord:'maj'});
});
test('Existing full-backup merging retains harmony payloads, old versions and unknown fields on repeated restore',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),{c,store}=pair(),versions=store.get(key),ctx=vm.createContext({});
 const source=fs.readFileSync('safe/inject.py','utf8'),merge=source.split('MERGE=r"""')[1].split('"""')[0];vm.runInContext(merge,ctx);
 const local=JSON.stringify([legacy]),once=ctx.glMergeSaved(key,local,versions),rows=JSON.parse(once);
 assert.deepEqual(rows[0],legacy);assert.deepEqual(rows.slice(1),JSON.parse(versions));assert.equal(ctx.glMergeSaved(key,once,versions),null);
 const recovered=app({seed:{[key]:once}});assert.equal(recovered.c.hzVerLoad(2),true);assert.equal(recovered.c.curOpt().slots[0].ch.q,'m7');
});
test('Classic selected voicings and melody-only captures round-trip without requiring the arranger cache',()=>{
 const {c,hz}=app();hz.arr='classic';const opt=c.curOpt();opt.slots[0].shapes=null;opt.slots[0].v={frets:[null,3,2,0,1,0],desc:'Written choice'};
 c.hzVerAdd();c.choose('m7');c.hzVerLoad(0);assert.deepEqual(plain(c.curOpt().slots[0].v.frets),[null,3,2,0,1,0]);assert.equal(hz.arr,'classic');
 hz.opts={};c.hzVerAdd();c.choose();assert.equal(c.hzVerLoad(1),true);assert.match(c.$('hzStatus').textContent,/no chosen harmony/);
});
test('An open rename cannot overwrite a version added in the same tab while the name was being edited',()=>{
 const {c,hz,store}=pair(),button=c.hzVerRenameBtn(hz.vers);button.go();button.replaced.value='Old panel title';c.hzVerAdd();const raw=store.get(key);
 button.replaced.events.blur();assert.equal(store.get(key),raw);assert.equal(hz.vers.length,3);assert.match(c.$('hzStatus').textContent,/changed while editing/);
});
