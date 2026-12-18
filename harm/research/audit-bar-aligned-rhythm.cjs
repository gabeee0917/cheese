/* Compare built harmony choices, grips and playback events with the public baseline.
   Requires Acorn. Browser renders are checked separately by hz42 --compare-grids. */
const assert = require('node:assert/strict');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const buildEngine = require('./engine-harness.cjs');
const {run, bank, regression} = require('./audit-non-chord-context.cjs');
const plain = value => JSON.parse(JSON.stringify(value));
const from = process.argv.find(value => value.startsWith('--baseline-root='));
assert.ok(from, 'Pass a separately built --baseline-root');
const baselineRoot = path.resolve(from.slice('--baseline-root='.length));
const currentEngine = buildEngine();

function capture(engine, rhythms) {
  const snapshots = new Map();
  const {report} = run(engine, {
    rhythms,
    inspectArrangement({melody, rhythm, style, option, optionObject, playback, arranged}) {
      const melodyEvents = playback.notes.filter(note => note.ni != null);
      const pitch = note => playback.tuning[note.s] + playback.capo + note.f;
      const joins = melody.phraseEnds.map(end => ({
        end,
        notes: melodyEvents.filter(note => note.t < end).slice(-3).map(note => ({
          beat: note.t,
          melody: pitch(note),
          accompaniment: playback.notes
            .filter(other => other.chord && other.t <= note.t && other.t + other.d > note.t)
            .map(pitch).sort((a, b) => a - b)
        }))
      }));
      snapshots.set([melody.id, rhythm, style, option].join('|'), {
        shapes: plain(arranged.shapes), playback: plain(playback), joins: plain(joins),
        clashSlots: optionObject.slots.filter(slot => slot.clash).length
      });
    }
  });
  return {report, snapshots};
}

const before = capture(buildEngine({root:baselineRoot}), ['beat2', 'bar']);
const after = capture(currentEngine, ['beat2', 'bar', 'beat2bar']);
const previousModes = after.report.filter(row => row.rhythm !== 'beat2bar');
assert.deepEqual(plain(previousModes), plain(before.report), 'An existing rhythm produced a different route');
for (const [key, match] of before.snapshots) assert.deepEqual(after.snapshots.get(key), match, key);

const newRows = after.report.filter(row => row.rhythm === 'beat2bar');
const unchanged = new Set([bank[0].id, bank[2].id, bank[3].id, regression.id]);
for (const row of newRows.filter(row => unchanged.has(row.id))) {
  const fixed = after.report.find(x => x.id === row.id && x.rhythm === 'beat2');
  assert.deepEqual(plain(row.settings), plain(fixed.settings), row.id + ' shares the same beat grid');
  for (const setting of row.settings) {
    const get = rhythm => after.snapshots.get([row.id, rhythm, setting.style, setting.option].join('|'));
    assert.deepEqual(get('beat2bar'), get('beat2'));
  }
}

const G = bank[1].id;
const green = bank.find(melody => melody.id.startsWith('greensleeves')).id;
const graceHome = newRows.find(row => row.id === G).settings.find(setting => setting.style === 'diatonic');
assert.equal(graceHome.join.lastChord.at, 21);
assert.equal(graceHome.join.previousChord.at, 20);
assert.equal(graceHome.finalChord.r, 7);
assert.equal(graceHome.join.finalMelody.melody, 74);
assert.ok(newRows.find(row => row.id === green).segmentBeats.includes(45));

function totals(rows) {
  const settings = rows.flatMap(row => row.settings);
  return {
    settings: settings.length,
    grips: settings.reduce((sum, setting) => sum + setting.shapes, 0),
    maxFrettedSpan: Math.max(...settings.map(setting => setting.maxFrettedSpan)),
    unconfirmedNonChordTones: settings.reduce((sum, setting) => sum + setting.unconfirmed.length, 0)
  };
}
const current = totals(newRows);
assert.ok(current.maxFrettedSpan <= 4);
const changed = new Set([G, green]);
const priorTriple = after.report.filter(row => changed.has(row.id) && row.rhythm === 'beat2');
const newTriple = newRows.filter(row => changed.has(row.id));
const comparisons = after.report.filter(row => changed.has(row.id)).map(row => ({
  melody:row.id, rhythm:row.rhythm, onsets:row.segmentBeats,
  settings:row.settings.filter(setting => setting.option === 1).map(setting => {
    const snapshot = after.snapshots.get([row.id, row.rhythm, setting.style, setting.option].join('|'));
    return {
      style:setting.style, chords:setting.chords, phraseJoins:snapshot.joins,
      unconfirmedNonChordTones:setting.unconfirmed.length, clashSlots:snapshot.clashSlots
    };
  })
}));
console.log(JSON.stringify({
  baselineCommit:execFileSync('git', ['rev-parse', 'HEAD'], {cwd:baselineRoot, encoding:'utf8'}).trim(),
  previousGridsAndPlaybackIdentical:true,
  legacy:totals(before.report),
  newGrid:current,
  tripleMetre:{fixed:totals(priorTriple), barAligned:totals(newTriple)},
  evenMetreAndRegressionIdentical:[...unchanged],
  comparisons
}, null, 2));
