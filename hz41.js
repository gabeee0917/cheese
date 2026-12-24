// Verify the written figure, then check the selected grips that support it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = require('./harm/melody-context.js');
const bank = require('./harm/fixtures/familiar-melodies.json').melodies;

const harmony = {chordPcs: [2, 6, 9, 0], nextChordPcs: [7, 11, 2], startBeat: 0, beatLength: 1};
const figure = () => [{m: 69, len: .5}, {m: 67, len: .5}, {m: 67, len: 2}];
const copy = x => JSON.parse(JSON.stringify(x));

test('Ode to Joy keeps separate G attacks at 29.5 and 30', () => {
  const early = context.anticipation(bank[0].notes, 28, harmony);
  assert.equal(early.kind, 'anticipation');
  assert.equal(early.onset, 29.5);
  assert.equal(early.resolveAt, 30);
});

test('Amazing Grace retains its held G without a false anticipation over D', () => {
  const melody = bank[1];
  for (let i = 0; i < melody.notes.length; i++) {
    assert.equal(context.anticipation(melody.notes, i, {...harmony, startBeat: melody.lead}), null);
  }
});

test('The earlier 3-2-1 regression keeps its passing tone and score', () => {
  const notes = [{m: 64, len: 1}, {m: 62, len: 1}, {m: 60, len: 2}];
  const tonic = {chordPcs: [0, 4, 7], nextChordPcs: [0, 4, 7], beatLength: 1};
  assert.equal(context.anticipation(notes, 1, tonic), null);
  assert.equal(context.analyse(notes, 1, tonic).kind, 'passing');
  assert.equal(context.penalty(notes, 1, tonic), -.35);
});

test('Both chords support the approach and the arrival', () => {
  assert.ok(context.anticipation(figure(), 1, harmony));
  const unsupported = [
    {chordPcs: [2, 6, 0]},
    {nextChordPcs: [0, 4, 9]},
    {chordPcs: [2, 6, 9, 7]}
  ];
  for (const change of unsupported) {
    assert.equal(context.anticipation(figure(), 1, {...harmony, ...change}), null);
  }
});

test('An octave-equivalent arrival and a leap in are outside this figure', () => {
  const octave = figure();
  octave[2].m += 12;
  assert.equal(context.anticipation(octave, 1, harmony), null);
  const leap = figure();
  leap[0].m = 64;
  assert.equal(context.anticipation(leap, 1, harmony), null);
});

test('A gap or overlap interrupts the figure before the arrival', () => {
  for (const index of [0, 1]) {
    for (const gap of [.25, -.25]) {
      const notes = figure();
      notes[index].gap = gap;
      assert.equal(context.anticipation(notes, 1, harmony), null);
    }
  }
  const notes = figure();
  notes[2].gap = 2;
  assert.ok(context.anticipation(notes, 1, harmony));
});

test('The label requires separate attacks on a weak pulse', () => {
  const edits = [
    [0, {tie: true}], [1, {conn: 'tie'}], [1, {acc: 2}],
    [0, {conn: 'h'}], [1, {conn: 'sl'}], [1, {x: {leg: true}}]
  ];
  for (const [index, change] of edits) {
    const notes = figure();
    Object.assign(notes[index], change);
    assert.equal(context.anticipation(notes, 1, harmony), null);
  }
});

test('Pickup and compound metre use the written pulse', () => {
  assert.equal(context.anticipation(figure(), 1, {...harmony, startBeat: 1}).resolveAt, 2);
  const compound = figure();
  compound[0].len = compound[1].len = .75;
  assert.equal(context.anticipation(compound, 1, {...harmony, beatLength: 1.5}).resolveAt, 1.5);
  assert.equal(context.anticipation(figure(), 1, {...harmony, startBeat: .5}), null);
  const long = figure();
  long[1].len = 1;
  assert.equal(context.anticipation(long, 1, harmony), null);
});

test('Pitched events and finite timing are required', () => {
  for (const i of [0, 1, 2]) {
    for (const technique of [{dead: true}, {perc: 'slap'}]) {
      const notes = figure();
      notes[i].x = technique;
      assert.equal(context.anticipation(notes, 1, harmony), null);
    }
  }
  for (const beatLength of [0, -1, NaN, Infinity]) {
    assert.equal(context.anticipation(figure(), 1, {...harmony, beatLength}), null);
  }
  assert.equal(context.anticipation(figure(), 1, {...harmony, startBeat: NaN}), null);
  assert.equal(context.anticipation([], 0, harmony), null);
});

test('The rule follows the pitches through every key and register', () => {
  for (let shift = -24; shift <= 24; shift++) {
    const notes = figure().map(n => ({...n, m: n.m + shift}));
    const transpose = pitches => pitches.map(pitch => pitch + shift);
    assert.ok(context.anticipation(notes, 1, {
      ...harmony,
      chordPcs: transpose(harmony.chordPcs),
      nextChordPcs: transpose(harmony.nextChordPcs)
    }));
  }
});

test('Analysis reads source events and their extra fields without changing them', () => {
  const notes = copy(bank[0].notes);
  notes[28].future = {custom: ['keep']};
  const before = JSON.stringify(notes);
  context.anticipation(notes, 28, harmony);
  assert.equal(JSON.stringify(notes), before);
});

function chosenOde() {
  const source = fs.readFileSync('harm/harmony.js', 'utf8');
  const chords = {'7': [0, 4, 7, 10], maj7: [0, 4, 7, 11]};
  const mod = m => ((m % 12) + 12) % 12;
  const api = vm.createContext({
    window: {GuitarLabMelodyContext: context},
    C: {CHORDS: chords},
    mod,
    pcsOf: (root, quality) => chords[quality].map(interval => mod(root + interval)),
    hzTuning: () => ({n: [40, 45, 50, 55, 59, 64], capo: 0}),
    hzBeatLen: () => 1,
    hzNoteLetter: () => 'G',
    slotName: () => 'Gmaj7'
  });
  vm.runInContext(source.slice(source.indexOf('function hzSlotAnticipation('), source.indexOf('function hzWhyExtras(')), api);
  const notes = copy(bank[0].notes.slice(-3));
  const option = {
    segs: [{notes: notes.slice(0, 2), start: 27, beat: 28}, {notes: notes.slice(2), start: 29, beat: 30}],
    slots: [
      {ch: {r: 2, q: '7', b: 6}, shapes: [
        {frets: [2, 3, 0, null, 0, 5], mel: 5},
        {frets: [2, 3, 0, null, 0, 3], mel: 5, kind: 'held', held: [0, 1, 2, 4], desc: 'Hold the other notes (passing note)'}
      ]},
      {ch: {r: 7, q: 'maj7'}, shapes: [{frets: [3, null, 0, 0, 0, 3], mel: 5}]}
    ]
  };
  const early = api.hzAnticipations(option).find(entry => entry.index === 28);
  assert.ok(early, 'The held D7/F♯ grip supports the early G');
  return {api, option, early};
}

test('A held chromatic approach describes its own resolution without changing a stored grip',()=>{
 const {api}=chosenOde(),melody=require('./harm/fixtures/memphis-opening-figure.json');
 const notes=copy(melody.notes),shape={kind:'held',desc:'Hold the other notes (passing note)'};
 const option={segs:[{notes,start:0,beat:2}],slots:[{ch:{r:10,q:'maj7'},shapes:[]} ]};
 const before=JSON.stringify(option),saved=JSON.stringify(shape);
 const approaches=api.hzChromaticApproaches(option);
 assert.equal(approaches.length,1);
 assert.equal(approaches[0].index,1);
 assert.match(api.hzShapeDescription(shape,approaches[0]),/by a semitone/);
 assert.doesNotMatch(api.hzShapeDescription(shape,approaches[0]),/passing note/);
 assert.equal(api.hzChromaticApproaches(option,1).length,0);
 option.slots[0].ch.r=2;
 assert.equal(api.hzChromaticApproaches(option).length,0,'Edited harmony is assessed again');
 option.slots[0].ch.r=10;
 assert.equal(JSON.stringify(option),before);
 assert.equal(JSON.stringify(shape),saved);
});

test('The actual Ode grip has a contextual description and retains its stored description', () => {
  const {api, option, early} = chosenOde();
  const before = JSON.stringify(option);
  const grip = option.slots[early.slot].shapes.at(-1);
  assert.match(grip.desc, /passing note/);
  assert.match(api.hzShapeDescription(grip, early), /anticipation/);
  assert.doesNotMatch(api.hzShapeDescription(grip, early), /passing note/);
  assert.match(api.hzShapeDescription({kind: 'held'}, early), /held strings/);
  assert.equal(JSON.stringify(option), before);
});

test('The label requires the written join and matching held strings', () => {
  const {api, option, early} = chosenOde();
  const edits = [
    grip => { grip.passing = 'early'; },
    grip => { grip.kind = 'single'; },
    grip => { grip.held = []; },
    grip => { grip.frets[grip.held[0]]++; }
  ];
  for (const edit of edits) {
    const changed = copy(option);
    edit(changed.slots[early.slot].shapes.at(-1));
    assert.ok(!api.hzAnticipations(changed).some(entry => entry.index === 28));
  }
  const moved = copy(option);
  moved.segs[early.slot + 1].beat++;
  assert.ok(!api.hzAnticipations(moved).some(entry => entry.index === 28));
});

test('A pedal, slash bass or held copy can already sound the early pitch', () => {
  const {api, option, early} = chosenOde();
  const pedal = copy(option);
  pedal.pedal = 7;
  assert.ok(!api.hzAnticipations(pedal).some(entry => entry.index === 28));
  const slash = copy(option);
  slash.slots[early.slot].ch.b = 7;
  assert.ok(!api.hzAnticipations(slash).some(entry => entry.index === 28));
  const doubled = copy(option);
  const shapes = doubled.slots[early.slot].shapes;
  shapes.at(-1).frets[0] = shapes.at(-2).frets[0] = 3;
  assert.ok(!api.hzAnticipations(doubled).some(entry => entry.index === 28));
});

test('A melody-only arrival cannot establish a sounded chord change', () => {
  const {api, option, early} = chosenOde();
  const changed = copy(option);
  const arrival = changed.slots[early.slot + 1].shapes[0];
  arrival.frets = arrival.frets.map((fret, string) => string === arrival.mel ? fret : null);
  assert.ok(!api.hzAnticipations(changed).some(entry => entry.index === 28));
});
