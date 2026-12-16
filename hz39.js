// Non-destructive whole-phrase comparison: fixed melody, common playback setup, no stores/history replaced.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const app=require('./harm/research/version-harness.cjs'),plain=x=>JSON.parse(JSON.stringify(x)),key='guitarlab-hz-versions';
function pair(){const a=app();a.c.hzVerAdd();a.hz.style='jazz';a.c.choose('m7');a.c.hzVerAdd();return a}
const state=a=>JSON.stringify({line:a.c.hzStateK(null,null,true),versions:a.hz.vers,selection:[a.hz.verCur,a.hz.prevVer],view:a.hz.view,stores:[...a.store],history:[a.hz.hist,a.hz.fut]});
test('Both complete saved settings use the app event builder, with a metrical pause and unique note IDs',()=>{
 const a=pair(),{c,hz,fields}=a;hz.view.strum='up';hz.view.ringAll=true;hz.view.tone='nylon';hz.view.speed=.75;fields.get('hzBpm').value='93';hz.notes[0].m=70;c.choose('7');
 const before=state(a),result=c.hzVerComparison(),records=hz.vers.map(v=>JSON.parse(v.state));assert.ok(result);assert.equal(state(a),before);
 const combined=result.creation;assert.equal(combined.bpm,93);assert.equal(combined.tone,'nylon');assert.equal(result.speed,.75);
 let count=0;records.forEach((o,i)=>{const expected=c.hzCreation('full',o.harmony.option,{...o,tune:o.harmony.settings.tune,view:{...hz.view,ringAll:false,strum:'pluck'},bpm:93});
  assert.deepEqual(plain(combined.notes.slice(count,count+expected.notes.length).map(n=>({...n,id:n.id.slice(2),t:n.t-(i?result.offset:0)}))),plain(expected.notes));count+=expected.notes.length});
 assert.equal(new Set(combined.notes.map(n=>n.id)).size,combined.notes.length);
 const first=combined.notes.filter(n=>n.id.startsWith('0-')),end=Math.max(...first.map(n=>n.t+n.d));assert.ok(result.offset-end>=4-1e-6);
 assert.ok(combined.notes.every(n=>!n.x.strum));assert.equal(hz.view.strum,'up');assert.equal(hz.view.ringAll,true);
});
test('Pickups and rests remain exact in 2/4, 3/4 and 6/8, and the pause follows that metre',()=>{
 for(const ts of [[2,4],[3,4],[6,8]]){const a=app(),{c,hz}=a;hz.ts=ts;hz.lead=1.5;hz.notes[0].gap=.5;hz.notes[0].acc=2;hz.notes[0].vel=.71;c.choose();c.hzVerAdd();hz.style='jazz';c.choose('m7');c.hzVerAdd();
  const p=c.hzVerComparison(),mel=p.creation.notes.filter(n=>n.ni!=null);assert.equal(mel[0].t,1.5);assert.equal(mel[0].x.acc,2);assert.equal(mel[0].v,.71);
  assert.deepEqual(plain(mel.slice(0,3).map(n=>[n.t,n.d])),[[1.5,1],[3,1],[4,2]]);assert.deepEqual(plain(mel.slice(3).map(n=>[n.t-p.offset,n.d])),[[1.5,1],[3,1],[4,2]]);
  assert.ok(p.offset-6>=ts[0]*4/ts[1]-1e-6);
 }
});
test('Ties and guitar articulations use the same player logic for both copies',()=>{
 const a=app(),{c,hz}=a;hz.notes[1]={...hz.notes[0],len:2};hz.notes[0].conn='tie';hz.notes[2].x={pm:true};c.choose();c.hzVerAdd();hz.style='jazz';c.choose('m7');c.hzVerAdd();
 const p=c.hzVerComparison(),mel=p.creation.notes.filter(n=>n.ni!=null);assert.equal(mel.length,4);assert.equal(mel[0].d,3);assert.equal(mel[2].d,3);assert.equal(mel[1].x.pm,true);
});
test('Different melody/phrasing, different tuning, old records and incomplete positions are refused before playback',async()=>{
 for(const mutate of [o=>o.notes[0].m++,o=>o.notes[0].gap=.5,o=>o.notes[0].acc=2,o=>o.notes[0].conn='tie',o=>o.harmony.settings.tune.capo=1,o=>delete o.harmony,o=>o.notes[0].s=null]){
  const a=pair(),{c,hz}=a,entries=plain(hz.vers),o=JSON.parse(entries[0].state);mutate(o);entries[0].state=JSON.stringify(o);hz.vers=entries;let played=false;c.window.GuitarLabVault={playExt:async()=>{played=true}};const before=state(a);
  assert.equal(await c.hzVerHear(),false);assert.equal(played,false);assert.equal(state(a),before);
 }
});
test('Audition keeps even a locked different working composition, its selected version and every store',async()=>{
 const a=pair(),{c,hz}=a;hz.lock=true;hz.notes[0].m=67;c.choose('7');const before=state(a);let creation,options;
 c.window.GuitarLabVault={playExt:async(q,o)=>{creation=q;options=o;return true},stopExt(){}};
 assert.equal(await c.hzVerHear(),true);assert.equal(state(a),before);assert.ok(options.shouldStart());assert.equal(options.loop,false);assert.equal(options.countIn,false);assert.equal(options.click,false);
 options.onPos(hz.verPreview.pair.offset);assert.match(c.$('hzStatus').textContent,/Hearing B/);options.onEnd();assert.equal(hz.verPreview,null);assert.equal(state(a),before);assert.match(c.$('hzStatus').textContent,/Compared A.*then B/);
});
test('Stopping during loading invalidates the pending run; a stale completion cannot stop or relabel a newer one',async()=>{
 const a=pair(),{c,hz}=a,waiting=[];c.window.GuitarLabVault={playExt:(q,o)=>new Promise(resolve=>waiting.push({resolve,o})),stopExt(){}};
 const first=c.hzVerHear();assert.ok(hz.verPreview);assert.equal(await c.hzVerHear(),false);assert.equal(hz.verPreview,null);assert.equal(waiting[0].o.shouldStart(),false);
 const second=c.hzVerHear(),newRun=hz.verPreview;waiting[0].o.onEnd();waiting[0].resolve(false);await first;assert.strictEqual(hz.verPreview,newRun);waiting[1].resolve(true);assert.equal(await second,true);c.stopAll();assert.equal(hz.verPreview,null);
});
test('Player failures leave the working state and saved data intact and return the button to its idle state',async()=>{
 for(const result of ['false','throw','callback']){const a=pair(),{c,hz}=a,before=state(a);
  c.window.GuitarLabVault={playExt:async(q,o)=>{if(result==='throw')throw Error('Audio unavailable');if(result==='callback')o.onError('Audio unavailable');return false},stopExt(){}};
  assert.equal(await c.hzVerHear(),false);assert.equal(hz.verPreview,null);assert.equal(state(a),before);
 }
});
test('The shared guitar player checks cancellation after asynchronous sound loading and before scheduling',async()=>{
 const source=fs.readFileSync('vault/vault-text.js','utf8'),code=source.slice(source.indexOf('async function playExt('),source.indexOf('async function hearExt('));
 let release,stops=0;const loading=new Promise(resolve=>release=resolve),c=vm.createContext({xStop(){stops++},stopPlay(){},sanitize:x=>x,audioReady:()=>loading,loadGroup:async()=>{},TONES:{clean:{grp:'clean'}}});vm.runInContext(code,c);
 const pending=c.playExt({tone:'clean',notes:[{t:0}]},{shouldStart:()=>false});release();assert.equal(await pending,false);assert.equal(stops,1);
});
test('The ordinary transport stops an audition instead of starting the working composition',async()=>{
 const a=pair(),{c,hz}=a;c.window.GuitarLabVault={playExt:async()=>true,stopExt(){}};await c.hzVerHear();assert.ok(hz.verPreview);
 c.hzPlayFrom=()=>{throw Error('Stopping an audition must not play the working line')};vm.runInContext(fs.readFileSync('harm/play.js','utf8').split('\n').find(s=>s.startsWith('function hzTogglePlay(')),c);c.hzTogglePlay();assert.equal(hz.verPreview,null);
});
test('A written trailing rest completes each take before adding the comparison separator',()=>{
 const {c,hz}=app();hz.notes.at(-1).gap=8;c.choose();c.hzVerAdd();hz.style='jazz';c.choose('m7');c.hzVerAdd();const p=c.hzVerComparison();assert.equal(p.offset,16);assert.equal(p.end,28);assert.equal(hz.notes.at(-1).gap,8);
});
