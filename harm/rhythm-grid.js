/* Harmonic changes follow occupied time cells, even when a melody holds across a boundary.
   New harmony begins at the next written note onset; it never splits, moves or repicks the melody.
   See research/2026-12-08-harmonic-rhythm.md for sources and familiar-melody comparisons. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.GuitarLabHarmonicGrid = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  const EPSILON = 1e-6;

  function makeGrid(options = {}) {
    const mode = options.mode;
    const barLength = Number.isFinite(options.barBeats) && options.barBeats > EPSILON ? options.barBeats : 4;
    const withinBar = mode === 'beat2bar';
    const pulse = Number.isFinite(options.beatLength) && options.beatLength > EPSILON ? options.beatLength : 1;
    const step = mode === 'bar' ? barLength : withinBar ? 2 * pulse : 2;

    function at(position) {
      const onset = position + EPSILON;
      const barStart = withinBar ? Math.floor(onset / barLength) * barLength : 0;
      const start = barStart + Math.floor((onset - barStart) / step) * step;
      const end = withinBar ? Math.min(start + step, barStart + barLength) : start + step;
      return {start, end};
    }
    return {step, at};
  }

  function segment(notes, options = {}) {
    const mode = options.mode || 'manual';
    const automatic = mode === 'beat2' || mode === 'bar' || mode === 'beat2bar';
    const grid = makeGrid(options);
    const segments = [];
    let position = options.lead || 0, previousCell = null;
    notes.forEach((note, index) => {
      const cell = grid.at(position).start;
      const change = index === 0 || mode === 'note' ||
        (automatic ? cell !== previousCell : !!note.chord);
      if (change) segments.push({start: index, notes: [note], beat: position});
      else segments[segments.length - 1].notes.push(note);
      previousCell = cell;
      position += note.len + (note.gap || 0);
    });
    segments.forEach(s => { s.beats = s.notes.reduce((n, note) => n + note.len + (note.gap || 0), 0); });
    return segments;
  }
  return {segment, makeGrid};
});
