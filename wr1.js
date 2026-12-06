/* Both editions must preserve each other's originals and conflicting imports. */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./writing/shared-data.js');
const createVaultStorage = require('./writing/assets/vault-storage.js');
const V = require('./writing/assets/vault-development-model.js');

function memory(seed = {}) {
  const map = new Map(Object.entries(seed));
  return {
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key),
    key: index => [...map.keys()][index] ?? null,
    get length() { return map.size; },
    snapshot: () => Object.fromEntries(map)
  };
}
const riff = (f = 3) => ({id: 'same', name: 'Original idea', bpm: 108, ts: [6, 8],
  notes: [{id: 'melody', s: 4, f, t: .25, d: .5, v: .71, x: {brush: 'd', future: 'keep'}}],
  perc: [{id: 'thumb', t: .75, k: 'slap', v: .85}, {id: 'body', t: 1, k: 'knock', v: .63}],
  comments: [{id: 'comment', t0: 0, t1: 1, text: 'Keep this thought'}],
  lab: {sourceId: 'parent', recipe: {seed: 78}, unknown: 'preserve'}, authorNote: 'keep'});

test('An ID collision retains both riffs and repeat restores add nothing', () => {
  const a = riff(), b = riff(5), before = JSON.stringify(a);
  const once = S.collection([a], [b]), twice = S.collection(once, [b]);
  assert.equal(once.length, 2);
  assert.deepEqual(once[0], a);
  assert.notEqual(once[1].id, a.id);
  assert.equal(once[1].notes[0].f, 5);
  assert.match(once[1].name, /imported copy/);
  assert.deepEqual(twice, once);
  assert.equal(JSON.stringify(a), before);
});

test('Brushes, all percussion kinds, exact timing and harmony metadata survive the handoff', () => {
  const a = riff(), b = S.toWritingRiff(a), c = S.toSharedRiff(b);
  assert.equal(b.notes[0].x.strum, 'brushDown');
  assert.deepEqual(c.notes, a.notes.map(n => ({...n, x: {...n.x, strum: 'brushDown'}})));
  assert.deepEqual(c.perc.map(h => [h.t, h.k, h.v]), a.perc.map(h => [h.t, h.k, h.v]));
  assert.deepEqual(c.lab, a.lab);
  assert.deepEqual(c.comments, a.comments);
  const sanitized = V.sanitize(b);
  assert.deepEqual(sanitized.notes.slice(1).map(n => n.x.sharedPercKind), ['slap', 'knock']);
  assert.equal(sanitized.notes[0].x.brush, 'd');
});

test('The companion writes its own values and detects a second editor of the same tool', () => {
  const raw = JSON.stringify({version: 1, items: [riff()]}), primary = memory({[S.VAULT]: raw});
  const a = S.mirror(primary), b = S.mirror(primary);
  const original = a.getItem(S.VAULT);
  b.getItem(S.VAULT);
  a.setItem(S.VAULT, original.replace('Original idea', 'My writing copy'));
  assert.equal(primary.getItem(S.VAULT), raw);
  assert.throws(() => b.setItem(S.VAULT, original.replace('Original idea', 'Other edit')), /Another tab/);
  const c = S.mirror(primary);
  c.getItem('guitarlab-hz-saves');
  c.setItem('guitarlab-hz-saves', '[]');
  assert.match(primary.getItem(S.WORKSPACE), /My writing copy/);
  assert.equal(a.getItem('guitarlab-helper-settings'), null);
});

test('Backup restores merge every saved store and retain the incoming raw edition', () => {
  const first = riff(), source = riff(8);
  source.notes.push({id: 'new-thumb', s: 0, f: 0, t: 1.5, d: .125, v: .73, x: {thumbSlap: true, perc: true}});
  const primary = memory({[S.VAULT]: JSON.stringify({version: 1, items: [first]}),
    'guitarlab-studio-v1': JSON.stringify({version: 1, notes: [], sessions: [], settings: {name: 'Local'}})});
  const data = {app: 'Guitar Lab Studio', version: 1, studio: {version: 1, notes: [], sessions: [], settings: {name: 'Incoming'}},
    legacy: {[S.VAULT]: JSON.stringify({version: 1, items: [source]}), 'gl-backing-tracks-v1': '{"kept":{}}',
      'guitarlab-riff-workspace-v1': '{"version":1,"ideas":[{"id":"idea","events":[],"versions":[{"id":"take"}]}]}',
      'guitarlab-helper-settings': '{"token":"excluded"}'}};
  const plan = S.planBackup(primary, data);
  S.commit(primary, plan);
  const out = JSON.parse(primary.getItem(S.VAULT));
  assert.deepEqual(out.items[0], first);
  assert.equal(out.items.length, 2);
  assert.equal(out.items[1].notes.length, 1);
  assert.equal(out.items[1].perc.length, 3);
  assert.equal(JSON.parse(primary.getItem('guitarlab-studio-v1')).settings.name, 'Local');
  const kept = JSON.parse(primary.getItem(S.WORKSPACE));
  assert.equal(kept.values[S.VAULT], data.legacy[S.VAULT]);
  assert.ok(kept.alternates[S.VAULT].includes(data.legacy[S.VAULT]));
  assert.equal(kept.values['guitarlab-helper-settings'], undefined);
  assert.match(primary.getItem('guitarlab-riff-workspace-v1'), /take/);
  const snapshot = primary.snapshot();
  S.commit(primary, S.planBackup(primary, data));
  assert.deepEqual(primary.snapshot(), snapshot);
});

test('A backup preview cannot overwrite a concurrent save and a failed write rolls back', () => {
  const data = {app: 'Guitar Lab Studio', version: 1, studio: {notes: [], sessions: []}, legacy: {'gl-practice-v1': '{"done":{"new":true}}'}};
  const primary = memory(), plan = S.planBackup(primary, data);
  primary.setItem('gl-practice-v1', '{"done":{"other":true}}');
  assert.throws(() => S.commit(primary, plan), /changed while the preview/);
  const before = primary.snapshot(), next = S.planBackup(primary, data), set = primary.setItem;
  let count = 0;
  primary.setItem = (key, value) => { if (++count === 2) throw Error('quota'); set(key, value); };
  assert.throws(() => S.commit(primary, next), /quota/);
  assert.deepEqual(primary.snapshot(), before);
});

test('Editing an imported riff preserves unrecognised data and another tab additions', () => {
  let disk = JSON.stringify({version: 1, items: [riff()]});
  const save = createVaultStorage(() => disk, raw => { disk = raw; }, V.sanitize);
  const rows = save.load();
  const d = JSON.parse(disk);
  d.items.push({...riff(7), id: 'other-tab'});
  disk = JSON.stringify(d);
  rows[0].name = 'My edited name';
  save.save(rows);
  const out = JSON.parse(disk);
  assert.equal(out.items.length, 2);
  assert.equal(out.items[0].authorNote, 'keep');
  assert.deepEqual(out.items[0].perc, riff().perc);
  assert.equal(out.items[0].notes[0].x.future, 'keep');
  assert.equal(out.items[0].lab.unknown, 'preserve');
});

test('An ending can keep a body knock after the melodic phrase without moving it', () => {
  const P = require('./writing/assets/vault-placement-model.js');
  const c = riff();
  c.perc[1].t = 1.125;
  const s = V.source(S.toWritingRiff(c), {keepPositions:true});
  const batch = V.generate(s, {family:'landing',destination:'fret',fretString:4,fretNumber:8,
    key:7,mode:'major',attacks:6,approach:'scale',harmony:'none',gap:.5,seed:71});
  assert.equal(batch.ideas.length,4);
  const full = P.place(s,batch.ideas[0]).creation;
  const back = S.toSharedRiff(full);
  assert.deepEqual(back.perc.map(h=>[h.t,h.k,h.v]),c.perc.map(h=>[h.t,h.k,h.v]));
  assert.deepEqual(c.perc, riff().perc.map(h=>h.k==='knock'?{...h,t:1.125}:h));
});

test('Restoring a combined backup keeps its writing workspace independent and is idempotent', () => {
  const storage = memory({[S.VAULT]:JSON.stringify({version:1,items:[riff()]})});
  const mirror = S.mirror(storage);
  const doc=JSON.parse(mirror.getItem(S.VAULT));
  doc.items[0].name='Independent writing take';
  mirror.setItem(S.VAULT,JSON.stringify(doc));
  const legacy=storage.snapshot(), data={app:'Guitar Lab Studio',version:1,studio:{notes:[],sessions:[]},legacy};
  const before=storage.getItem(S.WORKSPACE);
  S.commit(storage,S.planBackup(storage,data));
  assert.equal(storage.getItem(S.WORKSPACE),before);
  const snapshot=storage.snapshot();
  S.commit(storage,S.planBackup(storage,data));
  assert.deepEqual(storage.snapshot(),snapshot);
});

test('Reference recording collisions keep both blobs and redirect only incoming references', async () => {
  const fs=require('node:fs'), vm=require('node:vm');
  const records=new Map([['same-recording',new Blob(['original audio'],{type:'audio/wav'})]]);
  const indexedDB={open(){const open={};queueMicrotask(()=>{open.result={createObjectStore(){},close(){},transaction(){
    const tx={};
    const request=action=>{const r={result:action()};queueMicrotask(()=>tx.oncomplete());return r;};
    tx.objectStore=()=>({get:id=>request(()=>records.get(id)),getAllKeys:()=>request(()=>[...records.keys()]),
      add:(blob,id)=>request(()=>{assert.ok(!records.has(id));records.set(id,blob);return id;})});return tx;
  }};open.onsuccess();});return open;}};
  const window={indexedDB};
  vm.runInNewContext(fs.readFileSync('./writing/recordings.js','utf8'),{window,indexedDB,Blob,
    TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto});
  const api=window.GuitarLabWritingRecordings, bytes=new TextEncoder().encode('incoming audio');
  const files=new Map([['recordings/riff-recordings.json',new TextEncoder().encode(JSON.stringify([
    {id:'same-recording',file:'recordings/riff-0001.bin',type:'audio/wav',size:bytes.length}]))],
    ['recordings/riff-0001.bin',bytes]]);
  const make=()=>({legacy:{'guitarlab-riff-workspace-v1':JSON.stringify({current:{track:{id:'same-recording'}},ideas:[]})}});
  const incoming=await api.prepare(files,make());
  assert.equal(records.size,1,'Preparation only reads the current recordings');
  const next=JSON.parse(incoming.legacy['guitarlab-riff-workspace-v1']).current.track.id;
  assert.notEqual(next,'same-recording');
  await api.restore();
  assert.equal(records.size,2);
  assert.equal(await records.get('same-recording').text(),'original audio');
  assert.equal(await records.get(next).text(),'incoming audio');
  await api.prepare(files,make());await api.restore();assert.equal(records.size,2);
  const exported=await api.files();
  assert.equal(exported.length,3);
  const manifest=JSON.parse(new TextDecoder().decode(exported.find(f=>f.name.endsWith('.json')).data));
  assert.equal(manifest.length,2);
});

test('A branch keeps pointing to its imported parent when the parent ID conflicts', () => {
  const a=riff(3), b=riff(8), branch={...riff(5),id:'branch',lab:{sourceId:'same',recipe:{seed:51}}};
  const rows=S.collection([a],[b,branch]);
  assert.equal(rows.length,3);
  assert.deepEqual(rows[0],a);
  const parent=rows.find(r=>r.importedCopyOf==='same');
  assert.equal(rows.find(r=>r.id==='branch').lab.sourceId,parent.id);
  assert.deepEqual(S.collection(rows,[b,branch]),rows);
});

test('Raw saved documents retain fields outside the display model during backup and restore', () => {
  const raw=JSON.stringify({version:1,notes:[],sessions:[],settings:{name:'Kept'},futureField:{data:'precious'}});
  const source=memory({'guitarlab-studio-v1':raw,'guitarlab-helper-settings':'private','gl-practice-v1':'{"done":{"old":true}}'});
  const data={app:'Guitar Lab Studio',version:1,studio:{notes:[],sessions:[]},legacy:{},rawStorage:S.snapshot(source)};
  assert.equal(data.rawStorage['guitarlab-helper-settings'],undefined);
  const destination=memory();S.commit(destination,S.planBackup(destination,data));
  assert.equal(destination.getItem('guitarlab-studio-v1'),raw);
  assert.equal(JSON.parse(destination.getItem('guitarlab-studio-v1')).futureField.data,'precious');
});
