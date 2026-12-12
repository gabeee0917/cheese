/* Mechanical built-engine audit. Build first; requires Acorn. Not a browser or listening check. */
const baselineRef = process.argv.find(a => a.startsWith('--grid-before='))?.split('=')[1];
const {api,C,context,document,fields} = require('./engine-harness.cjs')({gridBefore:baselineRef});
const cases = require('../fixtures/familiar-melodies.json').melodies;
const report = [];
for (const example of cases) {
  fields.get('hzKey') || document.getElementById('hzKey');
  Object.entries({hzKey: String(example.key), hzMode: example.mode, hzVocab: 'sevenths', hzEnding: 'home', hzRhythm: 'beat2'}).forEach(([id, value]) => {document.getElementById(id).value = value;});
  api.hz.notes = JSON.parse(JSON.stringify(example.notes)); api.hz.lead = example.lead; api.hz.ts = example.ts.slice();
  const before = JSON.stringify(api.hz.notes), segments = api.hzSegments();
  const settings = {};
  for (const style of ['diatonic', 'borrowed', 'jazz', 'pedal']) {
    const options = style === 'pedal' ? api.pedalOpts(segments) : api.kbest(style, segments, 2);
    if (!options.length) throw new Error(example.id + ': no ' + style + ' option');
    settings[style] = options.slice(0, 2).map(o => {
      const segOf = o.segs.flatMap((s, i) => s.notes.map((_, k) => ({i, k})));
      const arranged = context.window.GuitarLabArrange.arrange({notes: api.hz.notes, segOf,
        slots: o.slots.map(s => s.ch), K: example.key, mode: example.mode, texture: 'smart', voice: 'top',
        tuning: C.TUNING, open: true, pedal: o.pedal, closeBass: true});
      if (!arranged || arranged.shapes.length !== example.notes.length) throw new Error('Missing guitar arrangement: ' + example.id);
      arranged.shapes.forEach((s, i) => {
        const pitches = s.frets.flatMap((f, k) => f == null ? [] : [C.TUNING[k] + f]);
        if (C.TUNING[s.mel] + s.frets[s.mel] !== example.notes[i].m || Math.max(...pitches) !== example.notes[i].m) {
          throw new Error('Arrangement changed or covered the top melody: ' + example.id + ' note ' + i);
        }
      });
      return {
        chords: o.slots.map(s => C.chordName(s.ch.r, s.ch.q) + (s.ch.b != null ? '/' + C.ROOTS[s.ch.b] : '')),
        pedal: o.pedal, clashes: o.slots.filter(s => s.clash).length,
        shapes: arranged.shapes.length, melodyPitchAndTopVoicePreserved: true
      };
    });
    if (JSON.stringify(api.hz.notes) !== before) throw new Error('Generation changed the source melody: ' + example.id);
  }
  report.push({id: example.id, notes: example.notes.length, segmentBeats: segments.map(s => s.beat), settings});
}
console.log(JSON.stringify({method: 'Mechanical probe of built harmony functions; not a browser or listening check.', baselineRef, report}, null, 2));
