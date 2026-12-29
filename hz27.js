// Familiar examples must be reversible without touching personal browser stores.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const melodies = require('./harm/fixtures/familiar-melodies.json').melodies;
const plain = x => JSON.parse(JSON.stringify(x));
class Node {
  constructor(tag) { this.tag = tag; this.children = []; this.dataset = {}; this.value = ''; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  closest() { return this; }
  after(node) { this.afterNode = node; }
  querySelector() { return this.children.find(n => n.dataset?.hzExamples != null); }
}
function app() {
  const fields = new Map(Object.entries({hzKey:'2', hzMode:'minor', hzRhythm:'manual', hzBpm:'93',
    hzTexture:'shell', hzVocab:'sevenths', hzPreset:'', hzStatus:'', hzExampleInfo:''})
    .map(([id, value]) => [id, Object.assign(new Node('select'), {value})]));
  const notes = [{m:62, len:1.5, gap:.5, s:2, f:12, acc:2, conn:'tie', x:{future:'keep'},
    with:[{m:57, s:1, f:12, len:2}]}, {m:62, len:2, s:2, f:12}];
  const chosen = {edited:true, segs:[{start:0, notes, beat:1, beats:4}],
    slots:[{ch:{r:2,q:'m9'},vi:1,v:{frets:[null,5,3,5,5,null]}}]};
  const hz = {notes, lead:1, ts:[6,8], style:'yours', idx:{yours:1}, opts:{yours:[{},chosen]},
    prog:{title:'Disposable custom progression', chords:[{r:2,q:'m9',len:3,pcs:[2,5,9,0,4]}]},
    loopR:[1,5], cur:{t:3,s:2}, hist:[], fut:[], sel:0, view:{tone:'nylon',speed:.75,ringAll:true},
    tune:{name:'Standard',n:[40,45,50,55,59,64],capo:0}};
  const context = vm.createContext({hz, HZ_FAMILIAR:plain(melodies), T:[40,45,50,55,59,64],
    window:{}, $:id=>fields.get(id), document:{createElement:tag=>new Node(tag)},
    localStorage:new Proxy({}, {get(){throw Error('Example loading must not access storage');}}),
    hzRenderPad(){}, hzRender(){}, hzRenderMel(){}, stopAll(){hz.stops=(hz.stops||0)+1},
    hzChanged(){hz.opts={diatonic:[{segs:[{start:0,notes:hz.notes}]}]};hz.idx={diatonic:0}},
    hzProgStore(){throw Error('Must leave the personal progression store alone');}});
  const editor = fs.readFileSync('harm/editor.js','utf8');
  vm.runInContext(editor.slice(0,editor.indexOf('/* ---------- zoom ---------- */')),context);
  const patch = fs.readFileSync('harm/legacy-patch.js','utf8');
  vm.runInContext(patch.split('\n').find(s=>s.startsWith('function hzPos(')),context);
  vm.runInContext(fs.readFileSync('harm/hline.js','utf8').split('\n').find(s=>s.startsWith('function hzLockBlock(')),context);
  vm.runInContext(fs.readFileSync('harm/examples.js','utf8'),context);
  return {c:context, hz, fields};
}
for (const m of melodies) test(m.title+': loading from a minor key preserves the exact source line', () => {
  const {c,hz,fields} = app(), source = JSON.stringify(m);
  assert.equal(c.hzLoadExample(m.id),true);
  assert.deepEqual(plain(hz.notes.map(n=>[n.m,n.len,n.gap||0,n.tie||false,n.acc||false])),
    m.notes.map(n=>[n.m,n.len,n.gap||0,n.tie||false,n.acc||false]));
  assert.deepEqual(plain(hz.ts),m.ts); assert.equal(hz.lead,m.lead);
  assert.equal(fields.get('hzKey').value,String(m.key)); assert.equal(fields.get('hzMode').value,m.mode);
  hz.notes.forEach(n=>assert.equal(c.T[n.s]+n.f,n.m));
  assert.equal(JSON.stringify(m),source);
  hz.notes[0].m++; assert.notEqual(hz.notes[0].m,c.HZ_FAMILIAR.find(x=>x.id===m.id).notes[0].m);
});
test('Undo restores the exact personal line, manual rhythm, chosen chords and guitar grips; redo restores the example', () => {
  const {c,hz,fields} = app(), before = c.hzStateK(null,null,true), prog = JSON.stringify(hz.prog);
  c.hzLoadExample(melodies[1].id); const loaded = c.hzStateK(null,null,true);
  c.hzUndoStep(); assert.equal(c.hzStateK(null,null,true),before);
  assert.equal(fields.get('hzRhythm').value,'manual');
  assert.strictEqual(hz.opts.yours[1].segs[0].notes[0],hz.notes[0]);
  assert.equal(JSON.stringify(hz.prog),prog);
  c.hzRedoStep(); assert.equal(c.hzStateK(null,null,true),loaded);
  assert.strictEqual(hz.opts.diatonic[0].segs[0].notes[0],hz.notes[0]);
});
test('Consecutive examples and an intervening note edit all undo in the right order', () => {
  const {c,hz} = app(), original = plain(hz.notes);
  c.hzLoadExample(melodies[0].id); c.hzSnapshot(); hz.notes[0].acc=2;
  c.hzLoadExample(melodies[2].id); c.hzUndoStep(); assert.equal(hz.notes[0].acc,2);
  c.hzUndoStep(); assert.equal(hz.notes[0].acc,undefined);
  c.hzUndoStep(); assert.deepEqual(plain(hz.notes),original);
});
test('A locked line cannot be replaced; no history or playback state changes', () => {
  const {c,hz} = app(); hz.lock=true; const before=JSON.stringify(hz);
  assert.equal(c.hzLoadExample(melodies[0].id),false); assert.equal(JSON.stringify(hz),before);
});
test('An unsupported pitch later in the phrase aborts the entire load before its first mutation', () => {
  const {c,hz,fields} = app(); c.T.fill(53); const before=JSON.stringify(hz);
  assert.equal(c.hzLoadExample(melodies[0].id),false); assert.equal(JSON.stringify(hz),before);
  assert.match(fields.get('hzStatus').textContent,/current tuning and capo/);
});
test('Unknown example IDs leave the line and history alone', () => {
  const {c,hz} = app(), before=JSON.stringify(hz);
  assert.equal(c.hzLoadExample('missing'),false); assert.equal(JSON.stringify(hz),before);
});
test('Tempo, sound, vocabulary, personal progression and browser stores are untouched', () => {
  const {c,hz,fields} = app(), prog=JSON.stringify(hz.prog), view=JSON.stringify(hz.view), tune=JSON.stringify(hz.tune);
  c.hzLoadExample(melodies[0].id); assert.equal(hz.view.ringAll,false);
  c.hzUndoStep(); assert.equal(JSON.stringify(hz.view),view); c.hzRedoStep();
  assert.equal(fields.get('hzBpm').value,'93'); assert.equal(fields.get('hzTexture').value,'shell');
  assert.equal(fields.get('hzVocab').value,'sevenths'); assert.equal(JSON.stringify(hz.prog),prog);
  assert.equal(hz.view.tone,'nylon'); assert.equal(hz.view.speed,.75); assert.equal(JSON.stringify(hz.tune),tune);
});
test('The actual app playback creation retains the source attacks, lengths, rests and accents', () => {
  const {c,hz} = app();
  const play=fs.readFileSync('harm/play.js','utf8');
  vm.runInContext(play.slice(0,play.indexOf('async function hzPlayFrom(')),c);
  c.clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));c.hzConn=n=>n.conn||'pick';
  c.hzTiming=()=>{let t=hz.lead||0;return hz.notes.map(n=>{const q={n,t};t+=n.len+(n.gap||0);return q})};
  c.hzEndBeat=()=>{const ts=c.hzTiming(),last=ts.at(-1);return last.t+last.n.len};
  for(const m of melodies){c.hzLoadExample(m.id);const creation=c.hzCreation('mel',null);
    let t=m.lead;const expected=m.notes.map(n=>{const q=[n.m,t,n.len,n.acc||0];t+=n.len+(n.gap||0);return q});
    assert.deepEqual(plain(creation.notes.map(n=>[creation.tuning[n.s]+creation.capo+n.f,n.t,n.d,n.x.acc||0])),expected);
    assert.equal(creation.bpm,93);assert.equal(creation.tone,'nylon');
  }
});
test('Existing automatic chord rhythm stays selected; only manual marks need a new grid', () => {
  for (const mode of ['note','beat2','bar']) { const {c,fields}=app();fields.get('hzRhythm').value=mode;
    c.hzLoadExample(melodies[0].id); assert.equal(fields.get('hzRhythm').value,mode); }
});
test('Old undo entries without an example or context still restore', () => {
  const {c,hz} = app();
  c.hzRestore(JSON.stringify({notes:[{m:64,len:2}],lead:0,ts:[4,4],K:'0',mode:'major'}));
  assert.deepEqual(plain(hz.notes),[{m:64,len:2}]);assert.equal(hz.example,null);
});
test('The preset group is added once and links to the exact edition, with no copied score', () => {
  const {c,fields} = app();c.hzInitExamples();c.hzInitExamples();
  assert.equal(fields.get('hzPreset').children.length,1);
  assert.equal(fields.get('hzPreset').children[0].children.length,melodies.length);
  const p=fields.get('hzExampleInfo'); c.hzLoadExample(melodies[2].id);
  assert.equal(p.children.find(x=>x.tag==='a').href,melodies[2].source);
});
test('Example captions and musical context come from source notes without changing other examples',()=>{
 const {c,fields}=app();c.hzInitExamples();const items=fields.get('hzPreset').children[0].children;
 const jingle=melodies.find(m=>m.id==='jingle-bells-maddock-verse');
 assert.equal(items.find(n=>n.value==='example:'+jingle.id).textContent,jingle.title+' · verse');
 for(const m of melodies){const item=items.find(n=>n.value==='example:'+m.id);assert.equal(item.textContent,m.pickerLabel||m.title);
  c.hzLoadExample(m.id);const words=fields.get('hzExampleInfo').children.filter(x=>typeof x==='string').join('');
  if(m.focus)assert.ok(words.includes(m.focus));assert.equal(fields.get('hzExampleInfo').children.find(n=>n.tag==='a').href,m.source);
 }
});
test('The built preset handler bypasses degree parsing and minor conversion for source examples', () => {
  const html=fs.readFileSync('current.html','utf8');
  const embedded=JSON.parse(html.match(/const HZ_FAMILIAR=(.*);\n/)[1]);
  assert.deepEqual(embedded.slice(0,melodies.length),melodies);
  assert.equal(embedded.length,melodies.length+1);
  assert.equal(embedded.at(-1).id,require('./harm/fixtures/memphis-first-strain.json').id);
  assert.ok(html.includes("if(v.startsWith('example:')){hzLoadExample(v.slice(8));$('hzPreset').value='';return}"));
  assert.ok(html.includes("fillSel($('hzPreset'),PRESETS,'');hzInitExamples();"));
  assert.ok(!fs.readFileSync('harm/legacy-patch.js','utf8').includes("addEventListener('click',hzSnapshot,true)"));
});
