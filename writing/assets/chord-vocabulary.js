/* Use the same spelled chord formulae in the finder and the Vault. */
((root) => {
  const degrees = {0:'1',2:'2',3:'♭3',4:'3',5:'4',6:'♭5',7:'5',8:'♯5',9:'6',10:'♭7',11:'7',13:'♭9',14:'9',15:'♯9',17:'11',18:'♯11',20:'♭13',21:'13'};
  function catalogue(qualities) {
    const CHORDS = {}, LABELS = {};
    for (const [quality, [label, notes]] of Object.entries(qualities)) {
      const formula = notes.map(n => quality === 'dim7' && n === 9 ? '♭♭7' : degrees[n]);
      if (formula.every(Boolean)) {
        CHORDS[quality] = formula;
        LABELS[quality] = label || 'Major';
      }
    }
    return {CHORDS, LABELS};
  }
  if (typeof module === 'object' && module.exports) {
    require('./phrase-composer.js');
    module.exports = catalogue(globalThis.GuitarLabProgressions.qualities);
  }
  if (!root?.GuitarLabCore || !root.GuitarLabProgressions) return;
  const C = root.GuitarLabCore, extra = catalogue(root.GuitarLabProgressions.qualities);
  for (const [quality, spelled] of Object.entries(extra.CHORDS)) {
    const formula = spelled.map(d => d === '♭♭7' && C.DEG[d] === undefined ? '6' : d);
    if (C.CHORDS[quality] || formula.some(d => C.DEG[d] === undefined)) continue;
    C.CHORDS[quality] = formula;
    C.LABELS[quality] = extra.LABELS[quality];
    const selector = document.getElementById('quality');
    if (selector && !Array.from(selector.options).some(o => o.value === quality))
      selector.add(new Option(C.LABELS[quality], quality));
  }
})(typeof window !== 'undefined' ? window : null);
