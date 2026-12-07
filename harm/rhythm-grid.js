/* Harmonic changes follow occupied time cells, even when a melody holds across a boundary.
   New harmony begins at the next written note onset; it never splits, moves or repicks the melody.
   See research/2026-12-08-harmonic-rhythm.md for sources and familiar-melody comparisons. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.GuitarLabHarmonicGrid = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  function segment(notes, options = {}) {
    const mode = options.mode || 'manual';
    const step = mode === 'bar' ? (options.barBeats || 4) : 2;
    const segments = [];
    let position = options.lead || 0, previousCell = null;
    notes.forEach((note, index) => {
      const cell = Math.floor((position + 1e-6) / step);
      const automatic = mode === 'beat2' || mode === 'bar';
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
  return {segment};
});
