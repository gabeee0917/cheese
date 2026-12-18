// Harmonic rhythm: held notes must not make later chord windows disappear.
// These are mechanical checks; browser data safety and listening remain separate.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const {segment, makeGrid} = require('./harm/rhythm-grid.js');
const melodies = require('./harm/fixtures/familiar-melodies.json').melodies;
const fixture = id => melodies.find(m => m.id.startsWith(id));
const options = (m, mode = 'beat2') => ({mode, lead: m.lead, barBeats: m.ts[0] * 4 / m.ts[1]});

test('Amazing Grace: a held G crosses beat 4; the following B still gets its new window', () => {
  const m = fixture('amazing');
  assert.deepEqual(segment(m.notes, options(m)).map(s => s.beat), [2, 5, 6, 8, 11, 12, 14, 17, 18, 20]);
  assert.equal(segment(m.notes, options(m))[1].notes[0].m, 71);
});
test('Ode to Joy: dotted rhythms stay exact, and its ordinary two-beat grid stays stable', () => {
  const m = fixture('ode');
  assert.deepEqual(m.notes.slice(12, 15).map(n => n.len), [1.5, .5, 2]);
  assert.deepEqual(segment(m.notes, options(m)).map(s => s.beat), Array.from({length: 16}, (_, i) => 2 * i));
});
test('Jingle Bells: pickup, written rest and sixteenths stay on their source timeline', () => {
  const m = fixture('jingle');
  assert.equal(m.lead, 1.5);
  assert.equal(m.notes[5].gap, .5);
  assert.deepEqual(m.notes.slice(6, 8).map(n => n.len), [.25, .25]);
  assert.deepEqual(segment(m.notes, options(m)).map(s => s.beat), [1.5, 2, 4, 6, 8]);
});
test('Once per bar resumes on the first note after a crossed barline', () => {
  const notes = [{m:67, len:3.5}, {m:69, len:1}, {m:71, len:.5}, {m:72, len:1}];
  assert.deepEqual(segment(notes, {mode:'bar', barBeats:3}).map(s => s.beat), [0, 3.5]);
});
test('A long rest does not invent silent melody attacks or skip the next occupied bar', () => {
  const notes = [{m:60, len:1, gap:8.5}, {m:62, len:.5}, {m:64, len:1}];
  const s = segment(notes, {mode:'bar', barBeats:4});
  assert.deepEqual(s.map(s => s.beat), [0, 9.5]);
  assert.deepEqual(s.flatMap(s => s.notes), notes);
});
test('A written tied continuation may take harmony without being rewritten or repicked', () => {
  const notes = [{m:60, len:2.5, conn:'tie', tie:true}, {m:60, len:1}, {m:62, len:1}];
  assert.deepEqual(segment(notes, {mode:'beat2'}).map(s => s.beat), [0, 2.5]);
});
test('Manual chord marks and note-by-note mode retain their existing meaning', () => {
  const notes = [{m:64, len:3}, {m:62, len:1}, {m:60, len:2, chord:true}];
  assert.deepEqual(segment(notes, {mode:'manual'}).map(s => s.start), [0, 2]);
  assert.deepEqual(segment(notes, {mode:'note'}).map(s => s.start), [0, 1, 2]);
  assert.deepEqual(segment(notes, {mode:'beat2'}).map(s => s.beat), [0, 3, 4]);
});
test('The earlier 3-2-1 cadence keeps its original every-note starts on the two-beat grid', () => {
  const notes = [{m:64, len:1}, {m:62, len:1}, {m:60, len:2}];
  assert.deepEqual(segment(notes, {mode:'beat2'}).map(s => s.start), [0, 2]);
});
test('6/8 uses three quarter-note beats per bar, including a pickup', () => {
  const notes = [{m:67, len:.5}, {m:69, len:2.75}, {m:71, len:.25}, {m:72, len:1}];
  assert.deepEqual(segment(notes, {mode:'bar', lead:2.5, barBeats:3}).map(s => s.beat), [2.5, 3, 6]);
});
test('Triplet arithmetic near a boundary does not delay the chord another two beats', () => {
  const notes = Array.from({length:8}, () => ({m:60, len:1/3}));
  assert.deepEqual(segment(notes, {mode:'beat2'}).map(s => s.start), [0, 6]);
});
test('In triple metre, the new grid restarts at the barline without losing the pickup or crowded notes', () => {
  const m = fixture('amazing');
  const segs = segment(m.notes, options(m, 'beat2bar'));
  assert.deepEqual(segs.map(s => s.beat), [2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 17, 18, 20, 21]);
  assert.equal(segs.at(-1).notes[0], m.notes.at(-1));
  assert.deepEqual(segs.slice(-2).map(s => s.beats), [1, 3]);
});
test('The chromatic Greensleeves verse gets a new slot when its written A lands at 45', () => {
  const m = fixture('greensleeves');
  const segs = segment(m.notes, options(m, 'beat2bar'));
  assert.deepEqual(segs.slice(-3).map(s => [s.beat, s.notes[0].m]), [[44, 68], [45, 69], [48, 69]]);
  assert.equal(segment(m.notes, options(m)).at(-2).notes.at(-1), m.notes.at(-2));
});
test('Even quarter-note metres and the earlier 3–2–1 control share the original two-beat grid', () => {
  for (const m of [fixture('ode'), fixture('jingle'), fixture('drunken')]) {
    assert.deepEqual(segment(m.notes, options(m, 'beat2bar')), segment(m.notes, options(m)));
  }
  const notes = [{m:64, len:1}, {m:62, len:1}, {m:60, len:2}];
  assert.deepEqual(segment(notes, {mode:'beat2bar'}), segment(notes, {mode:'beat2'}));
});
test('Two beats in 6/8 are two dotted quarters, with the next slot at the occupied bar', () => {
  const notes = [{m:67, len:.5}, {m:69, len:2.75}, {m:71, len:.25}, {m:72, len:1}];
  const meter = {lead:2.5, barBeats:3, beatLength:1.5};
  assert.deepEqual(segment(notes, {...meter, mode:'beat2bar'}), segment(notes, {...meter, mode:'bar'}));
  assert.deepEqual(makeGrid({mode:'beat2bar', barBeats:3, beatLength:1}).at(2), {start:2, end:3});
});
test('Bar-aligned windows keep a tie and rests intact and skip unoccupied cells', () => {
  const notes = [{m:67, len:2.9999995, conn:'tie', tie:true}, {m:67, len:.5, gap:7, acc:true}, {m:71, len:1}];
  const segs = segment(notes, {mode:'beat2bar', barBeats:3});
  assert.deepEqual(segs.map(s => s.start), [0, 1, 2]);
  assert.equal(segs[1].beat, notes[0].len);
  assert.equal(segs[2].beat, notes[0].len + notes[1].len + notes[1].gap);
  assert.deepEqual(segs.flatMap(s => s.notes), notes);
});
test('Every fixture retains all original note objects, fields, order and total duration', () => {
  for (const m of melodies) for (const mode of ['beat2','beat2bar','bar','note','manual']) {
    const original = JSON.stringify(m);
    const notes = m.notes.map(n => Object.freeze({...n, with:Object.freeze([{m:55,s:2,f:5}]), acc:true}));
    Object.freeze(notes);
    const result = segment(notes, options(m, mode));
    const flat = result.flatMap(s => s.notes);
    assert.equal(flat.length, notes.length);
    flat.forEach((n, i) => assert.equal(n, notes[i]));
    assert.equal(result.reduce((n, s) => n + s.beats, 0), notes.reduce((n, x) => n + x.len + (x.gap || 0), 0));
    assert.equal(JSON.stringify(m), original);
  }
  assert.deepEqual(segment([], {mode:'bar'}), []);
});
test('The built page loads this helper before the real harmonizer and its delegate uses it', () => {
  const html = fs.readFileSync(__dirname + '/current.html', 'utf8');
  const gridTag = '<script data-source="assets/harmonic-grid.js">';
  assert.ok(html.indexOf(gridTag) > 0 && html.indexOf(gridTag) < html.indexOf('<script data-source="assets/legacy-6.js">'));
  const start = html.indexOf(gridTag) + gridTag.length;
  assert.equal(html.slice(start, html.indexOf('</script>', start)).trim(), fs.readFileSync(__dirname + '/harm/rhythm-grid.js', 'utf8').trim());
  const gridOptions = html.match(/function hzGridOptions\(\)\{[^\n]+\}/)[0];
  const declaration = html.match(/function hzSegments\(\)\{return window\.GuitarLabHarmonicGrid[^\n]+\}/)[0];
  const m = fixture('amazing');
  const field = {value:'beat2'};
  const delegate = vm.runInNewContext(gridOptions + '\n(' + declaration + ')', {window:{GuitarLabHarmonicGrid:{segment}}, hz:m,
    $:() => field, hzBarLen:() => 3, hzBeatLen:() => 1});
  assert.deepEqual(delegate().map(s => s.beat), [2, 5, 6, 8, 11, 12, 14, 17, 18, 20]);
  field.value = 'beat2bar';
  assert.deepEqual(delegate().map(s => s.beat), [2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 17, 18, 20, 21]);
});
