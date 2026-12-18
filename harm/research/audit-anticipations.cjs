/* Compare actual generated routes, grips and playback events with a built baseline. */
const assert = require('node:assert/strict');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const buildEngine = require('./engine-harness.cjs');
const {run, bank, regression} = require('./audit-non-chord-context.cjs');
const plain = value => JSON.parse(JSON.stringify(value));

const argument = process.argv.find(value => value.startsWith('--baseline-root='));
assert.ok(argument, 'Pass a separately built --baseline-root');
const root = path.resolve(argument.slice('--baseline-root='.length));
const snapshots = ({melody, rhythm, style, option, arranged, playback}) => ({
  id: melody.id, rhythm, style, option, shapes: plain(arranged.shapes), playback: plain(playback)
});
const baselineDetails = [];
const baseline = run(buildEngine({root}), {
  inspectArrangement: info => baselineDetails.push(snapshots(info))
});
const engine = buildEngine();
const currentDetails = [];
const annotations = [];
const current = run(engine, {
  inspectArrangement(info) {
    currentDetails.push(snapshots(info));
    const option = info.optionObject;
    const before = JSON.stringify(option);
    const early = engine.api.hzAnticipations(option);
    assert.equal(JSON.stringify(option), before);
    assert.deepEqual(plain(engine.api.hzCreation('full', option)), plain(info.playback));
    if (early.length) annotations.push({
      id: info.melody.id, rhythm: info.rhythm, style: info.style, option: info.option, early: plain(early)
    });
  }
});

assert.deepEqual(plain(current), plain(baseline), 'Chord routes or phrase joins changed');
assert.deepEqual(currentDetails, baselineDetails, 'A generated grip or playback event changed');
const ode = annotations.find(row => row.id === bank[0].id && row.rhythm === 'beat2' &&
  row.style === 'diatonic' && row.option === 1);
assert.ok(ode?.early.some(note => note.index === 28 && note.onset === 29.5 && note.resolveAt === 30));
assert.ok(!annotations.some(row => row.id === regression.id));

const settings = current.report.flatMap(row => row.settings);
const examples = new Set([bank[0].id, bank[1].id, regression.id]);
const comparedJoins = current.report.filter(row => examples.has(row.id) && row.rhythm === 'beat2').map(row => ({
  id: row.id,
  rhythm: row.rhythm,
  settings: row.settings.filter(setting => setting.option === 1 && setting.style !== 'chromatic').map(setting => ({
    style: setting.style,
    chords: setting.chords,
    phraseEnds: setting.phraseEnds,
    lastJoin: setting.join,
    unconfirmedTones: setting.unconfirmed.length,
    maxFrettedSpan: setting.maxFrettedSpan
  }))
}));
console.log(JSON.stringify({
  method: 'Read-only supported-anticipation explanations through actual built engines.',
  baselineCommit: execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim(),
  melodies: current.report.length / 2,
  settings: settings.length,
  grips: settings.reduce((sum, setting) => sum + setting.shapes, 0),
  exactBaselineRoutesAndJoins: true,
  exactBaselineGripsAndPlaybackEvents: true,
  maximumFrettedSpan: Math.max(...settings.map(setting => setting.maxFrettedSpan)),
  annotations,
  comparedJoins,
  sourceVersions: {ode: bank[0].sourceBlob, grace: bank[1].sourceBlob},
  subjectiveListening: false
}, null, 2));
