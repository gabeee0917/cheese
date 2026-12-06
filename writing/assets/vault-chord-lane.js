/* Read the harmony a player has written on the visual editor's beat timeline. */
((root, make) => {
  if (typeof module === 'object' && module.exports)
    module.exports = make(require('./voicing-finder.js'), require('./chord-vocabulary.js'), require('./riff-model.js'));
  else root.GuitarLabChordLane = make(root.GuitarLabVoicingFinder, root.GuitarLabCore, root.GuitarLabRiffModel);
})(typeof window === 'undefined' ? null : window, (finder, catalogue, M) => {
  'use strict';
  const eps = 1e-7, beatLabel = t => Number((t+1).toFixed(4));
  const noChord = text => /^(?:n\.?\s*c\.?|no\s+chord)$/i.test(text.trim());
  function interval(degree) {
    const [, alterations, number] = /^([♯♭]*)(\d+)$/.exec(degree);
    const index = Number(number) - 1;
    return [0,2,4,5,7,9,11][index % 7] + 12*Math.floor(index/7) +
      [...alterations].reduce((sum, sign) => sum + (sign === '♯' ? 1 : -1), 0);
  }
  function read(marks, start, end) {
    const times = new Map();
    for (const m of marks || []) {
      if (m.lane !== 'chord') continue;
      if (!times.has(m.t)) times.set(m.t, []);
      times.get(m.t).push(m.text);
    }
    const chords = [], entries = [...times].sort((a,b) => a[0]-b[0]);
    const fail = reason => ({available: true, chords: [], error: reason + ' Edit the Chords lane or choose another harmony source.'});
    for (const [i, [at, labels]] of entries.entries()) {
      const until = Math.min(end, entries[i+1]?.[0] ?? end), from = Math.max(at,start);
      if (until <= from) continue;
      let cell, identity;
      for (const label of labels) {
        let next = null;
        if (!noChord(label)) {
          const symbol = finder.parseChordSymbol(label, catalogue.CHORDS, catalogue.LABELS);
          if (!symbol.ok || !symbol.degrees?.length)
            return fail('Unreadable chord “' + label + '” at riff beat ' + beatLabel(at) + '.');
          const intervals = symbol.degrees.map(interval);
          next = {r:symbol.r, q:symbol.q, intervals, pcs:[...new Set(intervals.map(n=>M.mod(n+symbol.r)))],
            ...(symbol.bass !== null ? {bass:symbol.bass} : {}), beat:from-start, duration:until-from};
        }
        const key = next ? [next.r, next.bass ?? next.r, [...next.intervals].sort((a,b)=>a-b)].join('|') : 'silence';
        if (identity !== undefined && key !== identity)
          return fail('Different chord marks share riff beat ' + beatLabel(at) + '. Keep one chord at that beat.');
        identity = key;
        cell = next;
      }
      if (cell) {
        if (cell.duration < .0625) return fail('The chord at riff beat ' + beatLabel(from) + ' has less than 1/16 beat in this passage.');
        chords.push(cell);
      }
    }
    try { M.validateHarmonyRoute(chords, {empty:true}); }
    catch (e) { return fail(e.message); }
    return {available: times.size > 0, chords, error:''};
  }
  function marksFor(chords, length, name) {
    const marks = [];
    for (const [i, c] of chords.entries()) {
      marks.push({lane:'chord', t:c.beat, text:name(c)});
      const end = c.beat + c.duration;
      if (end < (chords[i+1]?.beat ?? length) - eps)
        marks.push({lane:'chord', t:end, text:'N.C.'});
    }
    return marks;
  }
  return {read, marksFor};
});
