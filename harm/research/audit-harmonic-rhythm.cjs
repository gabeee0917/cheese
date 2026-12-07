/* Mechanical engine audit; no browser, audio listening, storage or layout claims.
   Build first. Requires the Acorn parser (npm install --no-save --package-lock=false acorn).
   The actual built module declarations run in an isolated VM; page initializers do not.
   This is an engine probe, not a substitute for ds1.js or a browser regression run. */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const acorn = require('acorn');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'current.html'), 'utf8');
function script(name) {
  const start = html.indexOf('<script data-source="' + name + '">');
  if (start < 0) throw new Error('Missing built script: ' + name);
  return html.slice(html.indexOf('>', start) + 1, html.indexOf('</script>', start));
}
function body(source) {
  const ast = acorn.parse(source, {ecmaVersion: 'latest'});
  return ast.body[0].expression.callee.body.body;
}
const core = script('assets/legacy-3.js');
const names = new Set(['ROOTS', 'PITCHES', 'TUNING', 'STRINGS', 'DEG', 'CHORDS', 'LABELS', 'SYM', 'DEGN', 'mod', 'degreeName']);
const coreCode = body(core).flatMap(n => n.type === 'FunctionDeclaration' ? [core.slice(n.start, n.end)] :
  n.type === 'VariableDeclaration' ? n.declarations.filter(d => names.has(d.id.name)).map(d => n.kind + ' ' + core.slice(d.start, d.end) + ';') : []);
const harmony = script('assets/legacy-6.js');
const declarations = body(harmony).filter(n => n.type === 'FunctionDeclaration' || n.type === 'VariableDeclaration').map(n => harmony.slice(n.start, n.end));
// Optional baseline uses the exact earlier hzSegments declaration, not a copied reimplementation.
const baselineRef = process.argv.find(a => a.startsWith('--grid-before='))?.split('=')[1];
if (baselineRef) {
  const earlier = execFileSync('git', ['show', baselineRef + ':harm/legacy-patch.js'], {cwd:root, encoding:'utf8'});
  const node = acorn.parse(earlier, {ecmaVersion:'latest'}).body.find(n => n.type === 'FunctionDeclaration' && n.id.name === 'hzSegments');
  if (!node) throw new Error('No earlier hzSegments in ' + baselineRef);
  declarations.push(earlier.slice(node.start, node.end));
}
const fields = new Map();
const document = {getElementById(id) { if (!fields.has(id)) fields.set(id, {value: '', checked: false}); return fields.get(id); }};
const context = vm.createContext({document, console, window: {}, localStorage: {getItem() {return null;}}});
vm.runInContext('(function(){' + coreCode.join('\n') + '\nwindow.GuitarLabCore={ROOTS,PITCHES,TUNING,STRINGS,DEG,CHORDS,LABELS,mod,degreeName,noteName,chordName};})();', context);
vm.runInContext(script('assets/harmonic-grid.js'), context);
vm.runInContext(script('assets/melody-arrange.js'), context);
vm.runInContext('(function(){' + declarations.join('\n') + '\nwindow.audit={hz,hzSegments,kbest,pedalOpts,hzTiming};})();', context);
const api = context.window.audit, C = context.window.GuitarLabCore;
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
        tuning: C.TUNING, open: true, pedal: o.pedal});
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
