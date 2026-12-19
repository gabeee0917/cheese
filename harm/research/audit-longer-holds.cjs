/* Actual built-engine routes and playback events. Requires Acorn.
   Pass a directory with a built baseline current.html. */
const assert = require('node:assert/strict');
const path = require('node:path');
const build = require('./engine-harness.cjs');
const {run, bank} = require('./audit-non-chord-context.cjs');
const arg = process.argv.find(s => s.startsWith('--baseline-root='));
assert.ok(arg, 'Pass --baseline-root');
const baselineRoot = path.resolve(arg.slice('--baseline-root='.length));

function capture(engine) {
  const routes = new Map();
  run(engine, {
    rhythms:['beat2','bar','beat2bar'],
    searchOptions:6,
    inspectArrangement({melody,rhythm,style,option,optionObject,playback,arranged}) {
      const chords = optionObject.slots.map(({ch}) => [ch.r,ch.q,ch.b ?? ch.r].join('/'));
      const frettedSpan = shape => {
        const frets=shape.frets.filter(f => f > 0);
        return frets.length ? Math.max(...frets)-Math.min(...frets) : 0;
      };
      const snapshot = {
        chords, playback, shapes:arranged.shapes,
        beats:optionObject.segs.map(seg => seg.beat),
        holds:optionObject.segs.filter(seg => optionObject.holdStarts?.includes(seg.start)).map(seg => seg.beat),
        changes:chords.filter((ch,i) => i && ch !== chords[i-1]).length,
        maxSpan:Math.max(...arranged.shapes.map(frettedSpan))
      };
      routes.set([melody.id,rhythm,style,option].join('|'), JSON.parse(JSON.stringify(snapshot)));
    }
  });
  return routes;
}

const before=capture(build({root:baselineRoot}));
const after=capture(build());
const alternatives=[];
let identical=0;
for(const [key,take] of after) {
  assert.ok(take.maxSpan<=4,key);
  if(!take.holds.length) {
    assert.deepEqual(take,before.get(key),key);
    identical++;
    continue;
  }
  const [melody,grid,style,option]=key.split('|');
  assert.equal(grid,'beat2bar');
  assert.equal(style,'diatonic');
  assert.equal(option,'2');
  const first=before.get([melody,grid,style,1].join('|'));
  assert.deepEqual(take.beats,first.beats);
  assert.deepEqual(take.chords.slice(-3),first.chords.slice(-3));
  assert.ok(take.changes<first.changes);
  take.chords.forEach((chord,i) => {
    if(take.holds.includes(take.beats[i]))assert.equal(chord,take.chords[i-1]);
    else assert.equal(chord,first.chords[i]);
  });
  const attacks=c=>c.playback.notes.filter(n=>n.chord).length;
  alternatives.push({
    melody, holds:take.holds, changes:[first.changes,take.changes],
    attacks:[attacks(first),attacks(take)], maxSpan:take.maxSpan
  });
}
assert.deepEqual(alternatives.map(x=>x.melody),[bank[1].id,bank.at(-1).id]);
console.log(JSON.stringify({settings:after.size,identical,alternatives},null,2));
